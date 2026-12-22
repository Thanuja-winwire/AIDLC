import { describe, expect, it } from 'vitest';
import { answersFor, createTestWorld, sampleQuiz } from './fakes';

async function setup() {
  const world = createTestWorld();
  const owner = await world.addUser('INSTRUCTOR', 'Owner');
  const learner = await world.addUser('LEARNER', 'Lee');
  const course = await world.addCourse(owner.id);
  const quiz = await world.services.quizzes.create(owner, course.courseId, sampleQuiz());
  await world.services.learning.enroll(learner.id, course.courseId);
  return { ...world, owner, learner, quiz, ...course };
}

describe('reporting service', () => {
  it('shows each learner’s progress and quiz results, deactivated learners included', async () => {
    const { services, store, owner, learner, courseId, quiz } = await setup();
    await services.quizzes.submit(learner.id, courseId, quiz.id, answersFor(quiz));
    store.users.find((user) => user.id === learner.id)!.active = false;

    const report = await services.reporting.courseProgress(owner, courseId);

    expect(report.learners).toHaveLength(1);
    expect(report.learners[0]).toMatchObject({
      name: 'Lee',
      progress: { completedLessons: 0, passedQuizzes: 1, completed: false },
      quizzes: [{ quizId: quiz.id, bestScore: 100, passed: true }],
    });
  });

  it('never issues certificates', async () => {
    const { services, store, repositories, owner, learner, courseId, lessonId, quiz } =
      await setup();
    await repositories.learning.completeLesson(learner.id, lessonId);
    await repositories.quizzes.addAttempt({
      learnerId: learner.id,
      quizId: quiz.id,
      scorePercent: 100,
      passed: true,
    });

    await services.reporting.courseProgress(owner, courseId);

    expect(store.certificates).toHaveLength(0);
  });

  it('is hidden from other instructors', async () => {
    const { services, addUser, courseId } = await setup();
    const other = await addUser('INSTRUCTOR', 'Other');
    await expect(services.reporting.courseProgress(other, courseId)).rejects.toMatchObject({
      code: 'NOT_FOUND',
    });
  });
});
