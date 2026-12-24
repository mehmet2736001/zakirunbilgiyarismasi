/**
 * Turso Cloud HTTP Pipeline Client for Cloudflare Workers.
 * Uses `env.TURSO_DATABASE_URL` and `env.TURSO_AUTH_TOKEN` secrets when configured,
 * and degrades gracefully when secrets are absent or Turso is temporarily unavailable.
 */

export type SqlArg = string | number | boolean | null | undefined;

interface PipelineArg {
  type: "null" | "integer" | "float" | "text";
  value?: string | number;
}

interface PipelineCell {
  type: string;
  value?: string | number | null;
}

interface PipelineResponse {
  results?: Array<{
    type: string;
    response?: {
      type?: string;
      message?: string;
      result?: {
        cols?: Array<{ name: string }>;
        rows?: PipelineCell[][];
        affected_row_count?: number;
      };
    };
    error?: { message?: string };
  }>;
}

export interface TursoExecResult<T = Record<string, unknown>> {
  ok: boolean;
  rows: T[];
  affectedRows: number;
  error?: string;
}

function normalizeTursoPipelineUrl(raw?: string): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.includes("your-db-name") || trimmed.includes("<")) return null;
  const httpsUrl = trimmed.startsWith("libsql://")
    ? trimmed.replace(/^libsql:\/\//, "https://")
    : trimmed;
  try {
    const u = new URL(httpsUrl);
    if (u.protocol !== "https:") return null;
    const base = u.origin;
    return `${base}/v2/pipeline`;
  } catch {
    return null;
  }
}

function isValidToken(token?: string): boolean {
  if (!token) return false;
  const t = token.trim();
  return t.length >= 40 && t.startsWith("eyJ") && t.split(".").length === 3;
}

function serializeArg(val: SqlArg): PipelineArg {
  if (val === null || val === undefined) return { type: "null" };
  if (typeof val === "boolean") return { type: "integer", value: val ? "1" : "0" };
  if (typeof val === "number") {
    if (Number.isInteger(val)) return { type: "integer", value: String(val) };
    return { type: "float", value: val };
  }
  return { type: "text", value: String(val) };
}

function parseRows<T>(cols: Array<{ name: string }>, rawRows: PipelineCell[][]): T[] {
  return rawRows.map((row) => {
    const obj: Record<string, unknown> = {};
    for (let i = 0; i < cols.length; i++) {
      const colName = cols[i].name;
      const cell = row[i];
      if (!cell || cell.type === "null" || cell.value === undefined) {
        obj[colName] = null;
      } else if (cell.type === "integer") {
        const n = Number(cell.value);
        obj[colName] = Number.isSafeInteger(n) ? n : cell.value;
      } else if (cell.type === "float") {
        obj[colName] = Number(cell.value);
      } else {
        obj[colName] = cell.value;
      }
    }
    return obj as T;
  });
}

export function isTursoConfigured(env: Env): boolean {
  return Boolean(normalizeTursoPipelineUrl(env.TURSO_DATABASE_URL) && isValidToken(env.TURSO_AUTH_TOKEN));
}

