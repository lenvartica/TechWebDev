import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { z } from "zod";
import type { AppEnv } from "../types";
import { failure, success } from "../utils/response";

const bookParams = z.object({ id: z.string().min(1).max(100).regex(/^[a-zA-Z0-9_-]+$/) });
const booksQuery = z.object({ category: z.string().trim().min(1).max(60).optional() });
type BookRow = {
  id: string;
  title: string;
  author: string;
  category: string;
  description: string;
  r2_key: string | null;
  external_url: string | null;
  pages: number | null;
};

export const libraryRoutes = new Hono<AppEnv>();

libraryRoutes.get("/books", zValidator("query", booksQuery), async (c) => {
  const { category } = c.req.valid("query");
  const result = category
    ? await c.env.DB.prepare(
        "SELECT id, title, author, category, description, pages FROM books WHERE category = ? ORDER BY title"
      ).bind(category).all()
    : await c.env.DB.prepare(
        "SELECT id, title, author, category, description, pages FROM books ORDER BY title"
      ).all();
  return success(c, { books: result.results });
});

libraryRoutes.get("/books/:id/download", zValidator("param", bookParams), async (c) => {
  const { id } = c.req.valid("param");
  const book = await c.env.DB.prepare("SELECT * FROM books WHERE id = ?").bind(id).first<BookRow>();
  if (!book) return failure(c, 404, "BOOK_NOT_FOUND", "Book not found.");
  if (book.external_url) {
    const external = new URL(book.external_url);
    if (external.protocol !== "https:") return failure(c, 500, "INVALID_BOOK_LINK", "This book link is not available.");
    return c.redirect(external.toString(), 302);
  }
  if (!book.r2_key) return failure(c, 404, "BOOK_FILE_NOT_FOUND", "The book file is not available.");
  const object = await c.env.BOOKS_BUCKET.get(book.r2_key);
  if (!object) return failure(c, 404, "BOOK_FILE_NOT_FOUND", "The book file is not available.");
  const safeName = book.title.replace(/[^a-zA-Z0-9 _-]/g, "").trim() || "book";
  return new Response(object.body, {
    headers: {
      "Content-Type": object.httpMetadata?.contentType ?? "application/pdf",
      "Content-Disposition": `attachment; filename="${safeName}.pdf"`,
      "Cache-Control": "private, max-age=300",
      ETag: object.httpEtag
    }
  });
});
