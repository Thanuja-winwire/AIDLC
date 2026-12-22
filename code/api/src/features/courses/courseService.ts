import { errors } from '../../errors';
import type {
  Actor,
  Lesson,
  LessonInput,
  ManagedCourse,
  ManagedCourseSummary,
} from '../../types';
import type { QuizRepository } from '../quizzes/quizRepository';
import { toManagedQuiz } from '../quizzes/grading';
import type { CourseRecord, CourseRepository } from './courseRepository';

interface Dependencies {
  courses: CourseRepository;
  quizzes: QuizRepository;
}

/** A course the actor may manage. Another instructor's course is reported as not found. */
export async function findManagedCourse(
  courses: CourseRepository,
  actor: Actor,
  courseId: string,
): Promise<CourseRecord> {
  const course = await courses.findById(courseId);
  const allowed =
    actor.role === 'ADMIN' || (actor.role === 'INSTRUCTOR' && course?.instructorId === actor.id);
  if (!course || !allowed) throw errors.notFound('Course');
  return course;
}

export function createCourseService({ courses, quizzes }: Dependencies) {
  const find = (actor: Actor, courseId: string) => findManagedCourse(courses, actor, courseId);

  async function view(course: CourseRecord): Promise<ManagedCourse> {
    const [lessons, quizRecords] = await Promise.all([
      courses.listLessons(course.id),
      quizzes.listByCourse(course.id),
    ]);
    const { id, title, description, instructorName, published } = course;
    return {
      id,
      title,
      description,
      instructorName,
      published,
      lessons,
      quizzes: quizRecords.map(toManagedQuiz),
    };
  }

  return {
    async list(actor: Actor): Promise<ManagedCourseSummary[]> {
      const records = await courses.list({
        instructorId: actor.role === 'ADMIN' ? undefined : actor.id,
      });
      return records.map(({ id, title, instructorName, published, lessonCount, quizCount }) => ({
        id,
        title,
        instructorName,
        published,
        lessonCount,
        quizCount,
      }));
    },

    async create(actor: Actor, input: { title: string; description: string }) {
      return view(await courses.create({ ...input, instructorId: actor.id }));
    },

    async get(actor: Actor, courseId: string) {
      return view(await find(actor, courseId));
    },

    async update(actor: Actor, courseId: string, changes: { title?: string; description?: string }) {
      await find(actor, courseId);
      return view(await courses.update(courseId, changes));
    },

    async publish(actor: Actor, courseId: string) {
      const course = await find(actor, courseId);
      if (!course.published && !(await courses.publish(courseId))) throw errors.noLessons();
      return view({ ...course, published: true });
    },

    async unpublish(actor: Actor, courseId: string) {
      const course = await find(actor, courseId);
      await courses.unpublish(courseId);
      return view({ ...course, published: false });
    },

    async remove(actor: Actor, courseId: string): Promise<void> {
      await find(actor, courseId);
      await courses.remove(courseId);
    },

    async addLesson(actor: Actor, courseId: string, input: LessonInput): Promise<Lesson> {
      await find(actor, courseId);
      const lesson = await courses.addLesson(courseId, input);
      if (!lesson) throw errors.notFound('Course');
      return lesson;
    },

    async updateLesson(
      actor: Actor,
      courseId: string,
      lessonId: string,
      input: LessonInput,
    ): Promise<Lesson> {
      await find(actor, courseId);
      const lesson = await courses.updateLesson(courseId, lessonId, input);
      if (!lesson) throw errors.notFound('Lesson');
      return lesson;
    },

    async removeLesson(actor: Actor, courseId: string, lessonId: string): Promise<void> {
      await find(actor, courseId);
      const outcome = await courses.removeLesson(courseId, lessonId);
      if (outcome === 'not_found') throw errors.notFound('Lesson');
      if (outcome === 'last_published_lesson') {
        throw errors.noLessons('Unpublish the course before removing its only lesson.');
      }
    },

    async reorderLessons(actor: Actor, courseId: string, lessonIds: string[]): Promise<Lesson[]> {
      await find(actor, courseId);
      const lessons = await courses.reorderLessons(courseId, lessonIds);
      if (!lessons) throw errors.validation({ lessonIds: 'List every lesson exactly once' });
      return lessons;
    },
  };
}

export type CourseService = ReturnType<typeof createCourseService>;
