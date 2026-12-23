/**
 * Blog cover photos: find on Unsplash, pick by eye, install small.
 *
 * Unsplash refuses scripted requests (its search API and its pages answer a
 * bare HTTP client with 403), so the search step reads the ordinary search
 * results page in a real Brave window over the DevTools protocol, one page
 * every few seconds — what a person browsing does. Downloads then come from
 * Unsplash's image CDN, which serves files to anyone. Only free photos are
 * taken: "Unsplash+" results (served from plus.unsplash.com) are skipped.
 *
 *   0. Open Brave with the DevTools port, on a throwaway profile:
 *        "C:\Program Files\BraveSoftware\Brave-Browser\Application\brave.exe"
 *          --remote-debugging-port=9333 --user-data-dir=%TEMP%\brave-blog-images https://unsplash.com
 *
 *   1. npx tsx scripts/blog-images.ts search [slug ...]
 *        Every post without a photo (or just the slugs given) is searched with
 *        its query from scripts/blog-image-queries.json. Eight numbered free
 *        candidates per post go into contact sheets in .blog-images/, three
 *        posts a sheet, skipping any photo another post already uses.
 *
 *   2. Write .blog-images/picks.json — the candidate number and the alt text:
 *        { "ielts-exam-day": { "pick": 5, "alt": "Rows of empty desks in an exam hall before an IELTS test" } }
 *      Then `npx tsx scripts/blog-images.ts preview` renders the picks large,
 *      to check each alt against the photo it describes.
 *
 *   3. npx tsx scripts/blog-images.ts apply
 *        Downloads each pick, crops it to 16:9 around its most detailed area,
 *        saves a 1200×675 WebP to src/assets/blog/<slug>.webp, records it in
 *        src/lib/blog-images.json and regenerates src/lib/blog-image-files.ts.
 *
 *   npx tsx scripts/blog-images.ts write
 *        Only regenerates blog-image-files.ts from blog-images.json — after
 *        deleting an entry (delete its .webp too).
 *
 * ALT TEXT is written by hand, never copied from Unsplash's machine captions
 * ("person writing on white paper"). Describe what is in the photo, in the
 * terms of the article it illustrates, in one sentence under ~125 characters:
 * Google reads it as the image's main description, and a screen reader reads
 * it aloud. Do not stuff keywords; a stock photo of a notebook is not "IELTS
 * Band 9 writing tips".
 *
 * WHY 1200×675. Google Discover wants images at least 1200px wide, and 16:9 is
 * one of the three ratios its Article docs ask for. It is also the ceiling of
 * what a visitor downloads: next/image never enlarges, and nobody needs more
 * than 1200px for a column 728px wide. Visitors never receive this file; they
 * get an AVIF or WebP resized for their screen (see BLOG_IMAGE_SIZES).
 *
 * A new post needs one line in blog-image-queries.json, then steps 0–3 with its
 * slug. Until then it shows no photo, which is safe.
 *
 * Unsplash photos are free for commercial use with no attribution required
 * (https://unsplash.com/license); the post page credits the photographer anyway.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { POSTS } from "../src/lib/blog";

// Run from the repo root, like every other script here.
const ROOT = process.cwd();
if (!existsSync(path.join(ROOT, "src/lib/blog.ts"))) throw new Error("Run this from the repo root.");
const WORK = path.join(ROOT, ".blog-images");
const ASSETS = path.join(ROOT, "src/assets/blog");
const MANIFEST = path.join(ROOT, "src/lib/blog-images.json");
const FILES_TS = path.join(ROOT, "src/lib/blog-image-files.ts");
const QUERIES = path.join(ROOT, "scripts/blog-image-queries.json");
const CANDIDATES = path.join(WORK, "candidates.json");
const PICKS = path.join(WORK, "picks.json");
const DEVTOOLS = "http://127.0.0.1:9333";

const WIDTH = 1200;
const HEIGHT = 675;
/**
 * The master's quality, not what visitors get. High enough that the AVIF/WebP
 * Next derives from it is not compressing compression artefacts; low enough to
 * keep a typical photo between 30 and 70 KB in the repo.
 */
const WEBP_QUALITY = 80;
const PER_POST = 8;
const POSTS_PER_SHEET = 3;
const THUMB_W = 240;
const THUMB_H = 135;
const GAP = 4;
const HEADER_H = 26;
/** Pause between search pages, so the run browses at a person's pace. */
const PAGE_PAUSE_MS = 3000;

type Candidate = {
  /** Unsplash's 11-character photo id. */
  id: string;
  /** Unsplash's machine caption — a hint for writing the real alt, never used as-is. */
  caption: string;
  photographer: string;
  /** The photo's page on Unsplash. */
  url: string;
  /** CDN base URL without a query string. */
  image: string;
};

