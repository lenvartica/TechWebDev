import { getCookie, setCookie, deleteCookie } from "hono/cookie";
import { verify } from "hono/jwt";
import type { AppContext, AppMiddleware, AuthUser } from "../types";
import { failure } from "../utils/response";

const COOKIE_NAME = "learning_session";

async function readUser(c: AppContext): Promise<AuthUser | null> {
  if (!c.env.JWT_SECRET || c.env.JWT_SECRET.length < 32) return null;
  const authorization = c.req.header("authorization");
  const token = authorization?.startsWith("Bearer ")
    ? authorization.slice(7)
    : getCookie(c, COOKIE_NAME);
  if (!token) return null;

  try {
    const payload = await verify(token, c.env.JWT_SECRET, "HS256");
    if (
      typeof payload.sub !== "string" ||
      typeof payload.name !== "string" ||
      typeof payload.email !== "string" ||
      typeof payload.username !== "string" ||
      (payload.role !== "student" && payload.role !== "admin")
    ) return null;
    return {
      id: payload.sub,
      name: payload.name,
      email: payload.email,
      username: payload.username,
      role: payload.role
    };
  } catch {
    return null;
  }
}

export const optionalAuth: AppMiddleware = async (c, next) => {
  const user = await readUser(c);
  if (user) c.set("user", user);
  await next();
};

export const requireAuth: AppMiddleware = async (c, next) => {
  if (!c.env.JWT_SECRET || c.env.JWT_SECRET.length < 32) {
    return failure(c, 503, "AUTH_NOT_CONFIGURED", "The learning API authentication secret is not configured.");
  }
  const user = await readUser(c);
  if (!user) return failure(c, 401, "UNAUTHENTICATED", "Sign in to continue.");
  c.set("user", user);
  await next();
};

export function writeSessionCookie(c: AppContext, token: string): void {
  setCookie(c, COOKIE_NAME, token, {
    httpOnly: true,
    secure: true,
    sameSite: "Lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7
  });
}

export function clearSessionCookie(c: AppContext): void {
  deleteCookie(c, COOKIE_NAME, { httpOnly: true, secure: true, sameSite: "Lax", path: "/" });
}
