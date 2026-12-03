export const courseTypeDefs = `#graphql
  type Lesson {
    id: ID!
    title: String!
    content: String!
    order: Int!
    courseId: ID!
    createdAt: String!
  }

  type Course {
    id: ID!
    title: String!
    description: String!
    teacher: User!
    lessons: [Lesson!]!
    lessonCount: Int!
    createdAt: String!
  }

  input CreateCourseInput {
    title: String!
    description: String!
  }

  input AddLessonInput {
    courseId: ID!
    title: String!
    content: String!
    order: Int
  }

  extend type Query {
    courses: [Course!]!
    course(id: ID!): Course
    myTeachingCourses: [Course!]!
  }

  extend type Mutation {
    createCourse(input: CreateCourseInput!): Course!
    addLesson(input: AddLessonInput!): Lesson!
  }
`;
