import { describe, expect, it } from 'vitest';
import { createTestWorld } from './fakes';

async function setup() {
  const world = createTestWorld();
  const admin = await world.addUser('ADMIN');
  const instructor = await world.addUser('INSTRUCTOR');
  const learner = await world.addUser('LEARNER', 'Lee Learner');
  const { courseId, lessonId } = await world.addCourse(instructor.id);
  await world.services.learning.enroll(learner.id, courseId);
  const { certificate } = await world.services.learning.completeLesson(
    learner.id,
    courseId,
    lessonId,
  );
  return { ...world, admin, instructor, learner, courseId, certificate: certificate! };
}

describe('verification service', () => {
  it('returns exactly the four public fields', async () => {
    const { services, certificate } = await setup();

    expect(await services.verification.verify(certificate.number)).toStrictEqual({
      number: certificate.number,
      learnerName: 'Lee Learner',
      courseTitle: 'Safety Basics',
      completedAt: certificate.completedAt,
    });
  });

  it('ignores letter case and surrounding spaces', async () => {
    const { services, certificate } = await setup();

    const found = await services.verification.verify(`  ${certificate.number.toLowerCase()} `);

    expect(found.number).toBe(certificate.number);
  });

  it('gives the same answer for unknown, badly formed and partial numbers', async () => {
    const { services, certificate } = await setup();
    const inputs = [
      'MLP-1999-22222222',
      'not-a-number',
      certificate.number.slice(0, -1),
      `${certificate.number}2`,
      '',
    ];

    for (const input of inputs) {
      await expect(services.verification.verify(input)).rejects.toMatchObject({
        status: 404,
        code: 'NOT_FOUND',
        message: 'Certificate not found.',
      });
    }
  });

  it('still verifies after the learner and the course change', async () => {
    const { services, admin, instructor, learner, courseId, certificate } = await setup();

    await services.users.update(learner.id, { name: 'New Name' });
    await services.users.deactivate(admin, learner.id);
    await services.courses.update(instructor, courseId, { title: 'Renamed' });
    await services.courses.unpublish(admin, courseId);
    await services.courses.remove(admin, courseId);

    expect(await services.verification.verify(certificate.number)).toMatchObject({
      learnerName: 'Lee Learner',
      courseTitle: 'Safety Basics',
    });
  });
});
