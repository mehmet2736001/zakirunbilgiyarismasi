/**
 * User profile, ELO, Hifz Karne, Tournaments, Mistakes, Leaderboard, Auth,
 * Live Rooms, and Diyanet Learn Curriculum handlers.
 * Uses Turso Cloud when configured, with seamless stateless/fallback behavior
 * so the Worker runs with zero crashes even before Turso secrets are configured.
 */

import {
  BOT_POOL,
  DEFAULT_ELO_STARTERS,
  DEFAULT_LEADERBOARD,
  DEFAULT_TOURNAMENTS_META,
  type EloRow,
  type TournamentBracket,
  buildTournamentBracketTree,
} from "../gameData";
import { loadAllSurahsMeta, loadLearnLesson, loadLearnSummary, pickRandom } from "../quranData";
import { verifyFirebaseIdToken } from "../firebaseAuth";
import { ensureUserTables, isTursoConfigured, queryTurso } from "../turso";

export function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    },
  });
}

export async function readJsonBody<T = Record<string, unknown>>(req: Request): Promise<T> {
  try {
    return (await req.json()) as T;
  } catch {
    return {} as T;
  }
}

export function nowSec(): number {
  return Date.now() / 1000;
}

export function randomDigits(min: number, max: number): number {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return min + (buf[0] % (max - min + 1));
}

// =====================================================================
// ELO & MATCHMAKING
// =====================================================================

export async function getPlayerEloRow(env: Env, playerName: string): Promise<EloRow> {
  if (isTursoConfigured(env)) {
    const res = await queryTurso<EloRow>(
      env,
      "SELECT player_name, elo_rating, hifz_tier, streak_count, accuracy_pct, last_updated FROM hafizlik_elo WHERE player_name = ?",
      [playerName]
    );
    if (res.ok && res.rows.length > 0) {
      return res.rows[0];
    }
    if (res.ok) {
      await queryTurso(
        env,
        "INSERT OR IGNORE INTO hafizlik_elo (player_name, elo_rating, hifz_tier, streak_count, accuracy_pct, last_updated) VALUES (?, 1350, 'Mutavassıt (Orta)', 1, 80.0, ?)",
        [playerName, nowSec()]
      );
    }
  }
  const starter = DEFAULT_ELO_STARTERS.find((s) => s.player_name === playerName);
  if (starter) {
    return { ...starter, last_updated: nowSec() };
  }
  return {
    player_name: playerName,
    elo_rating: 1350,
    hifz_tier: "Mutavassıt (Orta)",
    streak_count: 1,
    accuracy_pct: 80.0,
    last_updated: nowSec(),
  };
}

export async function pickOpponentBot(
  env: Env,
  playerName: string,
  playerElo: number,
  requestedBot?: string
): Promise<{ name: string; elo: number; tier: string }> {
  if (requestedBot && BOT_POOL.some((b) => b.includes(requestedBot))) {
    const exact = BOT_POOL.find((b) => b.includes(requestedBot)) ?? requestedBot;
    const row = await getPlayerEloRow(env, exact);
    return { name: exact, elo: row.elo_rating, tier: row.hifz_tier };
  }

  if (isTursoConfigured(env)) {
    const res = await queryTurso<EloRow>(
      env,
      "SELECT player_name, elo_rating, hifz_tier FROM hafizlik_elo WHERE player_name != ? ORDER BY ABS(elo_rating - ?) ASC LIMIT 5",
      [playerName, playerElo]
    );
    if (res.ok && res.rows.length > 0) {
      const chosen = pickRandom(res.rows);
      return { name: chosen.player_name, elo: chosen.elo_rating, tier: chosen.hifz_tier };
    }
  }

  const candidates = DEFAULT_ELO_STARTERS.filter((b) => b.player_name !== playerName)
    .sort((a, b) => Math.abs(a.elo_rating - playerElo) - Math.abs(b.elo_rating - playerElo))
    .slice(0, 5);
  const chosen = pickRandom(candidates);
  return { name: chosen.player_name, elo: chosen.elo_rating, tier: chosen.hifz_tier };
}

