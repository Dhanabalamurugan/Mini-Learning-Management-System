import { Course, ICourse } from "../../models/Course.js";
import { Lesson, ILesson } from "../../models/Lesson.js";
import { User } from "../../models/User.js";
import { GraphQLContext } from "../context.js";
import {
  throwAuthError,
  throwBadRequestError,
  throwForbiddenError,
} from "../../utils/errors.js";

interface CreateCourseArgs {
  input: {
    title: string;
    description: string;
  };
}

interface AddLessonArgs {
  input: {
    courseId: string;
    title: string;
    content: string;
    order?: number;
  };
}

export const courseResolvers = {
  Query: {
    // Public: Anyone can browse all available courses
    courses: async () => {
      return Course.find().sort({ createdAt: -1 });
    },

    // Public: Fetch a single course by ID
    course: async (_parent: unknown, { id }: { id: string }) => {
      return Course.findById(id);
    },

    // Protected (Teachers): Fetch courses created by the logged-in teacher
    myTeachingCourses: async (_parent: unknown, _args: unknown, context: GraphQLContext) => {
      if (!context.user) throwAuthError();
      if (context.user!.role !== "TEACHER") {
        throwForbiddenError("Only teachers can view teaching courses");
      }

      return Course.find({ teacher: context.user!.userId }).sort({ createdAt: -1 });
    },
  },

  Mutation: {
    // Protected (Teachers only): Create a new course
    createCourse: async (
      _parent: unknown,
      { input }: CreateCourseArgs,
      context: GraphQLContext
    ) => {
      if (!context.user) throwAuthError();
      if (context.user!.role !== "TEACHER") {
        throwForbiddenError("Only teachers can create courses");
      }

      const course = await Course.create({
        title: input.title,
        description: input.description,
        teacher: context.user!.userId,
      });

      return course;
    },

    // Protected (Course Owner Teacher only): Add a lesson to their course
    addLesson: async (
      _parent: unknown,
      { input }: AddLessonArgs,
      context: GraphQLContext
    ) => {
      if (!context.user) throwAuthError();
      if (context.user!.role !== "TEACHER") {
        throwForbiddenError("Only teachers can add lessons");
      }

      const course = await Course.findById(input.courseId);
      if (!course) {
        throwBadRequestError("Course not found");
      }

      // Authorization check: Ensure this teacher actually owns this course!
      if (course!.teacher.toString() !== context.user!.userId) {
        throwForbiddenError("You can only add lessons to your own courses");
      }

      // Auto-calculate lesson order if not provided
      const existingCount = await Lesson.countDocuments({ course: course!.id });

      const lesson = await Lesson.create({
        title: input.title,
        content: input.content,
        order: input.order ?? existingCount + 1,
        course: course!.id,
      });

      return lesson;
    },
  },

  // Field Resolvers for nested properties on Course
  Course: {
    teacher: async (parent: ICourse) => {
      return User.findById(parent.teacher);
    },
    lessons: async (parent: ICourse) => {
      return Lesson.find({ course: parent.id }).sort({ order: 1 });
    },
    lessonCount: async (parent: ICourse) => {
      return Lesson.countDocuments({ course: parent.id });
    },
  },

  // Field Resolver so Lesson.courseId maps cleanly from Mongo's `course` field
  Lesson: {
    courseId: (parent: ILesson) => parent.course.toString(),
  },
};
