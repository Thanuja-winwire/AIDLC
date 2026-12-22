import { describe, expect, it } from 'vitest';
import { answersFor, createTestWorld, sampleQuiz } from './fakes';

async function setup() {
  const world = createTestWorld();
  const instructor = await world.addUser('INSTRUCTOR');
  const learner = await world.addUser('LEARNER');
  const { courseId, lessonId } = await world.addCourse(instructor.id);
  const quiz = await world.services.quizzes.create(instructor, courseId, sampleQuiz());
  await world.services.learning.enroll(learner.id, courseId);
  return { ...world, instructor, learner, courseId, lessonId, quiz };
}

describe('quiz service', () => {
  it('grades an attempt and allows retakes, keeping an earlier pass', async () => {
    const { services, store, learner, courseId, quiz } = await setup();

    const first = await services.quizzes.submit(learner.id, courseId, quiz.id, answersFor(quiz));
    const second = await services.quizzes.submit(
      learner.id,
      courseId,
      quiz.id,
      answersFor(quiz, false),
    );

    expect(first.result).toEqual({ scorePercent: 100, passed: true, hasPassed: true });
    expect(second.result).toEqual({ scorePercent: 0, passed: false, hasPassed: true });
    expect(store.attempts).toHaveLength(2);
  });

  it('issues the certificate when the last requirement is met', async () => {
    const { services, learner, courseId, lessonId, quiz } = await setup();
    await services.learning.completeLesson(learner.id, courseId, lessonId);

    const outcome = await services.quizzes.submit(learner.id, courseId, quiz.id, answersFor(quiz));

    expect(outcome.certificate?.courseId).toBe(courseId);
    expect(outcome.progress.completed).toBe(true);
  });

  it('stores nothing when the quiz has changed', async () => {
    const { services, store, instructor, learner, courseId, quiz } = await setup();
    const oldAnswers = answersFor(quiz);
    await services.quizzes.replace(instructor, courseId, quiz.id, sampleQuiz());

    await expect(
      services.quizzes.submit(learner.id, courseId, quiz.id, oldAnswers),
    ).rejects.toMatchObject({ code: 'QUIZ_CHANGED' });
    expect(store.attempts).toHaveLength(0);
  });

  it('requires enrollment', async () => {
    const { services, addUser, courseId, quiz } = await setup();
    const stranger = await addUser('LEARNER', 'Stranger');
    await expect(
      services.quizzes.getForLearner(stranger.id, courseId, quiz.id),
    ).rejects.toMatchObject({ code: 'NOT_ENROLLED' });
  });

  it('rejects a quiz that belongs to another course', async () => {
    const { services, addCourse, instructor, quiz } = await setup();
    const other = await addCourse(instructor.id);
    await expect(
      services.quizzes.remove(instructor, other.courseId, quiz.id),
    ).rejects.toMatchObject({ code: 'NOT_FOUND' });
  });
});
