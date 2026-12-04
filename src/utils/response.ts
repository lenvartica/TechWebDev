import type { AppContext } from "../types";

export function success<T>(c: AppContext, data: T, status: 200 | 201 = 200) {
  return c.json({ success: true as const, data }, status);
}

export function failure(
  c: AppContext,
  status: 400 | 401 | 403 | 404 | 409 | 413 | 422 | 429 | 500 | 502 | 503,
  code: string,
  message: string
) {
  return c.json({ success: false as const, error: { code, message } }, status);
}
