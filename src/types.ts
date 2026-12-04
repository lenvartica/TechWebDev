import type { Context, MiddlewareHandler } from "hono";

export interface Env {
  DB: D1Database;
  BOOKS_BUCKET: R2Bucket;
  ASSETS?: Fetcher;
  JWT_SECRET: string;
  PAYSTACK_SECRET_KEY?: string;
  PAYMENT_PROVIDER?: "paystack" | "mpesa";
  PAYMENTS_MOCK_MODE?: string;
  LEARNING_API_ORIGIN?: string;
  SUBSCRIPTION_PRICE_KES?: string;
  PUBLIC_SITE_URL?: string;
  MPESA_CONSUMER_KEY?: string;
  MPESA_CONSUMER_SECRET?: string;
  MPESA_SHORTCODE?: string;
  MPESA_PASSKEY?: string;
  MPESA_CALLBACK_TOKEN?: string;
  MPESA_ENVIRONMENT?: "sandbox" | "production";
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  username: string;
  role: "student" | "admin";
}

export type AppEnv = {
  Bindings: Env;
  Variables: {
    user: AuthUser;
    lesson: LessonAccessRecord;
    lessonUnlocked: boolean;
  };
};

export interface LessonAccessRecord {
  id: string;
  track_id: string;
  slug: string;
  title: string;
  lesson_type: "youtube_embed" | "original_video" | "reading";
  video_id: string | null;
  reading_html: string;
  starter_html: string;
  starter_css: string;
  starter_js: string;
  challenge_prompt: string;
  is_free: number;
  duration_mins: number;
  sort_order: number;
  track_title: string;
  track_slug: string;
  track_price_kes: number;
}

export type AppContext = Context<AppEnv>;
export type AppMiddleware = MiddlewareHandler<AppEnv>;

export interface ProgressPayload {
  saved_html: string;
  saved_css: string;
  saved_js: string;
  completed: boolean;
  updated_at: string;
}