export async function recordDuelOutcome(
  env: Env,
  opts: {
    playerName: string;
    botName: string;
    playerScore: number;
    botScore: number;
    roomName: string;
    mode: string;
    surahPool: string;
    totalRounds: number;
  }
): Promise<{ winner: string; p1Score: number; p2Score: number; deltaElo: number; newElo: number }> {
  const p1Score = Math.min(100, Math.max(0, opts.playerScore));
  const p2Score = Math.min(100, Math.max(0, opts.botScore));

  let winner = "Berabere";
  let deltaElo = 5;
  if (p1Score > p2Score) {
    winner = opts.playerName;
    deltaElo = 20;
  } else if (p1Score < p2Score) {
    winner = opts.botName;
    deltaElo = -10;
  }

  const current = await getPlayerEloRow(env, opts.playerName);
  const newElo = Math.max(800, Number(current.elo_rating || 1350) + deltaElo);
  const ts = nowSec();

  if (isTursoConfigured(env)) {
    await ensureUserTables(env);
    await queryTurso(
      env,
      `INSERT INTO hafizlik_elo (player_name, elo_rating, hifz_tier, streak_count, accuracy_pct, last_updated)
       VALUES (?, ?, ?, ?, 80.0, ?)
       ON CONFLICT(player_name) DO UPDATE SET
         elo_rating = excluded.elo_rating,
         streak_count = CASE WHEN ? > ? THEN streak_count + 1 ELSE 0 END,
         last_updated = excluded.last_updated`,
      [opts.playerName, newElo, current.hifz_tier, p1Score > p2Score ? 1 : 0, ts, p1Score, p2Score]
    );
    await queryTurso(
      env,
      `INSERT INTO hafizlik_leaderboard (player_name, total_points, matches_played, highest_score, last_active)
       VALUES (?, ?, 1, ?, ?)
       ON CONFLICT(player_name) DO UPDATE SET
         total_points = total_points + excluded.total_points,
         matches_played = matches_played + 1,
         highest_score = MAX(highest_score, excluded.highest_score),
         last_active = excluded.last_active`,
      [opts.playerName, p1Score, p1Score, ts]
    );
    await queryTurso(
      env,
      `INSERT INTO hafizlik_matches (room_name, mode, surah_pool, winner_name, winner_score, total_rounds, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [opts.roomName, opts.mode, opts.surahPool, winner, Math.max(p1Score, p2Score), opts.totalRounds, ts]
    );
  }

  return { winner, p1Score, p2Score, deltaElo, newElo };
}

export async function handleGetPlayerElo(env: Env, playerName: string): Promise<Response> {
  const row = await getPlayerEloRow(env, playerName);
  const elo = Number(row.elo_rating || 1350);
  const recommended_table =
    elo >= 2000
      ? "Zirve Altın Podyum (Bakara & Tüm Kur'an)"
      : elo >= 1700
        ? "Mor Firdevs Masası (Yâsîn, Mülk, Vâkıa)"
        : elo >= 1300
          ? "Mavi Nil Masası (30. Cüz Amme)"
          : "Yeşil Vaha Masası (Kısa Sûreler)";
  return jsonResponse({ ...row, recommended_table });
}

export async function handleMatchmake(env: Env, req: Request): Promise<Response> {
  const body = await readJsonBody<{ player_name?: string; mode?: string; surah_pool?: string }>(req);
  const playerName = body.player_name || "Siz (Yarışmacı)";
  const pRow = await getPlayerEloRow(env, playerName);
  const opp = await pickOpponentBot(env, playerName, pRow.elo_rating);

  return jsonResponse({
    success: true,
    player_elo: pRow.elo_rating,
    matched_opponent: {
      player_name: opp.name,
      elo_rating: opp.elo,
      hifz_tier: opp.tier,
      accuracy_pct: 88.0,
    },
    mode: body.mode || "buzzer",
    surah_pool: body.surah_pool || "30. Cüz (Amme Cüzü)",
    fair_match: Math.abs(pRow.elo_rating - opp.elo) <= 250,
  });
}

// =====================================================================
// SPACED REPETITION & HIFZ KARNE
// =====================================================================

const DEFAULT_WEAK_AYAHS = [
  { surah_id: 78, ayah_id: 1, sure_name: "Nebe", ayah_text: "عَمَّ يَتَسَآءَلُونَ", mistake_count: 2, correct_count: 1, interval_weight: 2.5 },
  { surah_id: 67, ayah_id: 1, sure_name: "Mülk", ayah_text: "تَبَـٰرَكَ ٱلَّذِى بِيَدِهِ ٱلْمُلْكُ", mistake_count: 1, correct_count: 3, interval_weight: 1.2 },
  { surah_id: 36, ayah_id: 12, sure_name: "Yâsîn", ayah_text: "إِنَّا نَحْنُ نُحْىِ ٱلْمَوْتَىٰ", mistake_count: 3, correct_count: 2, interval_weight: 3.0 },
];

export async function handleSpacedRepetitionRecord(env: Env, req: Request): Promise<Response> {
  const body = await readJsonBody<{
    player_name?: string;
    surah_id: number;
    ayah_id: number;
    sure_name: string;
    ayah_text: string;
    is_correct: boolean;
  }>(req);

  const playerName = body.player_name || "Siz (Yarışmacı)";
  let weight = body.is_correct ? 0.8 : 2.0;

  if (isTursoConfigured(env)) {
    await ensureUserTables(env);
    const existing = await queryTurso<{
      mistake_count: number;
      correct_count: number;
      interval_weight: number;
    }>(
      env,
      "SELECT mistake_count, correct_count, interval_weight FROM hafizlik_spaced_repetition WHERE player_name = ? AND surah_id = ? AND ayah_id = ?",
      [playerName, body.surah_id, body.ayah_id]
    );
    const ts = nowSec();
    if (existing.ok && existing.rows.length > 0) {
      const row = existing.rows[0];
      const mCount = Number(row.mistake_count) + (body.is_correct ? 0 : 1);
      const cCount = Number(row.correct_count) + (body.is_correct ? 1 : 0);
      weight = Math.max(0.2, Number(row.interval_weight) * (body.is_correct ? 0.8 : 1.6));
      await queryTurso(
        env,
        "UPDATE hafizlik_spaced_repetition SET mistake_count = ?, correct_count = ?, interval_weight = ?, last_reviewed = ?, sure_name = ?, ayah_text = ? WHERE player_name = ? AND surah_id = ? AND ayah_id = ?",
        [mCount, cCount, Math.round(weight * 100) / 100, ts, body.sure_name, body.ayah_text, playerName, body.surah_id, body.ayah_id]
      );
    } else {
      await queryTurso(
        env,
        "INSERT OR REPLACE INTO hafizlik_spaced_repetition (player_name, surah_id, ayah_id, sure_name, ayah_text, mistake_count, correct_count, interval_weight, last_reviewed) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
        [playerName, body.surah_id, body.ayah_id, body.sure_name, body.ayah_text, body.is_correct ? 0 : 1, body.is_correct ? 1 : 0, weight, ts]
      );
    }
  }

  return jsonResponse({
    success: true,
    is_correct: Boolean(body.is_correct),
    current_weight: Math.round(weight * 100) / 100,
    status: body.is_correct ? "pekiştirildi" : "tekrar listesine eklendi",
  });
}

export async function handleGetWeakAyahs(env: Env, playerName: string, limit: number): Promise<Response> {
  if (isTursoConfigured(env)) {
    const res = await queryTurso(
      env,
      "SELECT surah_id, ayah_id, sure_name, ayah_text, mistake_count, correct_count, interval_weight, last_reviewed FROM hafizlik_spaced_repetition WHERE player_name = ? ORDER BY interval_weight DESC, mistake_count DESC LIMIT ?",
      [playerName, limit]
    );
    if (res.ok && res.rows.length > 0) {
      return jsonResponse({ player_name: playerName, weak_ayahs: res.rows, count: res.rows.length });
    }
  }
  const slice = DEFAULT_WEAK_AYAHS.slice(0, limit);
  return jsonResponse({ player_name: playerName, weak_ayahs: slice, count: slice.length });
}

export async function handleGetHifzKarne(env: Env, playerName: string): Promise<Response> {
  const eloRow = await getPlayerEloRow(env, playerName);
  const eloRating = Number(eloRow.elo_rating || 1350);
  const accuracy = Number(eloRow.accuracy_pct || 82.5);

  let totalPoints = 150;
  let matchesPlayed = 2;
  let highestScore = 90;
  let weakAyahs: Array<Record<string, unknown>> = [...DEFAULT_WEAK_AYAHS];

  if (isTursoConfigured(env)) {
    const lb = await queryTurso<{ total_points: number; matches_played: number; highest_score: number }>(
      env,
      "SELECT total_points, matches_played, highest_score FROM hafizlik_leaderboard WHERE player_name = ?",
      [playerName]
    );
    if (lb.ok && lb.rows.length > 0) {
      totalPoints = Number(lb.rows[0].total_points || 0);
      matchesPlayed = Number(lb.rows[0].matches_played || 0);
      highestScore = Number(lb.rows[0].highest_score || 0);
    }

    const wk = await queryTurso(
      env,
      "SELECT surah_id, ayah_id, sure_name, ayah_text, mistake_count, correct_count, interval_weight FROM hafizlik_spaced_repetition WHERE player_name = ? ORDER BY interval_weight DESC LIMIT 5",
      [playerName]
    );
    if (wk.ok && wk.rows.length > 0) {
      weakAyahs = wk.rows;
    }
  }

  const mastery = {
    juz30_amme: Math.min(100, Math.max(40, Math.floor(accuracy + (eloRating - 1200) * 0.05))),
    yasin_mulk: Math.min(100, Math.max(30, Math.floor(accuracy * 0.95 + (eloRating - 1300) * 0.04))),
    bakara_aliimran: Math.min(100, Math.max(20, Math.floor(accuracy * 0.8 + (eloRating - 1400) * 0.03))),
    kisa_sureler: Math.min(100, Math.max(75, Math.floor(accuracy * 1.1))),
  };

  const badge =
    eloRating >= 2000
      ? { title: "👑 Hâfız-ı Mütkın", color: "amber", desc: "Tüm Kur'an ve müteşâbih âyetler hâkimi." }
      : eloRating >= 1700
        ? { title: "⭐ Müntehi Hâfız", color: "purple", desc: "Yâsîn, Mülk ve zorlu fasılalarda uzman." }
        : eloRating >= 1300
          ? { title: "🌊 Mutavassıt Hâfız", color: "cyan", desc: "30. Cüz ve aşr-ı şeriflerde yetkin." }
          : { title: "🌱 Mübtedi Talip", color: "emerald", desc: "Hıfz yolculuğunun azimli başlangıcı." };

  return jsonResponse({
    player_name: playerName,
    elo_rating: eloRating,
    hifz_tier: eloRow.hifz_tier,
    streak_count: eloRow.streak_count,
    accuracy_pct: accuracy,
    total_points: totalPoints,
    matches_played: matchesPlayed,
    highest_score: highestScore,
    badge,
    mastery_segments: mastery,
    weak_ayahs_for_today: weakAyahs,
    max_points_enforced: 100,
  });
}

// =====================================================================
// TOURNAMENTS
// =====================================================================

export async function handleListTournaments(env: Env): Promise<Response> {
  if (isTursoConfigured(env)) {
    const res = await queryTurso(
      env,
      "SELECT tournament_id, title, category, bracket_size, current_round, status, created_at FROM hafizlik_tournaments ORDER BY created_at ASC"
    );
    if (res.ok && res.rows.length > 0) {
      return jsonResponse({ tournaments: res.rows, count: res.rows.length });
    }
  }
  const now = nowSec();
  const rows = DEFAULT_TOURNAMENTS_META.map((t, i) => ({ ...t, created_at: now - i * 1000 }));
  return jsonResponse({ tournaments: rows, count: rows.length });
}

async function loadOrInitBracket(env: Env, tournamentId: string): Promise<TournamentBracket | null> {
  if (isTursoConfigured(env)) {
    const res = await queryTurso<{ bracket_tree: string }>(
      env,
      "SELECT bracket_tree FROM hafizlik_tournaments WHERE tournament_id = ?",
      [tournamentId]
    );
    if (res.ok && res.rows.length > 0 && res.rows[0].bracket_tree) {
      try {
        return JSON.parse(res.rows[0].bracket_tree) as TournamentBracket;
      } catch {
        // regenerate below
      }
    }
  }
  const meta = DEFAULT_TOURNAMENTS_META.find((t) => t.tournament_id === tournamentId);
  if (!meta) return null;
  const tree = buildTournamentBracketTree(meta.tournament_id, meta.title, meta.category, meta.bracket_size);
  if (isTursoConfigured(env)) {
    await ensureUserTables(env);
    await queryTurso(
      env,
      "INSERT OR REPLACE INTO hafizlik_tournaments (tournament_id, title, category, bracket_size, current_round, status, bracket_tree, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
      [meta.tournament_id, meta.title, meta.category, meta.bracket_size, meta.current_round, meta.status, JSON.stringify(tree), nowSec()]
    );
  }
  return tree;
}

export async function handleGetTournamentBracket(env: Env, tournamentId: string): Promise<Response> {
  const tree = await loadOrInitBracket(env, tournamentId);
  if (!tree) return jsonResponse({ detail: "Turnuva ağacı bulunamadı" }, 404);
  return jsonResponse(tree);
}

export async function handlePlayTournamentMatch(
  env: Env,
  tournamentId: string,
  req: Request
): Promise<Response> {
  const tree = await loadOrInitBracket(env, tournamentId);
  if (!tree) return jsonResponse({ detail: "Turnuva bulunamadı" }, 404);

  const body = await readJsonBody<{
    match_id?: string;
    player_name?: string;
    player_score?: number;
    opponent_score?: number;
  }>(req);

  let pScore = Math.min(100, Math.max(0, Number(body.player_score ?? 85)));
  const oppScore = Math.min(100, Math.max(0, Number(body.opponent_score ?? randomDigits(60, 95))));
  if (pScore === oppScore) pScore = Math.min(100, pScore + 5);

  const won = pScore > oppScore;
  const userName = body.player_name || "Siz (Yarışmacı)";
  let found = false;

  for (let rIdx = 0; rIdx < tree.rounds.length && !found; rIdx++) {
    for (const m of tree.rounds[rIdx].matches) {
      if (m.id === body.match_id || (m.is_user_match && m.status === "ready")) {
        found = true;
        m.player1.score = pScore;
        m.player2.score = oppScore;
        m.winner = pScore > oppScore ? m.player1.name : m.player2.name;
        m.status = "completed";

        if (won && rIdx + 1 < tree.rounds.length) {
          for (const nm of tree.rounds[rIdx + 1].matches) {
            if (nm.player1.name === "TBD") {
              nm.player1.name = userName;
              nm.is_user_match = true;
              nm.status = "ready";
              nm.player2.name = pickRandom(BOT_POOL.filter((b) => b !== userName));
              break;
            } else if (nm.player2.name === "TBD") {
              nm.player2.name = userName;
              nm.is_user_match = true;
              nm.status = "ready";
              break;
            }
          }
        } else if (won && rIdx + 1 === tree.rounds.length) {
          tree.champion = userName;
        }
        break;
      }
    }
  }

  const deltaElo = won ? 20 : -5;
  if (isTursoConfigured(env)) {
    await queryTurso(
      env,
      "UPDATE hafizlik_tournaments SET bracket_tree = ? WHERE tournament_id = ?",
      [JSON.stringify(tree), tournamentId]
    );
    await recordDuelOutcome(env, {
      playerName: userName,
      botName: "Turnuva Rakibi",
      playerScore: pScore,
      botScore: oppScore,
      roomName: tree.title,
      mode: "tournament",
      surahPool: tree.category,
      totalRounds: 10,
    });
  }

  return jsonResponse({
    success: true,
    won,
    player_score: pScore,
    opponent_score: oppScore,
    delta_elo: deltaElo,
    bracket: tree,
    is_champion: tree.champion === userName,
  });
}

// =====================================================================
// LEADERBOARD, MATCHES & LIVE ROOMS
// =====================================================================

export async function handleLeaderboard(env: Env, limit: number): Promise<Response> {
  if (isTursoConfigured(env)) {
    const res = await queryTurso(
      env,
      "SELECT player_name, total_points, matches_played, highest_score, last_active FROM hafizlik_leaderboard ORDER BY total_points DESC LIMIT ?",
      [limit]
    );
    if (res.ok && res.rows.length > 0) {
      return jsonResponse({ leaderboard: res.rows, count: res.rows.length });
    }
  }
  const rows = DEFAULT_LEADERBOARD.slice(0, limit);
  return jsonResponse({ leaderboard: rows, count: rows.length });
}

export async function handleRecordMatch(env: Env, req: Request): Promise<Response> {
  const body = await readJsonBody<{
    room_name?: string;
    mode?: string;
    surah_pool?: string;
    winner_name?: string;
    winner_score?: number;
    total_rounds?: number;
  }>(req);

  const score = Math.min(100, Math.max(0, Number(body.winner_score ?? 80)));
  const winner = body.winner_name || "Siz (Yarışmacı)";
  const ts = nowSec();

  if (isTursoConfigured(env)) {
    await ensureUserTables(env);
    await queryTurso(
      env,
      "INSERT INTO hafizlik_matches (room_name, mode, surah_pool, winner_name, winner_score, total_rounds, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [body.room_name || "Canlı Oda", body.mode || "buzzer", body.surah_pool || "30. Cüz", winner, score, body.total_rounds || 10, ts]
    );
    await queryTurso(
      env,
      `INSERT INTO hafizlik_leaderboard (player_name, total_points, matches_played, highest_score, last_active)
       VALUES (?, ?, 1, ?, ?)
       ON CONFLICT(player_name) DO UPDATE SET
         total_points = total_points + excluded.total_points,
         matches_played = matches_played + 1,
         highest_score = MAX(highest_score, excluded.highest_score),
         last_active = excluded.last_active`,
      [winner, score, score, ts]
    );
  }
  return jsonResponse({ success: true, message: "Maç sonucu başarıyla kaydedildi!", capped_score: score });
}

export async function handleRecentMatches(env: Env, limit: number): Promise<Response> {
  if (isTursoConfigured(env)) {
    const res = await queryTurso(
      env,
      "SELECT id, room_name, mode, surah_pool, winner_name, winner_score, total_rounds, created_at FROM hafizlik_matches ORDER BY created_at DESC LIMIT ?",
      [limit]
    );
    if (res.ok && res.rows.length > 0) {
      return jsonResponse({ matches: res.rows, count: res.rows.length });
    }
  }
  const now = nowSec();
  const sample = [
    { id: 1, room_name: "30. Cüz Hâfızlar Meydanı", mode: "buzzer", surah_pool: "30. Cüz (Amme Cüzü)", winner_name: "Ahmet Hâfız (30. Cüz)", winner_score: 90, total_rounds: 10, created_at: now - 600 },
    { id: 2, room_name: "Hızlı Kelime Avcıları", mode: "wordgame", surah_pool: "Karışık Kur'an Kelimeleri", winner_name: "Hâfız Merve (Kelime Avcısı)", winner_score: 100, total_rounds: 5, created_at: now - 1200 },
    { id: 3, room_name: "Yâsîn & Mülk Merdiveni", mode: "millionaire", surah_pool: "Yâsîn, Mülk, Rahmân", winner_name: "Fâtıma Zehra (Kıraat Yıldızı)", winner_score: 85, total_rounds: 11, created_at: now - 1800 },
  ].slice(0, limit);
  return jsonResponse({ matches: sample, count: sample.length });
}

// =====================================================================
// MISTAKES LOG
// =====================================================================

export async function handleRecordMistake(env: Env, req: Request): Promise<Response> {
  const body = await readJsonBody<{
    player_name?: string;
    game_name?: string;
    game_id?: string;
    surah_id?: number;
    ayah_id?: number;
    sure_name?: string;
    reference?: string;
    question_type?: string;
    target_text?: string;
    selected_wrong_text?: string;
    full_ayah_text?: string;
  }>(req);

  if (isTursoConfigured(env)) {
    await ensureUserTables(env);
    await queryTurso(
      env,
      `INSERT INTO hafizlik_mistakes_log (
        player_name, game_name, game_id, surah_id, ayah_id, sure_name,
        reference, question_type, target_text, selected_wrong_text, full_ayah_text, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        body.player_name || "Siz (Yarışmacı)",
        body.game_name || "Âyet Tamamlama",
        body.game_id || "ayet_tamamlama",
        body.surah_id ?? null,
        body.ayah_id ?? null,
        body.sure_name ?? "",
        body.reference ?? "",
        body.question_type || "Hatalı Seçenek",
        body.target_text || "",
        body.selected_wrong_text || "",
        body.full_ayah_text || "",
        nowSec(),
      ]
    );
  }

  return jsonResponse({ success: true, message: "Hatalı cevap kaydedildi" });
}

