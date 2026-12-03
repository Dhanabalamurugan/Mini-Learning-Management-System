import { userTypeDefs } from "./users/user.typeDefs.js";
import { userResolvers } from "./users/user.resolvers.js";
import { courseTypeDefs } from "./courses/course.typeDefs.js";
import { courseResolvers } from "./courses/course.resolvers.js";
import { enrollmentTypeDefs } from "./enrollments/enrollment.typeDefs.js";
import { enrollmentResolvers } from "./enrollments/enrollment.resolvers.js";

const baseTypeDefs = `#graphql
  type Query {
    health: String!
  }

  type Mutation {
    _empty: String
  }
`;

const baseResolvers = {
  Query: {
    health: () => "Mini LMS GraphQL API is running smoothly!",
  },
};

export const typeDefs = [baseTypeDefs, userTypeDefs, courseTypeDefs, enrollmentTypeDefs];
export const resolvers = [baseResolvers, userResolvers, courseResolvers, enrollmentResolvers];
