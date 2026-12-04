import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { z } from "zod";
import type { AppEnv } from "../types";
import { requireAuth } from "../middleware/auth";
import { constantTimeEqual, hmacSha512Hex } from "../utils/crypto";
import { failure, success } from "../utils/response";

const checkoutSchema = z.object({
  trackId: z.string().min(1).max(100).optional(),
  planType: z.enum(["one_time", "subscription"]),
  phoneNumber: z.string().trim().min(9).max(16).optional()
}).superRefine((value, context) => {
  if (value.planType === "one_time" && !value.trackId) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ["trackId"], message: "trackId is required for a one-time purchase." });
  }
  if (value.planType === "subscription" && value.trackId) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ["trackId"], message: "Subscriptions do not use a trackId." });
  }
});

const mockConfirmSchema = z.object({ reference: z.string().min(1).max(100) });
const mpesaCallbackQuerySchema = z.object({ token: z.string().min(32).max(256) });
type PaymentAttempt = {
  reference: string;
  user_id: string;
  track_id: string | null;
  plan_type: "one_time" | "subscription";
  provider: "paystack" | "mpesa" | "mock";
  amount_kes: number;
  status: "pending" | "paid" | "failed";
};
const paystackEventSchema = z.object({
  event: z.string(),
  data: z.object({
    reference: z.string().optional(),
    status: z.string().optional(),
    amount: z.number().int().safe().optional(),
    currency: z.string().optional()
  }).passthrough().optional()
}).passthrough();
const mpesaCallbackSchema = z.object({
  Body: z.object({
    stkCallback: z.object({
      CheckoutRequestID: z.string().min(1),
      ResultCode: z.number().int(),
      ResultDesc: z.string().optional(),
      CallbackMetadata: z.object({
        Item: z.array(z.object({
          Name: z.string(),
          Value: z.union([z.string(), z.number()])
        }).passthrough())
      }).optional()
    }).passthrough()
  })
}).passthrough();

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function mpesaConfigured(env: AppEnv["Bindings"]): boolean {
  return Boolean(env.MPESA_CONSUMER_KEY && env.MPESA_CONSUMER_SECRET &&
    env.MPESA_SHORTCODE && env.MPESA_PASSKEY && env.MPESA_CALLBACK_TOKEN);
}

function mpesaBaseUrl(env: AppEnv["Bindings"]): string {
  return env.MPESA_ENVIRONMENT === "production"
    ? "https://api.safaricom.co.ke"
    : "https://sandbox.safaricom.co.ke";
}

function normalizeKenyanPhone(value: string): string | null {
  const match = value.replace(/[\s()-]/g, "").match(/^(?:\+?254|0)([17]\d{8})$/);
  return match ? `254${match[1]}` : null;
}

