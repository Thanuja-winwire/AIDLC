import { describe, expect, it } from 'vitest';
import { createTestWorld } from './fakes';

async function setup(published = true) {
  const world = createTestWorld();
  const instructor = await world.addUser('INSTRUCTOR');
  const learner = await world.addUser('LEARNER');
  const course = await world.addCourse(instructor.id, published);
  return { ...world, instructor, learner, ...course };
}

describe('learning service', () => {
  it('enrolls once and returns the existing enrollment afterwards', async () => {
    const { services, store, learner, courseId } = await setup();
    expect((await services.learning.enroll(learner.id, courseId)).created).toBe(true);
    expect((await services.learning.enroll(learner.id, courseId)).created).toBe(false);
    expect(store.enrollments).toHaveLength(1);
  });

  it('hides an unpublished course from learners who are not enrolled', async () => {
    const { services, learner, courseId } = await setup(false);
    expect(await services.learning.catalog(learner.id)).toEqual([]);
    await expect(services.learning.courseDetail(learner.id, courseId)).rejects.toMatchObject({
      code: 'NOT_FOUND',
    });
    await expect(services.learning.enroll(learner.id, courseId)).rejects.toMatchObject({
      code: 'NOT_FOUND',
    });
  });

  it('lets an enrolled learner finish a course that was unpublished', async () => {
    const { services, instructor, learner, courseId, lessonId } = await setup();
    await services.learning.enroll(learner.id, courseId);
    await services.courses.unpublish(instructor, courseId);

    const outcome = await services.learning.completeLesson(learner.id, courseId, lessonId);

    expect(outcome.progress).toMatchObject({ percent: 100, completed: true });
    expect(outcome.certificate).not.toBeNull();
  });

  it('records a lesson completion once', async () => {
    const { services, store, learner, courseId, lessonId } = await setup();
    await services.learning.enroll(learner.id, courseId);
    await services.learning.completeLesson(learner.id, courseId, lessonId);
    await services.learning.completeLesson(learner.id, courseId, lessonId);
    expect(store.completions).toHaveLength(1);
    expect(store.certificates).toHaveLength(1);
  });

  it('requires enrollment for lesson content', async () => {
    const { services, learner, courseId } = await setup();
    await expect(services.learning.learnView(learner.id, courseId)).rejects.toMatchObject({
      code: 'NOT_ENROLLED',
    });
  });
});
