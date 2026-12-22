/**
 * End-to-end test against a real PostgreSQL database named by TEST_DATABASE_URL.
 * It EMPTIES that schema, so it refuses to run against `public`.
 */
import 'dotenv/config';
import { execSync } from 'node:child_process';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp, createRepositories, createServices } from '../../src/app';
import { createDb, Db } from '../../src/db';

const ORIGIN = 'http://localhost:5173';

function testDatabaseUrl(): string {
  const value = process.env.TEST_DATABASE_URL;
  if (!value) throw new Error('TEST_DATABASE_URL is not set.');
  const url = new URL(value);
  const schema = url.searchParams.get('schema');
  if (!schema || schema === 'public') {
    throw new Error('TEST_DATABASE_URL must name a schema other than public.');
  }
  // The row-locking queries use unqualified table names, so point the search path there too.
  url.searchParams.set('options', `-c search_path=${schema}`);
  return url.toString().replace(/\+/g, '%20');
}

describe('API against PostgreSQL', () => {
  let db: Db;
  let app: ReturnType<typeof createApp>;

  beforeAll(async () => {
    const databaseUrl = testDatabaseUrl();
    execSync('npx prisma migrate deploy', {
      env: { ...process.env, DATABASE_URL: databaseUrl },
      stdio: 'inherit',
    });
    db = createDb(databaseUrl);
    await db.$executeRawUnsafe(
      'TRUNCATE "User", "Session", "Course", "Lesson", "Quiz", "Question", "Option", ' +
        '"Enrollment", "LessonCompletion", "QuizAttempt", "Certificate" CASCADE',
    );
    const repositories = createRepositories(db);
    await createServices(repositories).users.createFirstAdmin({
      name: 'Admin',
      email: 'admin@example.com',
      password: 'password123',
    });
    app = createApp({ config: { webOrigin: ORIGIN, isProduction: false }, repositories });
  });

  afterAll(async () => {
    await db?.$disconnect();
  });

  async function signIn(email: string) {
    const agent = request.agent(app);
    await agent
      .post('/api/auth/login')
      .set('Origin', ORIGIN)
      .send({ email, password: 'password123' })
      .expect(200);
    return agent;
  }

  it('takes a course from creation to certificate and keeps records after removal', async () => {
    const admin = await signIn('admin@example.com');

    const staff = await admin
      .post('/api/admin/users')
      .set('Origin', ORIGIN)
      .send({
        name: 'Ira',
        email: 'ira@example.com',
        role: 'INSTRUCTOR',
        password: 'password123',
      })
      .expect(201);
    expect(staff.body.user.role).toBe('INSTRUCTOR');

    const instructor = await signIn('ira@example.com');
    const created = await instructor
      .post('/api/manage/courses')
      .set('Origin', ORIGIN)
      .send({ title: 'Safety', description: 'Basics' })
      .expect(201);
    const courseId: string = created.body.course.id;
    const coursePath = `/api/manage/courses/${courseId}`;

    const addLesson = (title: string) =>
      instructor
        .post(`${coursePath}/lessons`)
        .set('Origin', ORIGIN)
        .send({ title, content: 'Text', videoUrl: null })
        .expect(201);
    const first = (await addLesson('One')).body.lesson;
    const second = (await addLesson('Two')).body.lesson;
    await instructor
      .put(`${coursePath}/lesson-order`)
      .set('Origin', ORIGIN)
      .send({ lessonIds: [second.id, first.id] })
      .expect(200);
    await instructor
      .delete(`${coursePath}/lessons/${second.id}`)
      .set('Origin', ORIGIN)
      .expect(204);

    const quizBody = {
      title: 'Check',
      questions: [
        {
          text: 'Pick the right one',
          options: [
            { text: 'Right', isCorrect: true },
            { text: 'Wrong', isCorrect: false },
          ],
        },
      ],
    };
    const quizCreated = await instructor
      .post(`${coursePath}/quizzes`)
      .set('Origin', ORIGIN)
      .send(quizBody)
      .expect(201);
    const quizId: string = quizCreated.body.quiz.id;
    await instructor
      .put(`${coursePath}/quizzes/${quizId}`)
      .set('Origin', ORIGIN)
      .send(quizBody)
      .expect(200);
    await instructor.post(`${coursePath}/publish`).set('Origin', ORIGIN).expect(200);

    const learner = request.agent(app);
    await learner
      .post('/api/auth/register')
      .set('Origin', ORIGIN)
      .send({ name: 'Lee', email: 'lee@example.com', password: 'password123' })
      .expect(201);
    await learner.post(`/api/courses/${courseId}/enrollment`).set('Origin', ORIGIN).expect(201);
    await learner.post(`/api/courses/${courseId}/enrollment`).set('Origin', ORIGIN).expect(200);
    await learner
      .put(`/api/courses/${courseId}/lessons/${first.id}/completion`)
      .set('Origin', ORIGIN)
      .expect(200);

    const quiz = (await learner.get(`/api/courses/${courseId}/quizzes/${quizId}`).expect(200)).body
      .quiz;
    expect(JSON.stringify(quiz)).not.toContain('isCorrect');
    const question = quiz.questions[0];
    const right = question.options.find((option: { text: string }) => option.text === 'Right');
    const attempt = await learner
      .post(`/api/courses/${courseId}/quizzes/${quizId}/attempts`)
      .set('Origin', ORIGIN)
      .send({ answers: [{ questionId: question.id, optionId: right.id }] })
      .expect(201);
    const certificateId: string = attempt.body.certificate.id;
    const certificateNumber: string = attempt.body.certificate.number;

    const report = await instructor.get(`${coursePath}/progress`).expect(200);
    expect(report.body.learners[0].progress.completed).toBe(true);

    await admin.delete(coursePath).set('Origin', ORIGIN).expect(204);
    const certificates = await learner.get('/api/me/certificates').expect(200);
    expect(certificates.body.certificates).toHaveLength(1);
    await learner
      .get(`/api/certificates/${certificateId}/pdf`)
      .expect('Content-Type', /application\/pdf/)
      .expect(200);

    // A visitor with no session can still verify it, although the course has been removed.
    const verified = await request(app)
      .get(`/api/verify/${certificateNumber.toLowerCase()}`)
      .expect(200);
    expect(verified.body.certificate).toEqual({
      number: certificateNumber,
      learnerName: 'Lee',
      courseTitle: 'Safety',
      completedAt: attempt.body.certificate.completedAt,
    });
    await request(app).get('/api/verify/MLP-1999-22222222').expect(404);

    await admin
      .post(`/api/admin/users/${staff.body.user.id}/deactivate`)
      .set('Origin', ORIGIN)
      .expect(200);
    await instructor.get('/api/auth/me').expect(401);
  });
});
