import { inflateSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { renderCertificate } from '../src/features/certificates/pdfRenderer';
import { createTestWorld } from './fakes';

const lesson = { title: 'Extra', content: 'More', videoUrl: null };

/** The text drawn in a PDF, which pdfkit stores as hex strings inside compressed streams. */
function pdfText(pdf: Buffer): string {
  const streams = pdf.toString('latin1').matchAll(/stream\r?\n([\s\S]*?)\r?\nendstream/g);
  return Array.from(streams, ([, data]) => inflateSync(Buffer.from(data, 'latin1')).toString())
    .flatMap((stream) =>
      Array.from(stream.matchAll(/<([0-9a-fA-F]+)>/g), ([, hex]) =>
        Buffer.from(hex, 'hex').toString('latin1'),
      ),
    )
    .join('');
}

const pageCount = (pdf: Buffer) => pdf.toString('latin1').match(/\/Type \/Page(?!s)/g)!.length;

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

  it('prints the verification page address on the PDF', async () => {
    const { services, learner, courseId, lessonId } = await setup();
    const { certificate } = await services.learning.completeLesson(learner.id, courseId, lessonId);

    const { content } = await services.certificates.pdf(learner.id, certificate!.id);

    expect(pdfText(content)).toContain(
      'Verify this certificate at http://localhost:5173/verify',
    );
    expect(pageCount(content)).toBe(1);
  });

  it('stays on one page with the longest names', async () => {
    const pdf = await renderCertificate(
      {
        number: 'MLP-2027-ABCD2345',
        learnerName: 'W'.repeat(100),
        courseTitle: 'W'.repeat(150),
        completedAt: new Date('2027-03-01T10:00:00Z'),
      },
      'https://learning.meridian.example.com/verify',
    );
    expect(pageCount(pdf)).toBe(1);
  });
});
