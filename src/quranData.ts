/**
 * Edge Quran & Curriculum data loader using Cloudflare Workers Static Assets (`env.ASSETS`).
 * Loads tiny per-surah JSON chunks (< 500 KB max, avg 50 KB) on demand for < 1 ms CPU cost.
 */

export interface SurahMeta {
  surah_id: number;
  inis_sirasi: number;
  sure_name: string;
  name_arabic: string;
  name_latin: string;
  name_english: string;
  ayah_count: number;
  location: string;
  sajda: number | string | null;
  alternative_names: string | null;
  bismillah_pre: number;
  page_start: number;
  page_end: number;
}

// Compact tuple formats written by scripts/export-quran-static-data.py
export type CompactWord = [word_id: number, arabic: string, turkish: string, latin: string];
export type CompactAyah = [ayah_id: number, arabic: string, translation: string, words: CompactWord[]];

export interface CompactSurahChunk {
  surah_id: number;
  ayahs: CompactAyah[];
}

export interface BackupWord {
  surah_id: number;
  ayah_id: number;
  word_id: number;
  arabic: string;
  meaning: string;
  latin: string;
}

export interface LearnSummaryFile {
  total_lessons: number;
  parts: Array<Record<string, unknown>>;
  curriculum: Array<Record<string, unknown>>;
}

const WAQF_REGEX = /[\u06D6-\u06ED\u0610-\u0615\u065E\u065F\u08D4-\u08E2\s.,;:!?]+/g;

export function cleanQuranWord(word: string): string {
  if (!word) return "";
  const cleaned = word.replace(WAQF_REGEX, "").trim();
  return cleaned.length >= 2 ? cleaned : word.trim();
}

export function fixLigature(ar: string): string {
  if (!ar) return "";
  return ar
    .replace(/\u0644\u064e\u0653\u0627/g, "\u0644\u064e\u0627\u0653")
    .replace(/\u0644\u0653\u0627/g, "\u0644\u0627\u0653");
}

export function getReciterAudioUrl(reciterId: number, surahId: number, ayahId: number): string {
  const s = String(surahId).padStart(3, "0");
  const a = String(ayahId).padStart(3, "0");
  if (reciterId === 12) {
    return `https://mirrors.quranicaudio.com/everyayah/Husary_Muallim_128kbps/${s}${a}.mp3`;
  }
  if (reciterId === 2) {
    return `https://verses.quran.com/AbdulBaset/Murattal/mp3/${s}${a}.mp3`;
  }
  if (reciterId === 9) {
    return `https://verses.quran.com/Minshawi/Murattal/mp3/${s}${a}.mp3`;
  }
  return `https://verses.quran.com/Alafasy/mp3/${s}${a}.mp3`;
}

export function toArabicIndicDigits(num: number): string {
  const digits = "٠١٢٣٤٥٦٧٨٩";
  return String(num).replace(/\d/g, (d) => digits[Number(d)]);
}

const ALLOWED_INITIAL_VOWEL_MARKS = new Set(["\u064E", "\u064F", "\u0650"]);

export function hasInitialFethaEsreDamme(arabicText: string): boolean {
  if (!arabicText) return false;
  const clean = arabicText.trim();
  let i = 0;
  while (i < clean.length && !((clean[i] >= "\u0621" && clean[i] <= "\u064A") || clean[i] === "\u0671")) {
    i++;
  }
  if (i >= clean.length) return false;
  if (clean[i] === "\u0671") return false;
  let j = i + 1;
  while (j < clean.length && !((clean[j] >= "\u0621" && clean[j] <= "\u064A") || clean[j] === "\u0671")) {
    if (ALLOWED_INITIAL_VOWEL_MARKS.has(clean[j])) return true;
    j++;
  }
  return false;
}

export function shuffle<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function pickRandom<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

async function loadAssetJson<T>(env: Env, origin: string, assetPath: string): Promise<T | null> {
  const resp = await env.ASSETS.fetch(new Request(`${origin}${assetPath}`));
  if (!resp.ok) return null;
  return (await resp.json()) as T;
}

export async function loadAllSurahsMeta(env: Env, origin: string): Promise<SurahMeta[]> {
  return (await loadAssetJson<SurahMeta[]>(env, origin, "/data/quran/surahs.json")) ?? [];
}

export async function loadSurahChunk(
  env: Env,
  origin: string,
  surahId: number
): Promise<CompactSurahChunk | null> {
  if (!Number.isInteger(surahId) || surahId < 1 || surahId > 114) return null;
  const pad = String(surahId).padStart(3, "0");
  return loadAssetJson<CompactSurahChunk>(env, origin, `/data/quran/surah_${pad}.json`);
}

export async function loadDistractorWords(env: Env, origin: string): Promise<string[]> {
  return (await loadAssetJson<string[]>(env, origin, "/data/quran/distractor_words.json")) ?? [];
}

export async function loadBackupWords(env: Env, origin: string): Promise<BackupWord[]> {
  return (await loadAssetJson<BackupWord[]>(env, origin, "/data/quran/backup_words.json")) ?? [];
}

export async function loadLearnSummary(env: Env, origin: string): Promise<LearnSummaryFile | null> {
  return loadAssetJson<LearnSummaryFile>(env, origin, "/data/learn/summary.json");
}

export async function loadLearnLesson(
  env: Env,
  origin: string,
  lessonId: number
): Promise<Record<string, unknown> | null> {
  if (!Number.isInteger(lessonId) || lessonId < 1) return null;
  return loadAssetJson<Record<string, unknown>>(env, origin, `/data/learn/lesson_${lessonId}.json`);
}
