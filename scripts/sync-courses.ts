import { execFileSync } from "node:child_process";
import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";
import { marked } from "marked";
import { z } from "zod";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(scriptDir, "..");
const tracksDir = path.join(rootDir, "content", "tracks");
const outputFile = path.join(rootDir, "sync.sql");

const trackSchema = z.object({
  id: z.string().min(1),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(1),
  subtitle: z.string().default(""),
  description: z.string().default(""),
  category: z.string().min(1),
  is_premium: z.boolean().default(false),
  price_kes: z.number().int().nonnegative().default(0),
  sort_order: z.number().int().default(0)
});

const frontmatterSchema = z.object({
  title: z.string().min(1),
  lesson_type: z.enum(["youtube_embed", "original_video", "reading"]),
  video_id: z.string().nullable().optional(),
  is_free: z.boolean().default(true),
  duration_mins: z.number().int().nonnegative().default(0),
  challenge_prompt: z.string().default(""),
  sort_order: z.number().int().default(0)
});

function sql(value: string | number | null): string {
  if (value === null) return "NULL";
  if (typeof value === "number") return String(value);
  return `'${value.replaceAll("'", "''")}'`;
}

function sqlBoolean(value: boolean): number {
  return value ? 1 : 0;
}

function extractStarterBlocks(markdown: string): { body: string; html: string; css: string; js: string } {
  const starter: { html: string; css: string; js: string } = { html: "", css: "", js: "" };
  const body = markdown.replace(
    /^```(html|css|js|javascript)\s*\r?\n([\s\S]*?)\r?\n```\s*$/gm,
    (_match, language: string, code: string) => {
      const key = language === "javascript" ? "js" : language;
    if (key === "html" || key === "css" || key === "js") starter[key] = code;
      return "";
    }
  );
  return { body, ...starter };
}

async function main(): Promise<void> {
  const folders = (await readdir(tracksDir, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
  const statements = ["PRAGMA foreign_keys = ON;", "BEGIN TRANSACTION;"];
  let lessonsCount = 0;

  for (const folder of folders) {
    const folderPath = path.join(tracksDir, folder);
    const trackRaw: unknown = JSON.parse(await readFile(path.join(folderPath, "track.json"), "utf8"));
    const track = trackSchema.parse(trackRaw);
    statements.push(
      `INSERT INTO tracks (id, slug, title, subtitle, description, category, is_premium, price_kes, sort_order) VALUES (` +
      [track.id, track.slug, track.title, track.subtitle, track.description, track.category,
        sqlBoolean(track.is_premium), track.price_kes, track.sort_order].map(sql).join(", ") +
      `) ON CONFLICT(slug) DO UPDATE SET title = excluded.title, subtitle = excluded.subtitle, ` +
      `description = excluded.description, category = excluded.category, is_premium = excluded.is_premium, ` +
      `price_kes = excluded.price_kes, sort_order = excluded.sort_order;`
    );

    const files = (await readdir(folderPath, { withFileTypes: true }))
      .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
      .map((entry) => entry.name)
      .sort();
    for (const filename of files) {
      const source = await readFile(path.join(folderPath, filename), "utf8");
      const parsed = matter(source);
      const frontmatter = frontmatterSchema.parse(parsed.data);
      const starter = extractStarterBlocks(parsed.content);
      const readingHtml = await marked.parse(starter.body.trim());
      const lessonSlug = `${track.slug}-${path.basename(filename, ".md").replace(/^\d+-/, "")}`
        .toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "");
      const videoId = frontmatter.video_id ?? null;
      const lessonId = `lesson-${lessonSlug}`;
      statements.push(
        `INSERT INTO lessons (id, track_id, slug, title, lesson_type, video_id, reading_html, starter_html, starter_css, starter_js, challenge_prompt, is_free, duration_mins, sort_order) VALUES (` +
        [lessonId, track.id, lessonSlug, frontmatter.title, frontmatter.lesson_type, videoId, readingHtml,
          starter.html, starter.css, starter.js, frontmatter.challenge_prompt,
          sqlBoolean(frontmatter.is_free), frontmatter.duration_mins, frontmatter.sort_order].map(sql).join(", ") +
        `) ON CONFLICT(slug) DO UPDATE SET track_id = excluded.track_id, title = excluded.title, ` +
        `lesson_type = excluded.lesson_type, video_id = excluded.video_id, reading_html = excluded.reading_html, ` +
        `starter_html = excluded.starter_html, starter_css = excluded.starter_css, starter_js = excluded.starter_js, ` +
        `challenge_prompt = excluded.challenge_prompt, is_free = excluded.is_free, ` +
        `duration_mins = excluded.duration_mins, sort_order = excluded.sort_order;`
      );
      lessonsCount++;
    }
  }

  statements.push("COMMIT;", "");
  await writeFile(outputFile, statements.join("\n"), "utf8");
  console.log(`Wrote ${path.relative(rootDir, outputFile)} (${folders.length} tracks, ${lessonsCount} lessons).`);

  if (process.argv.includes("--execute-local")) {
    execFileSync("npx", [
      "wrangler", "d1", "execute", "techwebdev-learning", "--local",
      `--file=${outputFile}`, "--config", path.join(rootDir, "wrangler.toml")
    ], { cwd: rootDir, stdio: "inherit" });
  }
}

main().catch((error: unknown) => {
  console.error("Course sync failed:", error);
  process.exitCode = 1;
});
