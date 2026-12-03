import jwt from "jsonwebtoken";
import { Response } from "express";
import { UserRole } from "../models/User.js";

export interface JwtPayload {
  userId: string;
  role: UserRole;
}

const COOKIE_NAME = "lms_token";

export const signToken = (payload: JwtPayload): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is missing in .env");

  return jwt.sign(payload, secret, { expiresIn: "7d" });
};

export const verifyToken = (token: string): JwtPayload | null => {
  try {
    const secret = process.env.JWT_SECRET;
    if (!secret) return null;
    return jwt.verify(token, secret) as JwtPayload;
  } catch {
    return null; // Invalid or expired token
  }
};

export const setAuthCookie = (res: Response, token: string): void => {
  const isProd = process.env.NODE_ENV === "production";

  res.cookie(COOKIE_NAME, token, {
    httpOnly: true, // Prevents XSS JavaScript attacks from reading the token
    secure: isProd, // HTTPS only in production; false on http://localhost
    sameSite: isProd ? "none" : "lax", // Allows cookies on localhost across ports
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in milliseconds
  });
};

export const clearAuthCookie = (res: Response): void => {
  res.clearCookie(COOKIE_NAME);
};

export { COOKIE_NAME };
