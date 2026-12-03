import { Types } from "mongoose";
import { Enrollment, IEnrollment } from "../../models/Enrollment.js";
import { Course } from "../../models/Course.js";
import { Lesson } from "../../models/Lesson.js";
import { User } from "../../models/User.js";
import { GraphQLContext } from "../context.js";
import {
  throwAuthError,
  throwBadRequestError,
  throwForbiddenError,
} from "../../utils/errors.js";

export const enrollmentResolvers = {
  Query: {
    myEnrollments: async (_parent: unknown, _args: unknown, context: GraphQLContext) => {
      if (!context.user) throwAuthError();
      if (context.user!.role !== "STUDENT") {
        throwForbiddenError("Only students have enrollments");
      }

      return Enrollment.find({ student: context.user!.userId }).sort({ createdAt: -1 });
    },

    courseProgress: async (
      _parent: unknown,
      { courseId }: { courseId: string },
      context: GraphQLContext
    ) => {
      if (!context.user) throwAuthError();

      return Enrollment.findOne({
        student: context.user!.userId,
        course: courseId,
      });
    },
  },

  Mutation: {
    enrollInCourse: async (
      _parent: unknown,
      { courseId }: { courseId: string },
      context: GraphQLContext
    ) => {
      if (!context.user) throwAuthError();
      if (context.user!.role !== "STUDENT") {
        throwForbiddenError("Only students can enroll in courses");
      }

      const course = await Course.findById(courseId);
      if (!course) throwBadRequestError("Course not found");

      const existing = await Enrollment.findOne({
        student: context.user!.userId,
        course: courseId,
      });
      if (existing) throwBadRequestError("You are already enrolled in this course");

      return Enrollment.create({
        student: context.user!.userId,
        course: courseId,
        completedLessons: [],
      });
    },

    markLessonComplete: async (
      _parent: unknown,
      { courseId, lessonId }: { courseId: string; lessonId: string },
      context: GraphQLContext
    ) => {
      if (!context.user) throwAuthError();
      if (context.user!.role !== "STUDENT") {
        throwForbiddenError("Only students can complete lessons");
      }

      const enrollment = await Enrollment.findOne({
        student: context.user!.userId,
        course: courseId,
      });
      if (!enrollment) {
        throwForbiddenError("You must enroll in this course before completing lessons");
      }

      const lesson = await Lesson.findOne({ _id: lessonId, course: courseId });
      if (!lesson) {
        throwBadRequestError("Lesson does not belong to this course");
      }

      return Enrollment.findByIdAndUpdate(
        enrollment!.id,
        { $addToSet: { completedLessons: new Types.ObjectId(lessonId) } },
        { new: true }
      );
    },
  },

  Enrollment: {
    student: async (parent: IEnrollment) => User.findById(parent.student),
    course: async (parent: IEnrollment) => Course.findById(parent.course),
    completedLessons: async (parent: IEnrollment) =>
      Lesson.find({ _id: { $in: parent.completedLessons } }).sort({ order: 1 }),
    completedCount: (parent: IEnrollment) => parent.completedLessons.length,
    totalLessons: async (parent: IEnrollment) =>
      Lesson.countDocuments({ course: parent.course }),
    progressPercentage: async (parent: IEnrollment) => {
      const total = await Lesson.countDocuments({ course: parent.course });
      if (total === 0) return 0;
      return Math.round((parent.completedLessons.length / total) * 100);
    },
    enrolledAt: (parent: IEnrollment) => parent.createdAt.toISOString(),
  },
};
