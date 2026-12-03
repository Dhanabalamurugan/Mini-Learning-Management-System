export const userTypeDefs = `#graphql
  enum Role {
    STUDENT
    TEACHER
  }

  type User {
    id: ID!
    name: String!
    email: String!
    role: Role!
    createdAt: String!
  }

  input SignupInput {
    name: String!
    email: String!
    password: String!
    role: Role = STUDENT
  }

  input LoginInput {
    email: String!
    password: String!
  }

  extend type Query {
    me: User
  }

  extend type Mutation {
    signup(input: SignupInput!): User!
    login(input: LoginInput!): User!
    logout: Boolean!
  }
`;
