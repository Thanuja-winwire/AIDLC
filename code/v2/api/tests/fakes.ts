/** In-memory repositories that behave like the Prisma ones, for tests without a database. */
import { createServices, Repositories } from '../src/app';
import { errors } from '../src/errors';
import type { PasswordHasher } from '../src/features/accounts/passwordHasher';
import type { CertificateRecord } from '../src/features/certificates/certificateRepository';
import type { CourseRecord } from '../src/features/courses/courseRepository';
import type { EnrollmentRecord } from '../src/features/learning/learningRepository';
import type { QuizRecord } from '../src/features/quizzes/quizRepository';
import type { UserRecord } from '../src/features/users/userRepository';
import type { Actor, Lesson, QuizInput, Role } from '../src/types';

export const fakeHasher: PasswordHasher = {
  hash: async (password) => `hashed:${password}`,
  verify: async (password, hash) => hash === `hashed:${password}`,
};

export function createFakeRepositories() {
  let sequence = 0;
  const nextId = (prefix: string) => `${prefix}-${++sequence}`;

  const store = {
    users: [] as UserRecord[],
    sessions: [] as { tokenHash: string; userId: string; expiresAt: Date }[],
    courses: [] as (Omit<CourseRecord, 'instructorName'> & { removed: boolean })[],
    lessons: [] as (Lesson & { courseId: string; removed: boolean })[],
    quizzes: [] as (QuizRecord & { removed: boolean })[],
    enrollments: [] as (EnrollmentRecord & { learnerId: string })[],
    completions: [] as { learnerId: string; lessonId: string }[],
    attempts: [] as {
      learnerId: string;
      quizId: string;
      scorePercent: number;
      passed: boolean;
    }[],
    certificates: [] as CertificateRecord[],
  };

  const userById = (id: string) => store.users.find((user) => user.id === id);
  const liveCourse = (id: string) =>
    store.courses.find((course) => course.id === id && !course.removed);
  const toCourse = ({ removed: _removed, ...course }: (typeof store.courses)[number]) => ({
    ...course,
    instructorName: userById(course.instructorId)?.name ?? '',
  });
  const liveLessons = (courseId: string) =>
    store.lessons
      .filter((lesson) => lesson.courseId === courseId && !lesson.removed)
      .sort((a, b) => a.position - b.position);
  const toLesson = ({ id, title, content, videoUrl, position }: Lesson): Lesson => ({
    id,
    title,
    content,
    videoUrl,
    position,
  });
  const liveQuizzes = (courseId: string) =>
    store.quizzes.filter((quiz) => quiz.courseId === courseId && !quiz.removed);

  const buildQuiz = (id: string, courseId: string, input: QuizInput): QuizRecord => ({
    id,
    courseId,
    title: input.title,
    passMark: input.passMark,
    questions: input.questions.map((question) => ({
      id: nextId('question'),
      text: question.text,
      options: question.options.map((option) => ({ id: nextId('option'), ...option })),
    })),
  });

  const repositories: Repositories = {
    users: {
      findById: async (id) => userById(id) ?? null,
      findByEmail: async (email) => store.users.find((user) => user.email === email) ?? null,
      list: async () => [...store.users].sort((a, b) => a.name.localeCompare(b.name)),
      adminExists: async () => store.users.some((user) => user.role === 'ADMIN'),
      async create(user) {
        if (store.users.some((other) => other.email === user.email)) throw errors.emailTaken();
        const record = { ...user, id: nextId('user'), active: true };
        store.users.push(record);
        return record;
      },
      async update(id, changes) {
        if (store.users.some((other) => other.email === changes.email && other.id !== id)) {
          throw errors.emailTaken();
        }
        const record = userById(id)!;
        record.name = changes.name ?? record.name;
        record.email = changes.email ?? record.email;
        return record;
      },
      async deactivate(actorId, userId) {
        if (!userById(actorId)?.active) return null;
        const record = userById(userId)!;
        record.active = false;
        store.sessions = store.sessions.filter((session) => session.userId !== userId);
        return record;
      },
    },

    sessions: {
      async create(session) {
        store.sessions.push(session);
      },
      async findByTokenHash(tokenHash) {
        const session = store.sessions.find((item) => item.tokenHash === tokenHash);
        return session
          ? { expiresAt: session.expiresAt, user: userById(session.userId)! }
          : null;
      },
      async deleteByTokenHash(tokenHash) {
        store.sessions = store.sessions.filter((item) => item.tokenHash !== tokenHash);
      },
    },

    courses: {
      async list({ instructorId, publishedOnly }) {
        return store.courses
          .filter(
            (course) =>
              !course.removed &&
              (!instructorId || course.instructorId === instructorId) &&
              (!publishedOnly || course.published),
          )
          .sort((a, b) => a.title.localeCompare(b.title))
          .map((course) => ({
            ...toCourse(course),
            lessonCount: liveLessons(course.id).length,
            quizCount: liveQuizzes(course.id).length,
          }));
      },
      async findById(courseId) {
        const course = liveCourse(courseId);
        return course ? toCourse(course) : null;
      },
      async create(input) {
        const course = { ...input, id: nextId('course'), published: false, removed: false };
        store.courses.push(course);
        return toCourse(course);
      },
      async update(courseId, changes) {
        const course = liveCourse(courseId)!;
        course.title = changes.title ?? course.title;
        course.description = changes.description ?? course.description;
        return toCourse(course);
      },
      async publish(courseId) {
        const course = liveCourse(courseId);
        if (!course || liveLessons(courseId).length === 0) return false;
        course.published = true;
        return true;
      },
      async unpublish(courseId) {
        liveCourse(courseId)!.published = false;
      },
      async remove(courseId) {
        liveCourse(courseId)!.removed = true;
      },
      listLessons: async (courseId) => liveLessons(courseId).map(toLesson),
      async addLesson(courseId, input) {
        if (!liveCourse(courseId)) return null;
        const lesson = {
          ...input,
          id: nextId('lesson'),
          position: liveLessons(courseId).length + 1,
          courseId,
          removed: false,
        };
        store.lessons.push(lesson);
        return toLesson(lesson);
      },
      async updateLesson(courseId, lessonId, input) {
        const lesson = liveLessons(courseId).find((item) => item.id === lessonId);
        if (!lesson) return null;
        Object.assign(lesson, input);
        return toLesson(lesson);
      },
      async removeLesson(courseId, lessonId) {
        const course = liveCourse(courseId);
        const lessons = liveLessons(courseId);
        const target = lessons.find((lesson) => lesson.id === lessonId);
        if (!course || !target) return 'not_found';
        if (course.published && lessons.length === 1) return 'last_published_lesson';
        target.removed = true;
        liveLessons(courseId).forEach((lesson, index) => {
          lesson.position = index + 1;
        });
        return 'removed';
      },
      async reorderLessons(courseId, lessonIds) {
        const lessons = liveLessons(courseId);
        const complete =
          lessonIds.length === lessons.length &&
          new Set(lessonIds).size === lessonIds.length &&
          lessons.every((lesson) => lessonIds.includes(lesson.id));
        if (!complete) return null;
        for (const lesson of lessons) lesson.position = lessonIds.indexOf(lesson.id) + 1;
        return liveLessons(courseId).map(toLesson);
      },
    },

    quizzes: {
      listByCourse: async (courseId) => liveQuizzes(courseId),
      findById: async (quizId) =>
        store.quizzes.find((quiz) => quiz.id === quizId && !quiz.removed) ?? null,
      async create(courseId, input) {
        const quiz = { ...buildQuiz(nextId('quiz'), courseId, input), removed: false };
        store.quizzes.push(quiz);
        return quiz;
      },
      async replace(quizId, input) {
        const quiz = store.quizzes.find((item) => item.id === quizId)!;
        Object.assign(quiz, buildQuiz(quizId, quiz.courseId, input));
        return quiz;
      },
      async remove(quizId) {
        store.quizzes.find((item) => item.id === quizId)!.removed = true;
      },
      async addAttempt(attempt) {
        store.attempts.push(attempt);
      },
    },

    learning: {
      findEnrollment: async (learnerId, courseId) =>
        store.enrollments.find(
          (item) => item.learnerId === learnerId && item.courseId === courseId,
        ) ?? null,
      listEnrollments: async (learnerId) =>
        store.enrollments.filter(
          (item) => item.learnerId === learnerId && liveCourse(item.courseId),
        ),
      async enroll(learnerId, courseId) {
        const existing = store.enrollments.find(
          (item) => item.learnerId === learnerId && item.courseId === courseId,
        );
        if (existing) return { enrollment: existing, created: false };
        const enrollment = { learnerId, courseId, enrolledAt: new Date() };
        store.enrollments.push(enrollment);
        return { enrollment, created: true };
      },
      async completeLesson(learnerId, lessonId) {
        const done = store.completions.some(
          (item) => item.learnerId === learnerId && item.lessonId === lessonId,
        );
        if (!done) store.completions.push({ learnerId, lessonId });
      },
      async getActivity(learnerId, courseId) {
        const inCourse = (items: { id: string; courseId: string }[]) =>
          new Set(items.filter((item) => item.courseId === courseId).map((item) => item.id));
        const lessonIds = inCourse(store.lessons);
        const quizIds = inCourse(store.quizzes);
        return {
          completedLessonIds: store.completions
            .filter((item) => item.learnerId === learnerId && lessonIds.has(item.lessonId))
            .map((item) => item.lessonId),
          attempts: store.attempts.filter(
            (item) => item.learnerId === learnerId && quizIds.has(item.quizId),
          ),
        };
      },
    },

    certificates: {
      find: async (learnerId, courseId) =>
        store.certificates.find(
          (item) => item.learnerId === learnerId && item.courseId === courseId,
        ) ?? null,
      findOwned: async (certificateId, learnerId) =>
        store.certificates.find(
          (item) => item.id === certificateId && item.learnerId === learnerId,
        ) ?? null,
      findByNumber: async (number) =>
        store.certificates.find((item) => item.number === number) ?? null,
      listByLearner: async (learnerId) =>
        store.certificates.filter((item) => item.learnerId === learnerId).reverse(),
      async create(certificate) {
        const record = { ...certificate, id: nextId('certificate'), completedAt: new Date() };
        store.certificates.push(record);
        return record;
      },
    },

    reporting: {
      async getCourseActivity(courseId) {
        const learners = store.enrollments
          .filter((item) => item.courseId === courseId)
          .map((item) => userById(item.learnerId)!)
          .sort((a, b) => a.name.localeCompare(b.name))
          .map(({ id, name, email }) => ({ id, name, email }));
        const lessonIds = new Set(liveLessons(courseId).map((lesson) => lesson.id));
        const quizIds = new Set(liveQuizzes(courseId).map((quiz) => quiz.id));
        return {
          learners,
          completions: store.completions.filter((item) => lessonIds.has(item.lessonId)),
          attempts: store.attempts.filter((item) => quizIds.has(item.quizId)),
          certifiedLearnerIds: store.certificates
            .filter((item) => item.courseId === courseId)
            .map((item) => item.learnerId),
        };
      },
    },
  };

  return { repositories, store };
}