export async function handleListMistakes(
  env: Env,
  playerName: string,
  limit: number
): Promise<Response> {
  if (isTursoConfigured(env)) {
    const res = await queryTurso<Record<string, unknown>>(
      env,
      `SELECT id, game_name, game_id, surah_id, ayah_id, sure_name, reference,
              question_type, target_text, selected_wrong_text, full_ayah_text, created_at
       FROM hafizlik_mistakes_log
       WHERE player_name = ?
       ORDER BY created_at DESC
       LIMIT ?`,
      [playerName, limit]
    );
    if (res.ok) {
      const mistakes = res.rows.map((r) => {
        const ts = Number(r.created_at || nowSec()) * 1000;
        const d = new Date(ts);
        const hh = String(d.getUTCHours()).padStart(2, "0");
        const mm = String(d.getUTCMinutes()).padStart(2, "0");
        return { ...r, date_str: `${hh}:${mm}` };
      });
      return jsonResponse({ status: "success", total: mistakes.length, mistakes });
    }
  }
  return jsonResponse({ status: "success", total: 0, mistakes: [] });
}

export async function handleClearMistakes(env: Env, playerName: string): Promise<Response> {
  if (isTursoConfigured(env)) {
    await queryTurso(env, "DELETE FROM hafizlik_mistakes_log WHERE player_name = ?", [playerName]);
  }
  return jsonResponse({ success: true, message: "Hatalı cevaplar sıfırlandı" });
}

