/**
 * Assembles the ./public static assets directory for Cloudflare Workers deployment.
 * Zero external dependencies — runs identically on Windows and Cloudflare Linux CI.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const PUBLIC_DIR = path.join(ROOT, "public");

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function copyFile(src, dest) {
  if (!fs.existsSync(src)) return;
  ensureDir(path.dirname(dest));
  fs.copyFileSync(src, dest);
}

function copyDir(src, dest) {
  if (!fs.existsSync(src)) return;
  ensureDir(dest);
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

// Clean previous build output
fs.rmSync(PUBLIC_DIR, { recursive: true, force: true });
ensureDir(PUBLIC_DIR);

// 1. Active HTML pages -> public/pages/*.html + public/index.html
const pagesDir = path.join(ROOT, "pages");
const publicPagesDir = path.join(PUBLIC_DIR, "pages");
ensureDir(publicPagesDir);
for (const entry of fs.readdirSync(pagesDir, { withFileTypes: true })) {
  if (entry.isFile() && entry.name.endsWith(".html")) {
    copyFile(path.join(pagesDir, entry.name), path.join(publicPagesDir, entry.name));
  }
}
copyFile(path.join(pagesDir, "index.html"), path.join(PUBLIC_DIR, "index.html"));
// Legacy archive fallback if present
const legacyHtml = path.join(pagesDir, "archive", "kuran_tv_bilgi_yarismasi.html");
if (fs.existsSync(legacyHtml)) {
  copyFile(legacyHtml, path.join(publicPagesDir, "kuran_tv_bilgi_yarismasi.html"));
}

// 2. Root static assets (font, logo, PWA manifest, service worker, supabase client)
const assetsDir = path.join(ROOT, "assets");
if (fs.existsSync(assetsDir)) {
  for (const entry of fs.readdirSync(assetsDir, { withFileTypes: true })) {
    if (entry.isFile()) {
      copyFile(path.join(assetsDir, entry.name), path.join(PUBLIC_DIR, entry.name));
    }
  }
}
copyFile(path.join(ROOT, "data", "supabase_client.js"), path.join(PUBLIC_DIR, "supabase_client.js"));

// 3. Static Quran & Diyanet Curriculum JSON chunks (fetched internally via env.ASSETS)
copyDir(path.join(ROOT, "data", "quran"), path.join(PUBLIC_DIR, "data", "quran"));
copyDir(path.join(ROOT, "data", "learn"), path.join(PUBLIC_DIR, "data", "learn"));

// 4. All Elifba, Diyanet, and Learn audio files -> public/audio/...
copyDir(path.join(ROOT, "audio"), path.join(PUBLIC_DIR, "audio"));

// Count output files for visibility
let fileCount = 0;
function countFiles(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) countFiles(full);
    else fileCount++;
  }
}
countFiles(PUBLIC_DIR);
console.log(`[build-public] Prepared ./public with ${fileCount} static asset files.`);
