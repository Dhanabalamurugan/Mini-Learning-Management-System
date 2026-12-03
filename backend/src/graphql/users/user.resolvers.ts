import bcrypt from "bcryptjs";
import { User } from "../../models/User.js";
import { GraphQLContext } from "../context.js";
import { clearAuthCookie, setAuthCookie, signToken } from "../../utils/jwt.js";
import { throwBadRequestError } from "../../utils/errors.js";

interface SignupArgs {
  input: {
    name: string;
    email: string;
    password: string;
    role?: "STUDENT" | "TEACHER";
  };
}

interface LoginArgs {
  input: {
    email: string;
    password: string;
  };
}

export const userResolvers = {
  Query: {
    me: async (_parent: unknown, _args: unknown, context: GraphQLContext) => {
      if (!context.user) return null;
      return User.findById(context.user.userId);
    },
  },

  Mutation: {
    signup: async (_parent: unknown, { input }: SignupArgs, context: GraphQLContext) => {
      const { name, email, password, role } = input;

      if (password.length < 6) {
        throwBadRequestError("Password must be at least 6 characters long");
      }

      const existingUser = await User.findOne({ email: email.toLowerCase() });
      if (existingUser) {
        throwBadRequestError("An account with this email already exists");
      }

      // Hash password with 10 salt rounds before storing in MongoDB
      const hashedPassword = await bcrypt.hash(password, 10);

      const user = await User.create({
        name,
        email,
        password: hashedPassword,
        role: role || "STUDENT",
      });

      // Sign JWT and attach it as an httpOnly cookie on the response
      const token = signToken({ userId: user.id, role: user.role });
      setAuthCookie(context.res, token);

      return user;
    },

    login: async (_parent: unknown, { input }: LoginArgs, context: GraphQLContext) => {
      const { email, password } = input;

      const user = await User.findOne({ email: email.toLowerCase() });
      if (!user) {
        throwBadRequestError("Invalid email or password");
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        throwBadRequestError("Invalid email or password");
      }

      const token = signToken({ userId: user.id, role: user.role });
      setAuthCookie(context.res, token);

      return user;
    },

    logout: (_parent: unknown, _args: unknown, context: GraphQLContext): boolean => {
      clearAuthCookie(context.res);
      return true;
    },
  },
};
