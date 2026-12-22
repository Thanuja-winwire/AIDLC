import { describe, expect, it } from 'vitest';
import { createTestWorld } from './fakes';

async function setup() {
  const world = createTestWorld();
  const owner = await world.addUser('INSTRUCTOR', 'Owner');
  const other = await world.addUser('INSTRUCTOR', 'Other');
  const admin = await world.addUser('ADMIN');
  return { ...world, owner, other, admin };
}

describe('course service', () => {
  it('hides another instructor’s course but lets an administrator open it', async () => {
    const { services, addCourse, owner, other, admin } = await setup();
    const { courseId } = await addCourse(owner.id);

    await expect(services.courses.get(other, courseId)).rejects.toMatchObject({
      code: 'NOT_FOUND',
    });
    expect(await services.courses.list(other)).toEqual([]);
    expect(await services.courses.get(admin, courseId)).toMatchObject({ id: courseId });
  });

  it('needs a lesson before publishing', async () => {
    const { services, owner } = await setup();
    const course = await services.courses.create(owner, { title: 'Empty', description: 'None' });
    await expect(services.courses.publish(owner, course.id)).rejects.toMatchObject({
      code: 'NO_LESSONS',
    });
  });

  it('keeps the only lesson of a published course', async () => {
    const { services, addCourse, owner } = await setup();
    const { courseId, lessonId } = await addCourse(owner.id);

    await expect(services.courses.removeLesson(owner, courseId, lessonId)).rejects.toMatchObject({
      code: 'NO_LESSONS',
    });
    await services.courses.unpublish(owner, courseId);
    await services.courses.removeLesson(owner, courseId, lessonId);
    expect((await services.courses.get(owner, courseId)).lessons).toEqual([]);
  });

  it('reorders only when every lesson is listed once', async () => {
    const { services, addCourse, owner } = await setup();
    const { courseId, lessonId } = await addCourse(owner.id);
    const second = await services.courses.addLesson(owner, courseId, {
      title: 'Next',
      content: 'More',
      videoUrl: null,
    });

    await expect(
      services.courses.reorderLessons(owner, courseId, [lessonId]),
    ).rejects.toMatchObject({ code: 'VALIDATION_ERROR' });
    const reordered = await services.courses.reorderLessons(owner, courseId, [
      second.id,
      lessonId,
    ]);
    expect(reordered.map((lesson) => lesson.id)).toEqual([second.id, lessonId]);
  });

  it('hides a removed course from everyone', async () => {
    const { services, addCourse, owner, admin } = await setup();
    const { courseId } = await addCourse(owner.id);
    await services.courses.remove(admin, courseId);

    await expect(services.courses.get(admin, courseId)).rejects.toMatchObject({
      code: 'NOT_FOUND',
    });
    await expect(services.courses.get(owner, courseId)).rejects.toMatchObject({
      code: 'NOT_FOUND',
    });
  });
});