export const sampleQuiz = (passMark = 70): QuizInput => ({
  title: 'Check your knowledge',
  passMark,
  questions: ['First question', 'Second question'].map((text) => ({
    text,
    options: [
      { text: 'Right', isCorrect: true },
      { text: 'Wrong', isCorrect: false },
    ],
  })),
});

export function answersFor(quiz: QuizRecord | { questions: QuizRecord['questions'] }, right = true) {
  return quiz.questions.map((question) => ({
    questionId: question.id,
    optionId: question.options.find((option) => option.isCorrect === right)!.id,
  }));
}

export function createTestWorld(now?: () => Date) {
  const { repositories, store } = createFakeRepositories();
  const services = createServices(repositories, { passwordHasher: fakeHasher, now });

  async function addUser(role: Role, name: string = role): Promise<UserRecord & Actor> {
    return repositories.users.create({
      name,
      email: `${name.toLowerCase().replace(/\s+/g, '.')}@example.com`,
      passwordHash: await fakeHasher.hash('password123'),
      role,
    });
  }

  /** A course with one lesson and no quiz. */
  async function addCourse(instructorId: string, published = true) {
    const course = await repositories.courses.create({
      instructorId,
      title: 'Safety Basics',
      description: 'An introduction',
    });
    const lesson = (await repositories.courses.addLesson(course.id, {
      title: 'Welcome',
      content: 'Hello',
      videoUrl: null,
    }))!;
    if (published) await repositories.courses.publish(course.id);
    return { courseId: course.id, lessonId: lesson.id };
  }

  return { repositories, store, services, addUser, addCourse };
}