// =====================================================================
// AUTHENTICATION & PROFILE
// =====================================================================

async function hashPassword(password: string): Promise<string> {
  const bytes = new TextEncoder().encode(`zakirun_v1:${password}`);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function handleAuthRegister(env: Env, req: Request): Promise<Response> {
  const body = await readJsonBody<{
    name?: string;
    email?: string;
    password?: string;
    hifz_tier?: string;
  }>(req);

  const name = (body.name || "").trim();
  const email = (body.email || "").trim().toLowerCase();
  const password = body.password || "";
  const hifzTier = body.hifz_tier || "Mutavassıt (Orta)";

  if (!name || !email || !password) {
    return jsonResponse({ detail: "Ad, e-posta ve şifre gereklidir." }, 400);
  }

  const userId = `usr-${crypto.randomUUID().slice(0, 12)}`;
  const avatarUrl = `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(name)}`;
  const ts = nowSec();
  const pwHash = await hashPassword(password);

  if (isTursoConfigured(env)) {
    await ensureUserTables(env);
    const existing = await queryTurso(env, "SELECT id FROM hafizlik_users WHERE email = ?", [email]);
    if (existing.ok && existing.rows.length > 0) {
      return jsonResponse({ detail: "Bu e-posta adresiyle kayıtlı bir hesap zaten var." }, 400);
    }
    await queryTurso(
      env,
      "INSERT INTO hafizlik_users (id, email, name, avatar_url, provider, password_hash, hifz_tier, elo_rating, created_at, last_login) VALUES (?, ?, ?, ?, 'local', ?, ?, 1350, ?, ?)",
      [userId, email, name, avatarUrl, pwHash, hifzTier, ts, ts]
    );
    await queryTurso(
      env,
      "INSERT OR IGNORE INTO hafizlik_elo (player_name, elo_rating, hifz_tier, last_updated) VALUES (?, 1350, ?, ?)",
      [name, hifzTier, ts]
    );
  }

  return jsonResponse({
    success: true,
    message: "Kayıt başarılı",
    user: { id: userId, name, email, avatar_url: avatarUrl, provider: "local", hifz_tier: hifzTier, elo: 1350 },
  });
}

export async function handleAuthLogin(env: Env, req: Request): Promise<Response> {
  const body = await readJsonBody<{ email?: string; password?: string }>(req);
  const email = (body.email || "").trim().toLowerCase();
  const password = body.password || "";

  if (!email || !password) {
    return jsonResponse({ detail: "E-posta ve şifre gereklidir." }, 400);
  }

  if (isTursoConfigured(env)) {
    await ensureUserTables(env);
    const res = await queryTurso<{
      id: string;
      email: string;
      name: string;
      avatar_url: string;
      provider: string;
      password_hash: string;
      hifz_tier: string;
      elo_rating: number;
    }>(
      env,
      "SELECT id, email, name, avatar_url, provider, password_hash, hifz_tier, elo_rating FROM hafizlik_users WHERE email = ?",
      [email]
    );
    const pwHash = await hashPassword(password);
    const row = res.rows[0];
    if (!row || (row.password_hash !== pwHash && row.password_hash !== password)) {
      return jsonResponse({ detail: "E-posta veya şifre hatalı." }, 401);
    }
    await queryTurso(env, "UPDATE hafizlik_users SET last_login = ? WHERE id = ?", [nowSec(), row.id]);
    return jsonResponse({
      success: true,
      message: "Giriş başarılı",
      user: {
        id: row.id,
        name: row.name,
        email: row.email,
        avatar_url: row.avatar_url,
        provider: row.provider,
        hifz_tier: row.hifz_tier,
        elo: row.elo_rating,
      },
    });
  }

  return jsonResponse({ detail: "Bulut veritabanı (Turso) henüz yapılandırılmadı. Google ile girişi kullanabilirsiniz." }, 401);
}

export async function handleAuthSyncSession(env: Env, req: Request): Promise<Response> {
  const body = await readJsonBody<{
    id?: string;
    name?: string;
    email?: string;
    avatar_url?: string;
    provider?: string;
    hifz_tier?: string;
    elo?: number;
  }>(req);

  const ts = nowSec();
  let userId = body.id || `google-${crypto.randomUUID().slice(0, 12)}`;
  const name = body.name || "Hâfız Kullanıcı";
  const email = (body.email || `${userId}@gmail.com`).trim().toLowerCase();
  const avatar = body.avatar_url || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(name)}`;
  const provider = body.provider || "google";
  let elo = body.elo || 1350;
  let tier = body.hifz_tier || "Mutavassıt (Orta)";

  if (isTursoConfigured(env)) {
    await ensureUserTables(env);
    const existing = await queryTurso<{ id: string; elo_rating: number; hifz_tier: string }>(
      env,
      "SELECT id, elo_rating, hifz_tier FROM hafizlik_users WHERE email = ? OR id = ?",
      [email, userId]
    );
    if (existing.ok && existing.rows.length > 0) {
      userId = existing.rows[0].id;
      elo = existing.rows[0].elo_rating || elo;
      tier = existing.rows[0].hifz_tier || tier;
      await queryTurso(
        env,
        "UPDATE hafizlik_users SET name = ?, avatar_url = ?, last_login = ? WHERE id = ?",
        [name, avatar, ts, userId]
      );
    } else {
      await queryTurso(
        env,
        "INSERT OR IGNORE INTO hafizlik_users (id, email, name, avatar_url, provider, hifz_tier, elo_rating, created_at, last_login) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
        [userId, email, name, avatar, provider, tier, elo, ts, ts]
      );
    }
    await queryTurso(
      env,
      "INSERT OR IGNORE INTO hafizlik_elo (player_name, elo_rating, hifz_tier, last_updated) VALUES (?, ?, ?, ?)",
      [name, elo, tier, ts]
    );
  }

  return jsonResponse({
    success: true,
    user: { id: userId, name, email, avatar_url: avatar, provider, hifz_tier: tier, elo },
  });
}

export async function handleFirebaseSso(env: Env, req: Request): Promise<Response> {
  const body = await readJsonBody<{ idToken?: string }>(req);
  const idToken = typeof body.idToken === "string" ? body.idToken.trim() : "";
  if (!idToken) {
    return jsonResponse({ success: false, detail: "Firebase ID token eksik." }, 400);
  }

  const projectId = env.FIREBASE_PROJECT_ID || "insirah004";
  const verified = await verifyFirebaseIdToken(idToken, projectId);
  if (!verified) {
    return jsonResponse({ success: false, detail: "Geçersiz veya süresi dolmuş oturum belirteci." }, 401);
  }

  const ts = nowSec();
  let userId = verified.uid;
  const name = verified.name;
  const email = verified.email;
  const avatar =
    verified.picture || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(name)}`;
  let elo = 1350;
  let tier = "Mutavassıt (Orta)";

  if (isTursoConfigured(env)) {
    await ensureUserTables(env);
    const existing = await queryTurso<{ id: string; elo_rating: number; hifz_tier: string }>(
      env,
      "SELECT id, elo_rating, hifz_tier FROM hafizlik_users WHERE id = ? OR (email != '' AND email = ?)",
      [userId, email]
    );
    if (existing.ok && existing.rows.length > 0) {
      userId = existing.rows[0].id;
      elo = Number(existing.rows[0].elo_rating || elo);
      tier = existing.rows[0].hifz_tier || tier;
      await queryTurso(
        env,
        "UPDATE hafizlik_users SET name = ?, avatar_url = ?, provider = 'firebase', last_login = ? WHERE id = ?",
        [name, avatar, ts, userId]
      );
    } else {
      await queryTurso(
        env,
        "INSERT OR IGNORE INTO hafizlik_users (id, email, name, avatar_url, provider, hifz_tier, elo_rating, created_at, last_login) VALUES (?, ?, ?, ?, 'firebase', ?, ?, ?, ?)",
        [userId, email, name, avatar, tier, elo, ts, ts]
      );
    }

    const eloRow = await queryTurso<{ elo_rating: number; hifz_tier: string }>(
      env,
      "SELECT elo_rating, hifz_tier FROM hafizlik_elo WHERE player_name = ?",
      [name]
    );
    if (eloRow.ok && eloRow.rows.length > 0) {
      elo = Number(eloRow.rows[0].elo_rating || elo);
      tier = eloRow.rows[0].hifz_tier || tier;
    } else {
      await queryTurso(
        env,
        "INSERT OR IGNORE INTO hafizlik_elo (player_name, elo_rating, hifz_tier, last_updated) VALUES (?, ?, ?, ?)",
        [name, elo, tier, ts]
      );
    }
  }

  return jsonResponse({
    success: true,
    verified: true,
    user: {
      id: userId,
      uid: verified.uid,
      name,
      email,
      avatar_url: avatar,
      provider: "firebase",
      hifz_tier: tier,
      elo,
    },
  });
}

