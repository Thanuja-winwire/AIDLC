import type { Actor, CourseProgressReport } from '../../types';
import type { CourseRepository } from '../courses/courseRepository';
import { findManagedCourse } from '../courses/courseService';
import { computeProgress, quizStanding } from '../learning/progress';
import type { QuizRepository } from '../quizzes/quizRepository';
import type { ReportingRepository } from './reportingRepository';

interface Dependencies {
  courses: CourseRepository;
  quizzes: QuizRepository;
  reporting: ReportingRepository;
}

export function createReportingService({ courses, quizzes, reporting }: Dependencies) {
  return {
    async courseProgress(actor: Actor, courseId: string): Promise<CourseProgressReport> {
      const course = await findManagedCourse(courses, actor, courseId);
      const [lessons, quizList, activity] = await Promise.all([
        courses.listLessons(courseId),
        quizzes.listByCourse(courseId),
        reporting.getCourseActivity(courseId),
      ]);
      const certified = new Set(activity.certifiedLearnerIds);

      return {
        courseId: course.id,
        courseTitle: course.title,
        learners: activity.learners.map((learner) => {
          const attempts = activity.attempts.filter((item) => item.learnerId === learner.id);
          return {
            learnerId: learner.id,
            name: learner.name,
            email: learner.email,
            progress: computeProgress({
              lessonIds: lessons.map((lesson) => lesson.id),
              quizIds: quizList.map((quiz) => quiz.id),
              completedLessonIds: activity.completions
                .filter((item) => item.learnerId === learner.id)
                .map((item) => item.lessonId),
              attempts,
              certified: certified.has(learner.id),
            }),
            quizzes: quizList.map((quiz) => ({
              quizId: quiz.id,
              title: quiz.title,
              ...quizStanding(quiz.id, attempts),
            })),
          };
        }),
      };
    },
  };
}

export type ReportingService = ReturnType<typeof createReportingService>;
