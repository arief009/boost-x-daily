// Boost make.fun's newest posts on X — entry program.
//
// Reads POSTS.json (the entry's posts on X), checks the addresses, and
// writes a deterministic summary to the output directory. Standard library
// only, no network, no secrets: everything it needs ships in this repo.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const dir = dirname(fileURLToPath(import.meta.url));
const data = JSON.parse(readFileSync(join(dir, "POSTS.json"), "utf8")) as {
  posts?: unknown;
};

if (!Array.isArray(data.posts)) {
  throw new Error('POSTS.json must hold {"posts": [...]}');
}
const posts = data.posts as string[];
if (posts.length < 1 || posts.length > 4) {
  throw new Error("expected 1 to 4 posts, got " + posts.length);
}

const pattern = /^https:\/\/(x\.com|twitter\.com)\/([A-Za-z0-9_]+)\/status\/(\d+)$/;
const parsed = posts.map((u) => {
  const m = pattern.exec(u);
  if (!m) throw new Error("bad post address: " + u);
  return { handle: m[2], id: m[3], url: u };
});

const handles = new Set(parsed.map((p) => p.handle.toLowerCase()));
if (handles.size !== 1) {
  throw new Error("all posts must come from one X account");
}
const ids = new Set(parsed.map((p) => p.id));
if (ids.size !== posts.length) {
  throw new Error("each post must quote or reply to a different pool post");
}

const summary = {
  competition: "boost-x-daily-20261201-0600",
  account: parsed[0].handle,
  count: posts.length,
  posts: parsed.map((p) => p.url),
};

const outDir = process.env.MAKEFUN_OUTPUT_DIR || join(dir, "output");
mkdirSync(outDir, { recursive: true });
writeFileSync(
  join(outDir, "summary.json"),
  JSON.stringify(summary, null, 2) + "\n",
  "utf8",
);
console.log(JSON.stringify(summary, null, 2));