export async function handleUpdateProfile(env: Env, req: Request): Promise<Response> {
  const body = await readJsonBody<{
    id?: string;
    name?: string;
    email?: string;
    avatar_url?: string;
    hifz_tier?: string;
  }>(req);

  if (isTursoConfigured(env) && body.name) {
    await ensureUserTables(env);
    const ts = nowSec();
    if (body.id) {
      await queryTurso(
        env,
        "UPDATE hafizlik_users SET name = ?, avatar_url = ?, hifz_tier = ? WHERE id = ? OR email = ?",
        [body.name, body.avatar_url || "", body.hifz_tier || "Mutavassıt (Orta)", body.id, body.email || ""]
      );
    } else if (body.email) {
      await queryTurso(
        env,
        "UPDATE hafizlik_users SET name = ?, avatar_url = ?, hifz_tier = ? WHERE email = ?",
        [body.name, body.avatar_url || "", body.hifz_tier || "Mutavassıt (Orta)", body.email]
      );
    }
    await queryTurso(
      env,
      "UPDATE hafizlik_elo SET hifz_tier = ?, last_updated = ? WHERE player_name = ?",
      [body.hifz_tier || "Mutavassıt (Orta)", ts, body.name]
    );
  }

  return jsonResponse({ success: true, message: "Profil başarıyla güncellendi", profile: body });
}

