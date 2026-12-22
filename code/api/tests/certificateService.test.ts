import { describe, expect, it } from 'vitest';
import { createTestWorld } from './fakes';

const lesson = { title: 'Extra', content: 'More', videoUrl: null };

async function setup() {
  const world = createTestWorld(() => new Date('2027-03-01T10:00:00Z'));
  const instructor = await world.addUser('INSTRUCTOR');
  const learner = await world.addUser('LEARNER', 'Lee Learner');
  const course = await world.addCourse(instructor.id);
  await world.services.learning.enroll(learner.id, course.courseId);
  return { ...world, instructor, learner, ...course };
}

describe('certificate service', () => {
  it('issues nothing until every lesson is complete', async () => {
    const { services, learner } = await setup();
    expect(await services.certificates.listForLearner(learner.id)).toEqual([]);
  });

  it('keeps the certificate unchanged after content and names change', async () => {
    const { services, instructor, learner, courseId, lessonId } = await setup();
    await services.learning.completeLesson(learner.id, courseId, lessonId);
    const [issued] = await services.certificates.listForLearner(learner.id);

    await services.courses.addLesson(instructor, courseId, lesson);
    await services.courses.update(instructor, courseId, { title: 'Renamed' });
    await services.users.update(learner.id, { name: 'New Name' });

    expect(issued.number).toMatch(/^MLP-2027-[2-9A-HJ-NP-Z]{8}$/);
    expect(await services.certificates.listForLearner(learner.id)).toEqual([issued]);
    expect((await services.learning.myCourses(learner.id))[0].progress).toMatchObject({
      percent: 50,
      completed: true,
    });
  });

  it('is issued on the next visit after the unfinished lesson is removed', async () => {
    const { services, instructor, learner, courseId, lessonId } = await setup();
    const extra = await services.courses.addLesson(instructor, courseId, lesson);
    await services.learning.completeLesson(learner.id, courseId, lessonId);
    await services.courses.removeLesson(instructor, courseId, extra.id);

    expect(await services.certificates.listForLearner(learner.id)).toHaveLength(1);
  });

  it('gives the PDF to its owner only', async () => {
    const { services, addUser, learner, courseId, lessonId } = await setup();
    const { certificate } = await services.learning.completeLesson(learner.id, courseId, lessonId);
    const stranger = await addUser('LEARNER', 'Stranger');

    const pdf = await services.certificates.pdf(learner.id, certificate!.id);
    expect(pdf.content.subarray(0, 4).toString()).toBe('%PDF');
    await expect(services.certificates.pdf(stranger.id, certificate!.id)).rejects.toMatchObject({
      code: 'NOT_FOUND',
    });
  });
});
