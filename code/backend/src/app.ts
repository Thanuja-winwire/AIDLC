import cookieParser from 'cookie-parser';
import express from 'express';
import helmet from 'helmet';
import { notFound } from './errors';
import { errorHandler } from './middleware/errorHandler';
import { originCheck } from './middleware/originCheck';
import { requireUser } from './middleware/requireUser';
import { authRoutes } from './routes/authRoutes';
import { contentRoutes } from './routes/contentRoutes';
import { decisionRoutes } from './routes/decisionRoutes';
import { lifecycleRoutes } from './routes/lifecycleRoutes';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(originCheck);
  app.use(express.json());
  app.use(cookieParser());

  app.use('/api/auth', authRoutes);
  app.use('/api/decisions', requireUser, decisionRoutes, contentRoutes, lifecycleRoutes);

  app.use(() => {
    throw notFound('Route');
  });
  app.use(errorHandler);

  return app;
}