export async function handleUpdateSettings(req: Request): Promise<Response> {
  const body = await readJsonBody<{ userId?: string; settings?: Record<string, unknown> }>(req);
  return jsonResponse({ success: true, message: "Ayarlar kaydedildi", settings: body.settings || {} });
}

// =====================================================================
// KUR'AN ÖĞRENME PORTALI (DİYANET ELİFBÂ & TECVİD)
// =====================================================================

export async function handleLearnParts(env: Env, origin: string): Promise<Response> {
  const data = await loadLearnSummary(env, origin);
  return jsonResponse({ status: "success", parts: data?.parts ?? [] });
}

export async function handleLearnCurriculum(
  env: Env,
  origin: string,
  url: URL
): Promise<Response> {
  const data = await loadLearnSummary(env, origin);
  if (!data) return jsonResponse({ status: "error", curriculum: [], parts: [] }, 500);

  const stageParam = url.searchParams.get("stage");
  const partParam = url.searchParams.get("part");
  let summary = data.curriculum;
  if (stageParam !== null && stageParam !== "") {
    const sNum = Number(stageParam);
    summary = summary.filter((d) => Number(d.stage) === sNum);
  }
  if (partParam) {
    summary = summary.filter((d) => String(d.part_key) === partParam);
  }

  return jsonResponse({
    status: "success",
    source: "Diyanet İşleri Başkanlığı Kur'an Portalı (https://kuran.diyanet.gov.tr/elifba)",
    total_lessons: data.total_lessons,
    filtered_lessons: summary.length,
    stages_count: data.parts.length || 2,
    parts: data.parts,
    curriculum: summary,
  });
}