type ManifestEntry = {
  source: "Unsplash";
  photoId: string;
  alt: string;
  photographer: string;
  photoUrl: string;
  color: string;
};

type Pick = { pick: number; alt: string };

const readJson = <T>(file: string, fallback: T): T =>
  existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as T) : fallback;
const writeJson = (file: string, data: unknown) => writeFileSync(file, JSON.stringify(data, null, 2) + "\n");
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function fetchBuffer(url: string): Promise<Buffer> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} for ${url}`);
  return Buffer.from(await res.arrayBuffer());
}

/** Runs `fn` over `items` with at most `limit` in flight. */
async function pool<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (next < items.length) {
        const i = next++;
        out[i] = await fn(items[i]);
      }
    }),
  );
  return out;
}

const escapeXml = (s: string) => s.replace(/[<>&"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" })[c]!);

/* ------------------------------------------------------------ the browser */

/** Just enough of the DevTools protocol to load a page and read it. */
async function openBrowserTab() {
  let targets: { type: string; url: string; webSocketDebuggerUrl: string }[];
  try {
    targets = await (await fetch(`${DEVTOOLS}/json/list`)).json();
  } catch {
    throw new Error(`No browser on ${DEVTOOLS}. Open Brave with --remote-debugging-port=9333 first (see the header of this file).`);
  }
  const page = targets.find((t) => t.type === "page" && t.url.includes("unsplash.com")) ?? targets.find((t) => t.type === "page");
  if (!page) throw new Error("The browser has no open tab.");

  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r, j) => {
    ws.addEventListener("open", r, { once: true });
    ws.addEventListener("error", j, { once: true });
  });
  let seq = 0;
  const pending = new Map<number, (m: { result?: { result?: { value?: unknown } } }) => void>();
  const listeners: { method: string; resolve: () => void }[] = [];
  ws.addEventListener("message", (e) => {
    const m = JSON.parse(String(e.data));
    if (m.id && pending.has(m.id)) {
      pending.get(m.id)!(m);
      pending.delete(m.id);
    } else if (m.method) {
      for (const l of listeners.splice(0).filter((l) => l.method === m.method)) l.resolve();
    }
  });
  const send = (method: string, params: object = {}) =>
    new Promise<{ result?: { result?: { value?: unknown } } }>((r) => {
      const id = ++seq;
      pending.set(id, r);
      ws.send(JSON.stringify({ id, method, params }));
    });
  await send("Page.enable");

  return {
    async load(url: string) {
      const loaded = new Promise<void>((resolve) => listeners.push({ method: "Page.loadEventFired", resolve }));
      await send("Page.navigate", { url });
      await Promise.race([loaded, sleep(20000)]);
    },
    async evaluate<T>(expression: string): Promise<T> {
      const res = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
      return res.result?.result?.value as T;
    },
    close: () => ws.close(),
  };
}

/**
 * Reads the free photos off a loaded Unsplash search page. Each result is a
 * <figure> holding the photo link, the photo itself and the photographer's
 * avatar ("Go to NAME's profile"); Unsplash+ photos are the ones served from
 * plus.unsplash.com.
 */
const READ_RESULTS = `(() => [...document.querySelectorAll('figure')].flatMap((f) => {
  const img = [...f.querySelectorAll('img')].find((i) => /^https:\\/\\/images\\.unsplash\\.com\\/photo-/.test(i.src));
  const link = f.querySelector('a[href^="/photos/"]');
  if (!img || !link || f.querySelector('img[src*="plus.unsplash.com"]')) return [];
  const avatar = [...f.querySelectorAll('img')].map((i) => i.alt.match(/^Go to (.+)'s profile$/)).find(Boolean);
  const href = link.getAttribute('href').split('?')[0];
  return [{ href, caption: img.alt || '', photographer: avatar ? avatar[1] : '', image: img.src.split('?')[0] }];
}))()`;

/* ------------------------------------------------------------------ search */

async function search(onlySlugs: string[]) {
  const queries = readJson<Record<string, string>>(QUERIES, {});
  const manifest = readJson<Record<string, ManifestEntry>>(MANIFEST, {});
  const used = new Set(Object.values(manifest).map((m) => m.photoId));

  const slugs = onlySlugs.length ? onlySlugs : POSTS.map((p) => p.slug).filter((s) => !manifest[s]);
  const missing = slugs.filter((s) => !queries[s]);
  if (missing.length) throw new Error(`No query in blog-image-queries.json for: ${missing.join(", ")}`);

  mkdirSync(WORK, { recursive: true });
  const candidates = readJson<Record<string, Candidate[]>>(CANDIDATES, {});
  const tab = await openBrowserTab();
  try {
    for (const slug of slugs) {
      const q = queries[slug].trim().toLowerCase().replace(/\s+/g, "-");
      await tab.load(`https://unsplash.com/s/photos/${encodeURIComponent(q)}?orientation=landscape`);
      await sleep(PAGE_PAUSE_MS);
      const found = (await tab.evaluate<{ href: string; caption: string; photographer: string; image: string }[]>(READ_RESULTS)) ?? [];
      const seen = new Set<string>();
      candidates[slug] = found
        .map((r) => ({ ...r, id: r.href.split("/").pop()!.slice(-11) }))
        .filter((r) => !used.has(r.id) && !seen.has(r.id) && seen.add(r.id))
        .slice(0, PER_POST)
        .map((r) => ({ id: r.id, caption: r.caption, photographer: r.photographer, url: `https://unsplash.com${r.href}`, image: r.image }));
      console.log(`${slug}: ${candidates[slug].length} free candidates for "${queries[slug]}"`);
      writeJson(CANDIDATES, candidates); // after each page, so an interrupted run keeps its work
    }
  } finally {
    tab.close();
  }
  await contactSheets(slugs, candidates);
}