function mpesaTimestamp(date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Nairobi",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23"
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.year}${values.month}${values.day}${values.hour}${values.minute}${values.second}`;
}

async function getMpesaAccessToken(env: AppEnv["Bindings"]): Promise<string> {
  const credentials = btoa(`${env.MPESA_CONSUMER_KEY}:${env.MPESA_CONSUMER_SECRET}`);
  const response = await fetch(`${mpesaBaseUrl(env)}/oauth/v1/generate?grant_type=client_credentials`, {
    headers: { Authorization: `Basic ${credentials}` },
    signal: AbortSignal.timeout(10_000)
  });
  const payload: unknown = await response.json().catch(() => null);
  if (!response.ok || !isRecord(payload) || typeof payload.access_token !== "string") {
    throw new Error(`Safaricom OAuth failed with HTTP ${response.status}`);
  }
  return payload.access_token;
}

export const paymentRoutes = new Hono<AppEnv>();

paymentRoutes.post("/checkout/init", requireAuth, zValidator("json", checkoutSchema), async (c) => {
  const input = c.req.valid("json");
  const user = c.get("user");
  const mockMode = c.env.PAYMENTS_MOCK_MODE === "true";
  const configuredProvider = c.env.PAYMENT_PROVIDER ??
    (c.env.PAYSTACK_SECRET_KEY ? "paystack" : mpesaConfigured(c.env) ? "mpesa" : mockMode ? "mock" : undefined);
  const provider = configuredProvider === "paystack" && c.env.PAYSTACK_SECRET_KEY
    ? "paystack"
    : configuredProvider === "mpesa" && mpesaConfigured(c.env)
      ? "mpesa"
      : configuredProvider === "mock" && mockMode
        ? "mock"
        : null;
  if (!provider) return failure(c, 503, "PAYMENTS_NOT_CONFIGURED", "Payments are not configured on this environment.");
  if (provider === "mpesa" && !input.phoneNumber) {
    return failure(c, 400, "PHONE_REQUIRED", "Provide a Kenyan phone number for M-Pesa STK Push.");
  }
  const mpesaPhone = provider === "mpesa" ? normalizeKenyanPhone(input.phoneNumber ?? "") : null;
  if (provider === "mpesa" && !mpesaPhone) {
    return failure(c, 400, "INVALID_PHONE", "Enter a valid Kenyan mobile number, such as 0712345678.");
  }

  let amountKes: number;
  if (input.planType === "subscription") {
    amountKes = Number(c.env.SUBSCRIPTION_PRICE_KES ?? "500");
    if (!Number.isSafeInteger(amountKes) || amountKes <= 0) {
      return failure(c, 503, "INVALID_PAYMENT_CONFIGURATION", "The subscription price is not configured correctly.");
    }
  } else {
    const track = await c.env.DB.prepare("SELECT id, is_premium, price_kes FROM tracks WHERE id = ?")
      .bind(input.trackId).first<{ id: string; is_premium: number; price_kes: number }>();
    if (!track) return failure(c, 404, "TRACK_NOT_FOUND", "Track not found.");
    if (!track.is_premium || track.price_kes <= 0) {
      return failure(c, 400, "TRACK_NOT_FOR_SALE", "This track does not require a paid unlock.");
    }
    amountKes = track.price_kes;
  }

  const reference = `learn_${crypto.randomUUID().replaceAll("-", "")}`;
  await c.env.DB.prepare(
    `INSERT INTO payment_attempts (reference, user_id, track_id, plan_type, provider, amount_kes)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).bind(reference, user.id, input.trackId ?? null, input.planType, provider, amountKes).run();

  if (provider === "mock") {
    return success(c, {
      provider,
      reference,
      amount_kes: amountKes,
      currency: "KES",
      authorization_url: null,
      mock_confirmation_endpoint: "/api/v2/payments/mock/confirm"
    }, 201);
  }

  if (provider === "mpesa") {
    const timestamp = mpesaTimestamp();
    const shortcode = c.env.MPESA_SHORTCODE;
    const callbackToken = c.env.MPESA_CALLBACK_TOKEN;
    if (!shortcode || !c.env.MPESA_PASSKEY || !callbackToken) {
      return failure(c, 503, "PAYMENTS_NOT_CONFIGURED", "M-Pesa checkout is not configured on this environment.");
    }

    let response: Response;
    try {
      const accessToken = await getMpesaAccessToken(c.env);
      response = await fetch(`${mpesaBaseUrl(c.env)}/mpesa/stkpush/v1/processrequest`, {
        method: "POST",
        headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          BusinessShortCode: shortcode,
          Password: btoa(`${shortcode}${c.env.MPESA_PASSKEY}${timestamp}`),
          Timestamp: timestamp,
          TransactionType: "CustomerPayBillOnline",
          Amount: amountKes,
          PartyA: mpesaPhone,
          PartyB: shortcode,
          PhoneNumber: mpesaPhone,
          CallBackURL: `${(c.env.PUBLIC_SITE_URL ?? new URL(c.req.url).origin).replace(/\/$/, "")}/api/v2/payments/webhooks/mpesa?token=${encodeURIComponent(callbackToken)}`,
          AccountReference: reference.slice(0, 12),
          TransactionDesc: "TechWebDev course access"
        }),
        signal: AbortSignal.timeout(10_000)
      });
    } catch (error) {
      console.error("M-Pesa STK Push request failed", {
        reference,
        error: error instanceof Error ? error.message : "Unknown network error"
      });
      return failure(c, 502, "PAYMENT_INITIALIZATION_FAILED", "Safaricom could not start the payment request. Please try again.");
    }
    const payload: unknown = await response.json().catch(() => null);
    if (!response.ok || !isRecord(payload) || payload.ResponseCode !== "0" ||
        typeof payload.CheckoutRequestID !== "string") {
      console.error("M-Pesa STK Push initialization failed", { status: response.status, reference });
      return failure(c, 502, "PAYMENT_INITIALIZATION_FAILED", "Safaricom could not start the payment request. Please try again.");
    }
    await c.env.DB.prepare(
      "UPDATE payment_attempts SET provider_checkout_id = ? WHERE reference = ? AND status = 'pending'"
    ).bind(payload.CheckoutRequestID, reference).run();
    return success(c, {
      provider,
      reference,
      amount_kes: amountKes,
      currency: "KES",
      authorization_url: null,
      checkout_request_id: payload.CheckoutRequestID,
      customer_message: typeof payload.CustomerMessage === "string" ? payload.CustomerMessage : "Check your phone to complete payment."
    }, 201);
  }

  let paystackResponse: Response;
  try {
    paystackResponse = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${c.env.PAYSTACK_SECRET_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        email: user.email,
        amount: amountKes * 100,
        currency: "KES",
        reference,
        callback_url: `${(c.env.PUBLIC_SITE_URL ?? new URL(c.req.url).origin).replace(/\/$/, "")}/pro/`,
        metadata: { user_id: user.id, track_id: input.trackId ?? null, plan_type: input.planType }
      }),
      signal: AbortSignal.timeout(10_000)
    });
  } catch (error) {
    console.error("Paystack initialization request failed", {
      reference,
      error: error instanceof Error ? error.message : "Unknown network error"
    });
    return failure(c, 502, "PAYMENT_INITIALIZATION_FAILED", "The payment provider could not start checkout. Please try again.");
  }
  const payload: unknown = await paystackResponse.json().catch(() => null);
  if (!paystackResponse.ok || !isRecord(payload) || payload.status !== true || !isRecord(payload.data) ||
      typeof payload.data.authorization_url !== "string") {
    console.error("Paystack initialization failed", { status: paystackResponse.status, reference });
    return failure(c, 502, "PAYMENT_INITIALIZATION_FAILED", "The payment provider could not start checkout. Please try again.");
  }

  return success(c, {
    provider,
    reference,
    amount_kes: amountKes,
    currency: "KES",
    authorization_url: payload.data.authorization_url
  }, 201);
});