export async function handleLearnLesson(
  env: Env,
  origin: string,
  lessonId: number
): Promise<Response> {
  const lesson = await loadLearnLesson(env, origin, lessonId);
  if (!lesson) return jsonResponse({ detail: "Ders bulunamadı" }, 404);
  return jsonResponse({ status: "success", lesson });
}

export async function handleCompleteLesson(env: Env, origin: string, req: Request): Promise<Response> {
  const body = await readJsonBody<{ lesson_id?: number; score?: number; player_name?: string }>(req);
  const summary = await loadLearnSummary(env, origin);
  const totalL = summary?.total_lessons || 87;
  const lessonId = Number(body.lesson_id || 1);
  const pts = Math.min(10, Number(body.score ?? 10));
  const nextId = lessonId < totalL ? lessonId + 1 : totalL;

  return jsonResponse({
    success: true,
    completed_lesson_id: lessonId,
    points_earned: pts,
    next_lesson_id: nextId,
    message: `Tebrikler! ${lessonId}. Ders başarıyla tamamlandı (+${pts} Puan).`,
  });
}

// =====================================================================
// SYSTEM & TURSO STATUS + SURAHS LIST
// =====================================================================

export async function handleListSurahs(env: Env, origin: string): Promise<Response> {
  const t0 = Date.now();
  const surahs = await loadAllSurahsMeta(env, origin);
  return jsonResponse({
    total: surahs.length,
    latency_ms: Date.now() - t0,
    data: surahs,
  });
}

