import { Request, Response } from "express";
import { COOKIE_NAME, JwtPayload, verifyToken } from "../utils/jwt.js";

export interface GraphQLContext {
  req: Request;
  res: Response;
  user: JwtPayload | null;
}

export const buildContext = async ({
  req,
  res,
}: {
  req: Request;
  res: Response;
}): Promise<GraphQLContext> => {
  const token = req.cookies?.[COOKIE_NAME];
  const user = token ? verifyToken(token) : null;

  return { req, res, user };
};