async function contactSheets(slugs: string[], candidates: Record<string, Candidate[]>) {
  const cols = 4;
  const sheetW = cols * THUMB_W + (cols + 1) * GAP;
  const blockH = HEADER_H + 2 * THUMB_H + 3 * GAP;
  for (let s = 0; s < slugs.length; s += POSTS_PER_SHEET) {
    const group = slugs.slice(s, s + POSTS_PER_SHEET);
    const layers: sharp.OverlayOptions[] = [];
    await Promise.all(
      group.map(async (slug, g) => {
        const top = g * blockH;
        layers.push({ input: label(slug, sheetW, HEADER_H, 15), top, left: 0 });
        const thumbs = await pool(candidates[slug] ?? [], 8, (c) =>
          fetchBuffer(`${c.image}?w=${THUMB_W}&h=${THUMB_H}&fit=crop&q=60&fm=jpg`)
            .then((b) => sharp(b).resize(THUMB_W, THUMB_H, { fit: "cover" }).toBuffer())
            .catch(() => null),
        );
        thumbs.forEach((buf, i) => {
          const left = GAP + (i % cols) * (THUMB_W + GAP);
          const y = top + HEADER_H + GAP + Math.floor(i / cols) * (THUMB_H + GAP);
          if (buf) layers.push({ input: buf, top: y, left });
          layers.push({ input: numberTag(i + 1), top: y, left });
        });
      }),
    );
    const out = path.join(WORK, `sheet-${String(s / POSTS_PER_SHEET + 1).padStart(2, "0")}.png`);
    await sharp({ create: { width: sheetW, height: group.length * blockH, channels: 3, background: "#1f2937" } })
      .composite(layers)
      .png()
      .toFile(out);
    console.log(`sheet: ${path.relative(ROOT, out)}  (${group.join(", ")})`);
  }
}

const label = (text: string, w: number, h: number, size: number) =>
  Buffer.from(
    `<svg width="${w}" height="${h}"><text x="${GAP}" y="${Math.round(h * 0.7)}" font-family="Arial, sans-serif" font-size="${size}" font-weight="bold" fill="#fff">${escapeXml(text)}</text></svg>`,
  );
const numberTag = (n: number) =>
  Buffer.from(
    `<svg width="30" height="24"><rect width="30" height="24" fill="#000" opacity="0.75"/><text x="15" y="18" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#ff0">${n}</text></svg>`,
  );

/* ----------------------------------------------------------------- preview */

/** The picks, large and labelled with their slug, to check alt text against. */
async function preview() {
  const { jobs } = resolvePicks();
  const W = 400, H = 225, cols = 3, rows = 3, cap = 22;
  for (let s = 0; s < jobs.length; s += cols * rows) {
    const group = jobs.slice(s, s + cols * rows);
    const layers: sharp.OverlayOptions[] = [];
    await Promise.all(
      group.map(async ({ slug, c }, i) => {
        const left = GAP + (i % cols) * (W + GAP);
        const top = GAP + Math.floor(i / cols) * (H + cap + GAP);
        const buf = await fetchBuffer(`${c.image}?w=${W * 2}&q=70&fm=jpg`)
          .then((b) => sharp(b).resize(W, H, { fit: "cover", position: sharp.strategy.attention }).toBuffer())
          .catch(() => null);
        layers.push({ input: label(slug, W, cap, 13), top, left });
        if (buf) layers.push({ input: buf, top: top + cap, left });
      }),
    );
    const n = Math.ceil(group.length / cols);
    const out = path.join(WORK, `preview-${String(s / (cols * rows) + 1).padStart(2, "0")}.png`);
    await sharp({ create: { width: cols * W + (cols + 1) * GAP, height: n * (H + cap + GAP) + GAP, channels: 3, background: "#1f2937" } })
      .composite(layers)
      .png()
      .toFile(out);
    console.log(`preview: ${path.relative(ROOT, out)}`);
  }
}