export async function handleTursoStatus(env: Env): Promise<Response> {
  if (!isTursoConfigured(env)) {
    return jsonResponse({
      status: "edge_static_mode",
      provider: "Cloudflare Workers Edge Static Assets",
      turso_configured: false,
      message: "Kur'an ve Elifbâ verileri Cloudflare Edge üzerinden %100 aktif. Bulut kullanıcı senkronizasyonu için TURSO_DATABASE_URL ve TURSO_AUTH_TOKEN secret'larını ekleyebilirsiniz.",
    });
  }

  const ping = await queryTurso<{ ok: number }>(env, "SELECT 1 as ok");
  if (ping.ok) {
    return jsonResponse({
      status: "connected",
      provider: "Turso LibSQL Cloud + Cloudflare Workers Edge",
      turso_configured: true,
      message: "Turso Bulut Veritabanı ve Cloudflare Edge %100 Canlı",
    });
  }

  return jsonResponse({
    status: "offline_or_error",
    turso_configured: true,
    error: ping.error || "Connection error",
    message: "Turso bağlantısında hata oluştu; Kur'an verileri Cloudflare Edge yedeğinden çalışmaya devam ediyor.",
  });
}

export async function handleSystemStatus(env: Env, origin: string): Promise<Response> {
  const surahs = await loadAllSurahsMeta(env, origin);
  return jsonResponse({
    status: "online",
    runtime: "Cloudflare Workers",
    turso_configured: isTursoConfigured(env),
    metrics: {
      surahs: surahs.length,
      ayahs: 6236,
      words: 77429,
    },
  });
}
