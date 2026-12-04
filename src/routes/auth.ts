import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { sign } from "hono/jwt";
import { z } from "zod";
import type { AppContext, AppEnv, AuthUser } from "../types";
import { clearSessionCookie, requireAuth, writeSessionCookie } from "../middleware/auth";
import { hashPassword, verifyPassword } from "../utils/crypto";
import { failure, success } from "../utils/response";

const credentialsSchema = z.object({
  email: z.string().email().max(254).transform((value) => value.trim().toLowerCase()),
  password: z.string().min(10).max(128)
});
const registerSchema = credentialsSchema.extend({
  name: z.string().trim().min(1).max(100),
  username: z.string().trim().min(3).max(30).regex(/^[a-zA-Z0-9_]+$/).transform((value) => value.toLowerCase())
});

export const authRoutes = new Hono<AppEnv>();

async function issueSession(c: AppContext, user: AuthUser): Promise<void> {
  const now = Math.floor(Date.now() / 1000);
  const token = await sign(
    { sub: user.id, name: user.name, email: user.email, username: user.username, role: user.role, iat: now, exp: now + 7 * 86400 },
    c.env.JWT_SECRET,
    "HS256"
  );
  writeSessionCookie(c, token);
}

authRoutes.post("/register", zValidator("json", registerSchema), async (c) => {
  if (!c.env.JWT_SECRET || c.env.JWT_SECRET.length < 32) {
    return failure(c, 503, "AUTH_NOT_CONFIGURED", "The learning API authentication secret is not configured.");
  }
  const input = c.req.valid("json");
  const id = crypto.randomUUID();
  const passwordHash = await hashPassword(input.password);
  try {
    await c.env.DB.prepare(
      "INSERT INTO users (id, name, email, username, password_hash) VALUES (?, ?, ?, ?, ?)"
    ).bind(id, input.name, input.email, input.username, passwordHash).run();
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.includes("UNIQUE constraint failed")) {
      return failure(c, 409, "ACCOUNT_EXISTS", "That email or username is already registered.");
    }
    throw error;
  }
  const user: AuthUser = { id, name: input.name, email: input.email, username: input.username, role: "student" };
  await issueSession(c, user);
  return success(c, { user }, 201);
});

authRoutes.post("/login", zValidator("json", credentialsSchema), async (c) => {
  if (!c.env.JWT_SECRET || c.env.JWT_SECRET.length < 32) {
    return failure(c, 503, "AUTH_NOT_CONFIGURED", "The learning API authentication secret is not configured.");
  }
  const input = c.req.valid("json");
  const row = await c.env.DB.prepare(
    "SELECT id, name, email, username, role, password_hash FROM users WHERE email = ? COLLATE NOCASE"
  ).bind(input.email).first<AuthUser & { password_hash: string }>();
  const valid = row ? await verifyPassword(input.password, row.password_hash) : false;
  if (!row || !valid) return failure(c, 401, "INVALID_CREDENTIALS", "Email or password is incorrect.");
  const user: AuthUser = { id: row.id, name: row.name, email: row.email, username: row.username, role: row.role };
  await issueSession(c, user);
  return success(c, { user });
});

authRoutes.post("/logout", (c) => {
  clearSessionCookie(c);
  return success(c, { loggedOut: true });
});

authRoutes.get("/me", requireAuth, (c) => success(c, { user: c.get("user") }));
