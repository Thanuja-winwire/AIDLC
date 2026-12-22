import cookieParser from 'cookie-parser';
import express, { Express } from 'express';
import { Config, DEFAULT_VERIFICATION_URL } from './config';
import type { Db } from './db';
import { errors } from './errors';
import { accountRoutes } from './features/accounts/accountRoutes';
import { createAccountService } from './features/accounts/accountService';
import { bcryptHasher, PasswordHasher } from './features/accounts/passwordHasher';
import { createSessionRepository, SessionRepository } from './features/accounts/sessionRepository';
import {
  CertificateRepository,
  createCertificateRepository,
} from './features/certificates/certificateRepository';
import { certificateRoutes } from './features/certificates/certificateRoutes';
import { createCertificateService } from './features/certificates/certificateService';
import { CourseRepository, createCourseRepository } from './features/courses/courseRepository';
import { courseRoutes } from './features/courses/courseRoutes';
import { createCourseService } from './features/courses/courseService';
import { createLearningRepository, LearningRepository } from './features/learning/learningRepository';
import { learningRoutes } from './features/learning/learningRoutes';
import { createLearningService } from './features/learning/learningService';
import { createQuizRepository, QuizRepository } from './features/quizzes/quizRepository';
import { quizRoutes } from './features/quizzes/quizRoutes';
import { createQuizService } from './features/quizzes/quizService';
import {
  createReportingRepository,
  ReportingRepository,
} from './features/reporting/reportingRepository';
import { reportingRoutes } from './features/reporting/reportingRoutes';
import { createReportingService } from './features/reporting/reportingService';
import { createUserRepository, UserRepository } from './features/users/userRepository';
import { userRoutes } from './features/users/userRoutes';
import { createUserService } from './features/users/userService';
import { verificationRoutes } from './features/verification/verificationRoutes';
import { createVerificationService } from './features/verification/verificationService';
import { errorHandler } from './middleware/errorHandler';
import { createLookupLimiter } from './middleware/lookupLimiter';
import { originCheck } from './middleware/originCheck';

export interface Repositories {
  users: UserRepository;
  sessions: SessionRepository;
  courses: CourseRepository;
  quizzes: QuizRepository;
  learning: LearningRepository;
  certificates: CertificateRepository;
  reporting: ReportingRepository;
}

export function createRepositories(db: Db): Repositories {
  return {
    users: createUserRepository(db),
    sessions: createSessionRepository(db),
    courses: createCourseRepository(db),
    quizzes: createQuizRepository(db),
    learning: createLearningRepository(db),
    certificates: createCertificateRepository(db),
    reporting: createReportingRepository(db),
  };
}

export interface ServiceOptions {
  passwordHasher?: PasswordHasher;
  now?: () => Date;
  verificationUrl?: string;
}

export function createServices(repositories: Repositories, options: ServiceOptions = {}) {
  const {
    passwordHasher = bcryptHasher,
    now = () => new Date(),
    verificationUrl = DEFAULT_VERIFICATION_URL,
  } = options;
  const { users, sessions, courses, quizzes, learning, reporting } = repositories;

  const certificates = createCertificateService({
    certificates: repositories.certificates,
    courses,
    quizzes,
    learning,
    users,
    now,
    verificationUrl,
  });

  return {
    accounts: createAccountService({ users, sessions, passwordHasher, now }),
    users: createUserService({ users, passwordHasher }),
    courses: createCourseService({ courses, quizzes }),
    quizzes: createQuizService({ courses, quizzes, learning, certificates }),
    learning: createLearningService({ courses, quizzes, learning, certificates }),
    certificates,
    reporting: createReportingService({ courses, quizzes, reporting }),
    verification: createVerificationService({ certificates: repositories.certificates }),
  };
}

export interface AppOptions extends Omit<ServiceOptions, 'verificationUrl'> {
  config: Pick<Config, 'webOrigin' | 'isProduction'> &
    Partial<Pick<Config, 'verificationUrl' | 'trustProxyHops'>>;
  repositories: Repositories;
}

export function createApp({ config, repositories, ...options }: AppOptions): Express {
  const services = createServices(repositories, {
    ...options,
    verificationUrl: config.verificationUrl,
  });
  const { accounts } = services;
  const limiter = createLookupLimiter(options.now ?? (() => new Date()));
  const app = express();

  app.disable('x-powered-by');
  // Decides which address the lookup limit counts.
  app.set('trust proxy', config.trustProxyHops ?? 0);
  app.use(cookieParser());
  app.use(originCheck(config.webOrigin));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });
  // Public, and mounted first so that no session is ever read for a lookup.
  app.use('/api', verificationRoutes(services.verification, limiter));
  app.use('/api', accountRoutes(accounts, config));
  app.use('/api', userRoutes(services.users, accounts));
  app.use('/api', courseRoutes(services.courses, accounts));
  app.use('/api', quizRoutes(services.quizzes, accounts));
  app.use('/api', learningRoutes(services.learning, accounts));
  app.use('/api', certificateRoutes(services.certificates, accounts));
  app.use('/api', reportingRoutes(services.reporting, accounts));

  app.use(() => {
    throw errors.notFound('Page');
  });
  app.use(errorHandler);
  return app;
}
