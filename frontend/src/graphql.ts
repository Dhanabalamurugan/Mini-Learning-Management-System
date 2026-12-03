import { gql } from "@apollo/client";

export const ME_QUERY = gql`
  query Me {
    me { id name email role }
  }
`;

export const COURSES_QUERY = gql`
  query Courses {
    courses {
      id title description lessonCount
      teacher { name }
      lessons { id title content order }
    }
  }
`;

export const MY_ENROLLMENTS_QUERY = gql`
  query MyEnrollments {
    myEnrollments {
      id completedCount totalLessons progressPercentage
      course { id }
      completedLessons { id }
    }
  }
`;

export const SIGNUP_MUTATION = gql`
  mutation Signup($input: SignupInput!) {
    signup(input: $input) { id name email role }
  }
`;

export const LOGIN_MUTATION = gql`
  mutation Login($input: LoginInput!) {
    login(input: $input) { id name email role }
  }
`;

export const LOGOUT_MUTATION = gql`
  mutation Logout { logout }
`;

export const CREATE_COURSE_MUTATION = gql`
  mutation CreateCourse($input: CreateCourseInput!) {
    createCourse(input: $input) { id title }
  }
`;

export const ADD_LESSON_MUTATION = gql`
  mutation AddLesson($input: AddLessonInput!) {
    addLesson(input: $input) { id title }
  }
`;

export const ENROLL_MUTATION = gql`
  mutation Enroll($courseId: ID!) {
    enrollInCourse(courseId: $courseId) { id }
  }
`;

export const COMPLETE_LESSON_MUTATION = gql`
  mutation CompleteLesson($courseId: ID!, $lessonId: ID!) {
    markLessonComplete(courseId: $courseId, lessonId: $lessonId) {
      id progressPercentage
    }
  }
`;