export async function queryTurso<T = Record<string, unknown>>(
  env: Env,
  sql: string,
  args: SqlArg[] = []
): Promise<TursoExecResult<T>> {
  const pipelineUrl = normalizeTursoPipelineUrl(env.TURSO_DATABASE_URL);
  const token = env.TURSO_AUTH_TOKEN?.trim();
  if (!pipelineUrl || !isValidToken(token)) {
    return { ok: false, rows: [], affectedRows: 0, error: "TURSO_NOT_CONFIGURED" };
  }

  try {
    const stmt: { sql: string; args?: PipelineArg[] } = { sql };
    if (args.length > 0) {
      stmt.args = args.map(serializeArg);
    }

    const resp = await fetch(pipelineUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        requests: [{ type: "execute", stmt }, { type: "close" }],
      }),
    });

    if (!resp.ok) {
      const errText = await resp.text().catch(() => "");
      return {
        ok: false,
        rows: [],
        affectedRows: 0,
        error: `HTTP ${resp.status}: ${errText.slice(0, 160)}`,
      };
    }

    const data = (await resp.json()) as PipelineResponse;
    const first = data.results?.[0];
    if (!first || first.type !== "ok") {
      const msg = first?.error?.message || first?.response?.message || "Unknown Turso error";
      return { ok: false, rows: [], affectedRows: 0, error: msg };
    }

    const result = first.response?.result;
    const cols = result?.cols ?? [];
    const rows = parseRows<T>(cols, result?.rows ?? []);
    return {
      ok: true,
      rows,
      affectedRows: result?.affected_row_count ?? 0,
    };
  } catch (err) {
    return {
      ok: false,
      rows: [],
      affectedRows: 0,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

export async function ensureUserTables(env: Env): Promise<boolean> {
  if (!isTursoConfigured(env)) return false;

  const statements = [
    `CREATE TABLE IF NOT EXISTS hafizlik_elo (
      player_name TEXT PRIMARY KEY,
      elo_rating INTEGER DEFAULT 1350,
      hifz_tier TEXT DEFAULT 'Mutavassıt (Orta)',
      streak_count INTEGER DEFAULT 0,
      accuracy_pct REAL DEFAULT 85.0,
      last_updated REAL
    )`,
    `CREATE TABLE IF NOT EXISTS hafizlik_leaderboard (
      player_name TEXT PRIMARY KEY,
      total_points INTEGER DEFAULT 0,
      matches_played INTEGER DEFAULT 0,
      highest_score INTEGER DEFAULT 0,
      last_active REAL
    )`,
    `CREATE TABLE IF NOT EXISTS hafizlik_matches (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      room_name TEXT,
      mode TEXT,
      surah_pool TEXT,
      winner_name TEXT,
      winner_score INTEGER,
      total_rounds INTEGER,
      created_at REAL
    )`,
    `CREATE TABLE IF NOT EXISTS hafizlik_mistakes_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      player_name TEXT NOT NULL,
      game_name TEXT NOT NULL,
      game_id TEXT NOT NULL,
      surah_id INTEGER,
      ayah_id INTEGER,
      sure_name TEXT,
      reference TEXT,
      question_type TEXT,
      target_text TEXT,
      selected_wrong_text TEXT,
      full_ayah_text TEXT,
      created_at REAL
    )`,
    `CREATE TABLE IF NOT EXISTS hafizlik_spaced_repetition (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      player_name TEXT,
      surah_id INTEGER,
      ayah_id INTEGER,
      sure_name TEXT,
      ayah_text TEXT,
      mistake_count INTEGER DEFAULT 0,
      correct_count INTEGER DEFAULT 0,
      interval_weight REAL DEFAULT 1.0,
      last_reviewed REAL,
      UNIQUE(player_name, surah_id, ayah_id)
    )`,
    `CREATE TABLE IF NOT EXISTS hafizlik_tournaments (
      tournament_id TEXT PRIMARY KEY,
      title TEXT,
      category TEXT,
      bracket_size INTEGER DEFAULT 16,
      current_round TEXT DEFAULT 'Son 16',
      status TEXT DEFAULT 'active',
      bracket_tree TEXT,
      created_at REAL
    )`,
    `CREATE TABLE IF NOT EXISTS hafizlik_users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE,
      name TEXT NOT NULL,
      avatar_url TEXT,
      provider TEXT DEFAULT 'local',
      password_hash TEXT,
      hifz_tier TEXT DEFAULT 'Mutavassıt (Orta)',
      elo_rating INTEGER DEFAULT 1350,
      created_at REAL,
      last_login REAL
    )`,
  ];

  const pipelineUrl = normalizeTursoPipelineUrl(env.TURSO_DATABASE_URL);
  const token = env.TURSO_AUTH_TOKEN?.trim();
  if (!pipelineUrl || !token) return false;

  try {
    const requests = [
      ...statements.map((sql) => ({ type: "execute", stmt: { sql } })),
      { type: "close" },
    ];
    const resp = await fetch(pipelineUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ requests }),
    });
    return resp.ok;
  } catch {
    return false;
  }
}
