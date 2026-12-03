export const enrollmentTypeDefs = `#graphql
  type Enrollment {
    id: ID!
    student: User!
    course: Course!
    completedLessons: [Lesson!]!
    completedCount: Int!
    totalLessons: Int!
    progressPercentage: Float!
    enrolledAt: String!
  }

  extend type Query {
    myEnrollments: [Enrollment!]!
    courseProgress(courseId: ID!): Enrollment
  }

  extend type Mutation {
    enrollInCourse(courseId: ID!): Enrollment!
    markLessonComplete(courseId: ID!, lessonId: ID!): Enrollment!
  }
`;