paymentRoutes.post("/mock/confirm", requireAuth, zValidator("json", mockConfirmSchema), async (c) => {
  if (c.env.PAYMENTS_MOCK_MODE !== "true") {
    return failure(c, 404, "NOT_FOUND", "Not found.");
  }
  const { reference } = c.req.valid("json");
  const user = c.get("user");
  const attempt = await c.env.DB.prepare(
    "SELECT * FROM payment_attempts WHERE reference = ? AND user_id = ? AND provider = 'mock'"
  ).bind(reference, user.id).first<PaymentAttempt>();
  if (!attempt) return failure(c, 404, "PAYMENT_NOT_FOUND", "Payment attempt not found.");
  if (attempt.status === "failed") return failure(c, 409, "PAYMENT_FAILED", "This payment attempt cannot be confirmed.");

  if (attempt.status === "pending") {
    await c.env.DB.batch([
      c.env.DB.prepare(
        `INSERT OR IGNORE INTO enrollments (id, user_id, track_id, plan_type, status, payment_ref, expires_at)
         SELECT lower(hex(randomblob(16))), user_id, track_id, plan_type, 'active', reference,
                CASE WHEN plan_type = 'subscription' THEN datetime('now', '+30 days') ELSE NULL END
         FROM payment_attempts WHERE reference = ? AND status = 'pending'`
      ).bind(reference),
      c.env.DB.prepare("UPDATE payment_attempts SET status = 'paid' WHERE reference = ? AND status = 'pending'")
        .bind(reference)
    ]);
  }
  return success(c, { reference, status: "paid", enrollment_status: "active" });
});

