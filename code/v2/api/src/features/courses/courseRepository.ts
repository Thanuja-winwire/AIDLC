import type { Prisma } from '@prisma/client';
import type { Db } from '../../db';
import type { Lesson, LessonInput } from '../../types';

/** A course that has not been removed. */
export interface CourseRecord {
  id: string;
  instructorId: string;
  instructorName: string;
  title: string;
  description: string;
  published: boolean;
}

export interface CourseSummaryRecord extends CourseRecord {
  lessonCount: number;
  quizCount: number;
}

export type RemoveLessonOutcome = 'removed' | 'not_found' | 'last_published_lesson';

/** Every read excludes removed courses and lessons. */
export interface CourseRepository {
  list(filter: { instructorId?: string; publishedOnly?: boolean }): Promise<CourseSummaryRecord[]>;
  findById(courseId: string): Promise<CourseRecord | null>;
  create(course: { instructorId: string; title: string; description: string }): Promise<CourseRecord>;
  update(courseId: string, changes: { title?: string; description?: string }): Promise<CourseRecord>;
  /** Returns false if there is no lesson to publish. */
  publish(courseId: string): Promise<boolean>;
  unpublish(courseId: string): Promise<void>;
  remove(courseId: string): Promise<void>;

  listLessons(courseId: string): Promise<Lesson[]>;
  addLesson(courseId: string, input: LessonInput): Promise<Lesson | null>;
  updateLesson(courseId: string, lessonId: string, input: LessonInput): Promise<Lesson | null>;
  removeLesson(courseId: string, lessonId: string): Promise<RemoveLessonOutcome>;
  /** Returns null unless `lessonIds` lists every current lesson exactly once. */
  reorderLessons(courseId: string, lessonIds: string[]): Promise<Lesson[] | null>;
}

const withInstructor = { instructor: { select: { name: true } } } satisfies Prisma.CourseInclude;

const lessonFields = {
  id: true,
  title: true,
  content: true,
  videoUrl: true,
  position: true,
} satisfies Prisma.LessonSelect;

type CourseRow = Prisma.CourseGetPayload<{ include: typeof withInstructor }>;

function toRecord(row: CourseRow): CourseRecord {
  return {
    id: row.id,
    instructorId: row.instructorId,
    instructorName: row.instructor.name,
    title: row.title,
    description: row.description,
    published: row.published,
  };
}

/**
 * Locks a course for the rest of the transaction, so lesson and publication changes
 * cannot interleave. Returns null if the course is missing or removed.
 */
async function lockCourse(tx: Prisma.TransactionClient, courseId: string) {
  await tx.$queryRaw`SELECT "id" FROM "Course" WHERE "id" = ${courseId} FOR UPDATE`;
  return tx.course.findFirst({ where: { id: courseId, removedAt: null } });
}

function currentLessons(client: Prisma.TransactionClient, courseId: string): Promise<Lesson[]> {
  return client.lesson.findMany({
    where: { courseId, removedAt: null },
    orderBy: { position: 'asc' },
    select: lessonFields,
  });
}

async function renumber(tx: Prisma.TransactionClient, lessonIds: string[]): Promise<void> {
  for (const [index, id] of lessonIds.entries()) {
    await tx.lesson.update({ where: { id }, data: { position: index + 1 } });
  }
}

export function createCourseRepository(db: Db): CourseRepository {
  return {
    async list({ instructorId, publishedOnly }) {
      const rows = await db.course.findMany({
        where: {
          removedAt: null,
          instructorId,
          published: publishedOnly ? true : undefined,
        },
        include: {
          ...withInstructor,
          _count: {
            select: {
              lessons: { where: { removedAt: null } },
              quizzes: { where: { removedAt: null } },
            },
          },
        },
        orderBy: [{ title: 'asc' }, { createdAt: 'asc' }],
      });
      return rows.map((row) => ({
        ...toRecord(row),
        lessonCount: row._count.lessons,
        quizCount: row._count.quizzes,
      }));
    },

    async findById(courseId) {
      const row = await db.course.findFirst({
        where: { id: courseId, removedAt: null },
        include: withInstructor,
      });
      return row ? toRecord(row) : null;
    },

    async create(course) {
      return toRecord(await db.course.create({ data: course, include: withInstructor }));
    },

    async update(courseId, changes) {
      return toRecord(
        await db.course.update({ where: { id: courseId }, data: changes, include: withInstructor }),
      );
    },

    publish(courseId) {
      return db.$transaction(async (tx) => {
        if (!(await lockCourse(tx, courseId))) return false;
        const lessons = await tx.lesson.count({ where: { courseId, removedAt: null } });
        if (lessons === 0) return false;
        await tx.course.update({ where: { id: courseId }, data: { published: true } });
        return true;
      });
    },

    async unpublish(courseId) {
      await db.course.update({ where: { id: courseId }, data: { published: false } });
    },

    async remove(courseId) {
      await db.course.update({ where: { id: courseId }, data: { removedAt: new Date() } });
    },

    listLessons: (courseId) => currentLessons(db, courseId),

    addLesson(courseId, input) {
      return db.$transaction(async (tx) => {
        if (!(await lockCourse(tx, courseId))) return null;
        const count = await tx.lesson.count({ where: { courseId, removedAt: null } });
        return tx.lesson.create({
          data: { ...input, courseId, position: count + 1 },
          select: lessonFields,
        });
      });
    },

    updateLesson(courseId, lessonId, input) {
      return db.$transaction(async (tx) => {
        const { count } = await tx.lesson.updateMany({
          where: { id: lessonId, courseId, removedAt: null },
          data: input,
        });
        if (count === 0) return null;
        return tx.lesson.findUnique({ where: { id: lessonId }, select: lessonFields });
      });
    },

    removeLesson(courseId, lessonId) {
      return db.$transaction(async (tx): Promise<RemoveLessonOutcome> => {
        const course = await lockCourse(tx, courseId);
        if (!course) return 'not_found';

        const lessons = await currentLessons(tx, courseId);
        if (!lessons.some((lesson) => lesson.id === lessonId)) return 'not_found';
        if (course.published && lessons.length === 1) return 'last_published_lesson';

        await tx.lesson.update({ where: { id: lessonId }, data: { removedAt: new Date() } });
        await renumber(
          tx,
          lessons.filter((lesson) => lesson.id !== lessonId).map((lesson) => lesson.id),
        );
        return 'removed';
      });
    },

    reorderLessons(courseId, lessonIds) {
      return db.$transaction(async (tx) => {
        if (!(await lockCourse(tx, courseId))) return null;

        const currentIds = new Set((await currentLessons(tx, courseId)).map((lesson) => lesson.id));
        const listsEveryLessonOnce =
          lessonIds.length === currentIds.size &&
          new Set(lessonIds).size === lessonIds.length &&
          lessonIds.every((id) => currentIds.has(id));
        if (!listsEveryLessonOnce) return null;

        await renumber(tx, lessonIds);
        return currentLessons(tx, courseId);
      });
    },
  };
}