/* ------------------------------------------------------------------- apply */

function resolvePicks() {
  const candidates = readJson<Record<string, Candidate[]>>(CANDIDATES, {});
  const picks = readJson<Record<string, Pick>>(PICKS, {});
  const manifest = readJson<Record<string, ManifestEntry>>(MANIFEST, {});
  const known = new Set(POSTS.map((p) => p.slug));

  const jobs = Object.entries(picks).map(([slug, p]) => {
    if (!known.has(slug)) throw new Error(`picks.json: no post "${slug}"`);
    const c = candidates[slug]?.[p.pick - 1];
    if (!c) throw new Error(`picks.json: "${slug}" has no candidate ${p.pick} — run search for it first`);
    if (!p.alt?.trim()) throw new Error(`picks.json: "${slug}" needs an alt`);
    if (p.alt.length > 140) console.warn(`warning: "${slug}" alt is ${p.alt.length} characters; aim for under ~125`);
    return { slug, c, alt: p.alt.trim() };
  });

  // No photo on two posts: Google treats the second as a duplicate image.
  const owner = new Map<string, string>();
  for (const [slug, m] of Object.entries(manifest)) owner.set(m.photoId, slug);
  for (const { slug } of jobs) if (manifest[slug]) owner.delete(manifest[slug].photoId); // being replaced
  for (const { slug, c } of jobs) {
    const other = owner.get(c.id);
    if (other && other !== slug) throw new Error(`Photo ${c.id} picked for "${slug}" is already used by "${other}"`);
    owner.set(c.id, slug);
  }
  return { jobs, manifest };
}

async function apply() {
  const { jobs, manifest } = resolvePicks();
  mkdirSync(ASSETS, { recursive: true });
  let total = 0;
  await pool(jobs, 6, async ({ slug, c, alt }) => {
    // 1920 wide from the CDN, then down to 1200 here: the downscale smooths
    // the CDN's own compression instead of baking it into the master.
    const src = await fetchBuffer(`${c.image}?w=1920&q=85&fm=jpg`);
    const out = await sharp(src)
      .rotate()
      .resize(WIDTH, HEIGHT, { fit: "cover", position: sharp.strategy.attention })
      .webp({ quality: WEBP_QUALITY, effort: 6, smartSubsample: true })
      .toBuffer();
    const { data } = await sharp(out).resize(1, 1).raw().toBuffer({ resolveWithObject: true });
    const color = `#${[...data.subarray(0, 3)].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
    writeFileSync(path.join(ASSETS, `${slug}.webp`), out);
    manifest[slug] = { source: "Unsplash", photoId: c.id, alt, photographer: c.photographer, photoUrl: c.url, color };
    total += out.length;
    console.log(`${slug}  ${(out.length / 1024).toFixed(0)} KB`);
  });

  const sorted = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)));
  writeJson(MANIFEST, sorted);
  writeFilesTs(sorted);
  console.log(`\n${jobs.length} photos, ${(total / 1024).toFixed(0)} KB in all, ${(total / 1024 / Math.max(jobs.length, 1)).toFixed(0)} KB average.`);
}

/* ------------------------------------------------------------------- write */

function writeFilesTs(manifest: Record<string, ManifestEntry>) {
  const slugs = Object.keys(manifest).filter((slug) => {
    const ok = existsSync(path.join(ASSETS, `${slug}.webp`));
    if (!ok) console.warn(`warning: ${slug} is in blog-images.json but src/assets/blog/${slug}.webp is missing — skipped`);
    return ok;
  });
  const id = (slug: string) => `img_${slug.replace(/[^a-z0-9]+/gi, "_")}`;
  const lines = [
    "// GENERATED by scripts/blog-images.ts — do not edit. See src/lib/blog-images.ts.",
    'import type { StaticImageData } from "next/image";',
    ...slugs.map((slug) => `import ${id(slug)} from "@/assets/blog/${slug}.webp";`),
    "",
    "export const BLOG_IMAGE_FILES: Record<string, StaticImageData> = {",
    ...slugs.map((slug) => `  "${slug}": ${id(slug)},`),
    "};",
    "",
  ];
  writeFileSync(FILES_TS, lines.join("\n"));
  console.log(`wrote ${path.relative(ROOT, FILES_TS)} (${slugs.length} photos)`);
}

/* -------------------------------------------------------------------- main */

const [cmd, ...args] = process.argv.slice(2);
const commands: Record<string, () => Promise<void>> = {
  search: () => search(args),
  preview,
  apply,
  write: async () => writeFilesTs(readJson(MANIFEST, {})),
};
if (!commands[cmd]) {
  console.error("usage: npx tsx scripts/blog-images.ts search [slug ...] | preview | apply | write");
  process.exit(1);
}
commands[cmd]().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