paymentRoutes.post("/webhooks/paystack", async (c) => {
  const secret = c.env.PAYSTACK_SECRET_KEY;
  const signature = c.req.header("x-paystack-signature") ?? "";
  if (!secret || !/^[a-f0-9]{128}$/i.test(signature)) {
    return failure(c, 401, "INVALID_WEBHOOK_SIGNATURE", "Webhook signature is missing or invalid.");
  }

  const rawBody = await c.req.text();
  const expected = await hmacSha512Hex(secret, rawBody);
  if (!constantTimeEqual(expected, signature.toLowerCase())) {
    return failure(c, 401, "INVALID_WEBHOOK_SIGNATURE", "Webhook signature is invalid.");
  }

  let eventPayload: unknown;
  try {
    eventPayload = JSON.parse(rawBody) as unknown;
  } catch {
    return failure(c, 400, "INVALID_WEBHOOK_PAYLOAD", "Webhook body must be valid JSON.");
  }
  const parsedEvent = paystackEventSchema.safeParse(eventPayload);
  if (!parsedEvent.success) {
    return failure(c, 400, "INVALID_WEBHOOK_PAYLOAD", "Webhook body does not match the expected event shape.");
  }
  const event = parsedEvent.data;
  if (event.event !== "charge.success") return success(c, { received: true, processed: false });

  const data = event.data;
  if (
    !data || !data.reference || data.status !== "success" ||
    data.amount === undefined || data.currency !== "KES"
  ) return failure(c, 400, "INVALID_PAYMENT_EVENT", "The successful payment event is incomplete.");

  const attempt = await c.env.DB.prepare(
    "SELECT * FROM payment_attempts WHERE reference = ? AND provider = 'paystack'"
  ).bind(data.reference).first<PaymentAttempt>();
  if (!attempt) return failure(c, 404, "PAYMENT_NOT_FOUND", "Payment attempt not found.");
  if (data.amount !== attempt.amount_kes * 100) {
    return failure(c, 400, "PAYMENT_AMOUNT_MISMATCH", "The paid amount does not match the checkout.");
  }

  if (attempt.status === "pending") {
    await c.env.DB.batch([
      c.env.DB.prepare(
        `INSERT OR IGNORE INTO enrollments (id, user_id, track_id, plan_type, status, payment_ref, expires_at)
         SELECT lower(hex(randomblob(16))), user_id, track_id, plan_type, 'active', reference,
                CASE WHEN plan_type = 'subscription' THEN datetime('now', '+30 days') ELSE NULL END
         FROM payment_attempts WHERE reference = ? AND status = 'pending'`
      ).bind(attempt.reference),
      c.env.DB.prepare("UPDATE payment_attempts SET status = 'paid' WHERE reference = ? AND status = 'pending'")
        .bind(attempt.reference)
    ]);
  }
  return success(c, { received: true, processed: true, reference: attempt.reference });
});

paymentRoutes.post("/webhooks/mpesa", zValidator("query", mpesaCallbackQuerySchema), async (c) => {
  const configuredToken = c.env.MPESA_CALLBACK_TOKEN;
  if (!configuredToken || !constantTimeEqual(c.req.valid("query").token, configuredToken)) {
    return failure(c, 401, "INVALID_WEBHOOK_TOKEN", "M-Pesa callback authentication failed.");
  }
  const payload: unknown = await c.req.json().catch(() => null);
  const parsed = mpesaCallbackSchema.safeParse(payload);
  if (!parsed.success) return failure(c, 400, "INVALID_WEBHOOK_PAYLOAD", "M-Pesa callback body is invalid.");

  const callback = parsed.data.Body.stkCallback;
  const attempt = await c.env.DB.prepare(
    "SELECT * FROM payment_attempts WHERE provider_checkout_id = ? AND provider = 'mpesa'"
  ).bind(callback.CheckoutRequestID).first<PaymentAttempt>();
  if (!attempt) return failure(c, 404, "PAYMENT_NOT_FOUND", "M-Pesa payment attempt not found.");
  if (attempt.status !== "pending") return success(c, { received: true, processed: false });

  if (callback.ResultCode !== 0) {
    await c.env.DB.prepare(
      "UPDATE payment_attempts SET status = 'failed' WHERE reference = ? AND status = 'pending'"
    ).bind(attempt.reference).run();
    return success(c, { received: true, processed: true, status: "failed" });
  }

  const metadata = callback.CallbackMetadata?.Item ?? [];
  const paidAmount = metadata.find((item) => item.Name === "Amount")?.Value;
  const receipt = metadata.find((item) => item.Name === "MpesaReceiptNumber")?.Value;
  if (Number(paidAmount) !== attempt.amount_kes || typeof receipt !== "string" || receipt.length < 6) {
    return failure(c, 400, "INVALID_PAYMENT_EVENT", "The M-Pesa receipt amount or receipt number is invalid.");
  }
  await c.env.DB.batch([
    c.env.DB.prepare(
      `INSERT OR IGNORE INTO enrollments (id, user_id, track_id, plan_type, status, payment_ref, expires_at)
       SELECT lower(hex(randomblob(16))), user_id, track_id, plan_type, 'active', reference,
              CASE WHEN plan_type = 'subscription' THEN datetime('now', '+30 days') ELSE NULL END
       FROM payment_attempts WHERE reference = ? AND status = 'pending' AND provider_checkout_id = ?`
    ).bind(attempt.reference, callback.CheckoutRequestID),
    c.env.DB.prepare("UPDATE payment_attempts SET status = 'paid' WHERE reference = ? AND status = 'pending'")
      .bind(attempt.reference)
  ]);
  return success(c, { received: true, processed: true, reference: attempt.reference, receipt });
});
