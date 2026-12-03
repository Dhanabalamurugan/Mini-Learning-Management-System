import { GraphQLError } from "graphql";

export const throwAuthError = (message = "You must be logged in to perform this action"): never => {
  throw new GraphQLError(message, {
    extensions: { code: "UNAUTHENTICATED" },
  });
};

export const throwForbiddenError = (message = "You do not have permission to perform this action"): never => {
  throw new GraphQLError(message, {
    extensions: { code: "FORBIDDEN" },
  });
};

export const throwBadRequestError = (message: string): never => {
  throw new GraphQLError(message, {
    extensions: { code: "BAD_USER_INPUT" },
  });
};
