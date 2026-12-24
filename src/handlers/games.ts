/**
 * All 7 Quranic interactive learning & competition engines ported 1:1 from server.py:
 *   1. Bilgi Yarışması (11-Step Ladder)
 *   2. Kur'an Kelime (Puzzle Game + 1v1 Duel)
 *   3. Âyet İçi Kelime Blokları (Cloze Blocks + Multi-Ayah Range + 1v1 Duel)
 *   4. Sürükle-Bırak (Drag & Drop + 1v1 Duel)
 *   5. Okunan Kelimeyi Bul (Listen & Find WBW + 1v1 Duel)
 *   6. Sûre Ezberleme (Sequential Surah Memorize + 1v1 Duel)
 *   7. Âyet Tamamlama (Typewriter Completion + 1v1 Duel)
 */

import {
  BEGINNER_AYAH_COORDINATES,
  BOT_POOL,
  type ClozeMasterItem,
  QURANIC_CLOZE_BLOCKS_MASTER,
  QURANIC_PUZZLES_MASTER,
  type PuzzleMasterItem,
  getBotAvatar,
} from "../gameData";
import {
  cleanQuranWord,
  fixLigature,
  getReciterAudioUrl,
  hasInitialFethaEsreDamme,
  loadAllSurahsMeta,
  loadBackupWords,
  loadDistractorWords,
  loadSurahChunk,
  pickRandom,
  shuffle,
  toArabicIndicDigits,
} from "../quranData";
import {
  getPlayerEloRow,
  jsonResponse,
  pickOpponentBot,
  randomDigits,
  readJsonBody,
  recordDuelOutcome,
} from "./user";

const SAFE_FALLBACK_WORDS = [
  "عَلِيمٌ",
  "حَكِيمٌ",
  "غَفُورٌ",
  "رَحِيمٌ",
  "بَصِيرٌ",
  "قَدِيرٌ",
  "خَبِيرٌ",
  "عَظِيمٌ",
  "تَوَّابٌ",
  "حَمِيدٌ",
];

// =====================================================================
// 1. BİLGİ YARIŞMASI (11 BASAMAKLI MERDİVEN)
// =====================================================================

interface LadderStep {
  level: number;
  points: string;
  title: string;
  checkpoint: boolean;
  surahs: number[];
}

function getLadderSteps(surahGroup: string | null): LadderStep[] {
  if (surahGroup === "juz30") {
    return [
      { level: 1, points: "5", title: "5 Motivasyon Puanı", checkpoint: false, surahs: [112, 113, 114] },
      { level: 2, points: "10", title: "10 Motivasyon Puanı", checkpoint: false, surahs: [108, 109, 110, 111] },
      { level: 3, points: "15", title: "15 Motivasyon Puanı", checkpoint: false, surahs: [105, 106, 107] },
      { level: 4, points: "25", title: "25 Motivasyon Puanı (1. Baraj) 🛡️", checkpoint: true, surahs: [95, 97, 99, 100, 101, 102, 103, 104] },
      { level: 5, points: "35", title: "35 Motivasyon Puanı", checkpoint: false, surahs: [91, 92, 93, 94] },
      { level: 6, points: "50", title: "50 Motivasyon Puanı", checkpoint: false, surahs: [87, 88, 89, 90] },
      { level: 7, points: "65", title: "65 Motivasyon Puanı (2. Baraj) 🛡️", checkpoint: true, surahs: [83, 84, 85, 86] },
      { level: 8, points: "75", title: "75 Motivasyon Puanı", checkpoint: false, surahs: [80, 81, 82] },
      { level: 9, points: "85", title: "85 Motivasyon Puanı", checkpoint: false, surahs: [79] },
      { level: 10, points: "95", title: "95 Motivasyon Puanı", checkpoint: false, surahs: [78] },
      { level: 11, points: "100", title: "👑 100 Motivasyon Puanı (Zirve)", checkpoint: true, surahs: [78] },
    ];
  }
  if (surahGroup === "first10") {
    return [
      { level: 1, points: "5", title: "5 Motivasyon Puanı", checkpoint: false, surahs: [1] },
      { level: 2, points: "10", title: "10 Motivasyon Puanı", checkpoint: false, surahs: [1, 2] },
      { level: 3, points: "15", title: "15 Motivasyon Puanı", checkpoint: false, surahs: [2] },
      { level: 4, points: "25", title: "25 Motivasyon Puanı (1. Baraj) 🛡️", checkpoint: true, surahs: [2, 3] },
      { level: 5, points: "35", title: "35 Motivasyon Puanı", checkpoint: false, surahs: [3] },
      { level: 6, points: "50", title: "50 Motivasyon Puanı", checkpoint: false, surahs: [4] },
      { level: 7, points: "65", title: "65 Motivasyon Puanı (2. Baraj) 🛡️", checkpoint: true, surahs: [4, 5] },
      { level: 8, points: "75", title: "75 Motivasyon Puanı", checkpoint: false, surahs: [5, 6] },
      { level: 9, points: "85", title: "85 Motivasyon Puanı", checkpoint: false, surahs: [6, 7] },
      { level: 10, points: "95", title: "95 Motivasyon Puanı", checkpoint: false, surahs: [7, 8] },
      { level: 11, points: "100", title: "👑 100 Motivasyon Puanı (Zirve)", checkpoint: true, surahs: [9, 10] },
    ];
  }
  if (surahGroup === "yasin_mulk") {
    return [
      { level: 1, points: "5", title: "5 Motivasyon Puanı", checkpoint: false, surahs: [67] },
      { level: 2, points: "10", title: "10 Motivasyon Puanı", checkpoint: false, surahs: [67, 55] },
      { level: 3, points: "15", title: "15 Motivasyon Puanı", checkpoint: false, surahs: [55] },
      { level: 4, points: "25", title: "25 Motivasyon Puanı (1. Baraj) 🛡️", checkpoint: true, surahs: [56] },
      { level: 5, points: "35", title: "35 Motivasyon Puanı", checkpoint: false, surahs: [56, 36] },
      { level: 6, points: "50", title: "50 Motivasyon Puanı", checkpoint: false, surahs: [36] },
      { level: 7, points: "65", title: "65 Motivasyon Puanı (2. Baraj) 🛡️", checkpoint: true, surahs: [36, 48] },
      { level: 8, points: "75", title: "75 Motivasyon Puanı", checkpoint: false, surahs: [48, 78] },
      { level: 9, points: "85", title: "85 Motivasyon Puanı", checkpoint: false, surahs: [18] },
      { level: 10, points: "95", title: "95 Motivasyon Puanı", checkpoint: false, surahs: [18, 36] },
      { level: 11, points: "100", title: "👑 100 Motivasyon Puanı (Zirve)", checkpoint: true, surahs: [36] },
    ];
  }
  return [
    { level: 1, points: "5", title: "5 Motivasyon Puanı", checkpoint: false, surahs: [1, 112, 113, 114] },
    { level: 2, points: "10", title: "10 Motivasyon Puanı", checkpoint: false, surahs: [108, 103, 110, 111] },
    { level: 3, points: "15", title: "15 Motivasyon Puanı", checkpoint: false, surahs: [105, 106, 107, 109] },
    { level: 4, points: "25", title: "25 Motivasyon Puanı (1. Baraj) 🛡️", checkpoint: true, surahs: [95, 97, 99, 100] },
    { level: 5, points: "35", title: "35 Motivasyon Puanı", checkpoint: false, surahs: [87, 88, 89, 91, 92] },
    { level: 6, points: "50", title: "50 Motivasyon Puanı", checkpoint: false, surahs: [78, 79, 81, 82] },
    { level: 7, points: "65", title: "65 Motivasyon Puanı (2. Baraj) 🛡️", checkpoint: true, surahs: [67, 55, 56] },
    { level: 8, points: "75", title: "75 Motivasyon Puanı", checkpoint: false, surahs: [36, 18, 48] },
    { level: 9, points: "85", title: "85 Motivasyon Puanı", checkpoint: false, surahs: [12, 19, 20] },
    { level: 10, points: "95", title: "95 Motivasyon Puanı", checkpoint: false, surahs: [3, 4, 5] },
    { level: 11, points: "100", title: "👑 100 Motivasyon Puanı (Zirve)", checkpoint: true, surahs: [2] },
  ];
}

export async function handleGameshowLadder(env: Env, origin: string, url: URL): Promise<Response> {
  const surahGroup = url.searchParams.get("surah_group");
  const reciterId = Number(url.searchParams.get("reciter_id") || "12");
  const steps = getLadderSteps(surahGroup);

  const [surahsMeta, globalWordsPool] = await Promise.all([
    loadAllSurahsMeta(env, origin),
    loadDistractorWords(env, origin),
  ]);
  const surahNameMap = new Map(surahsMeta.map((s) => [s.surah_id, s.sure_name]));
  const allSurahNames = surahsMeta.map((s) => s.sure_name);

  // Pick target surah per step & load unique surah chunks in parallel
  const chosenSurahs = steps.map((s) => pickRandom(s.surahs));
  const uniqueSurahIds = [...new Set(chosenSurahs)];
  const chunkEntries = await Promise.all(
    uniqueSurahIds.map(async (sid) => [sid, await loadSurahChunk(env, origin, sid)] as const)
  );
  const chunkMap = new Map(chunkEntries);

  const questions = [];
  for (let idx = 0; idx < steps.length; idx++) {
    const step = steps[idx];
    const targetSurahId = chosenSurahs[idx];
    const chunk = chunkMap.get(targetSurahId);
    if (!chunk || chunk.ayahs.length === 0) continue;

    const ayah = pickRandom(chunk.ayahs);
    const [ayahId, uthmani2Full, translationTr] = ayah;
    const sureName = surahNameMap.get(targetSurahId) || `${targetSurahId}. Sûre`;
    const rawWords = uthmani2Full.split(/\s+/).filter(Boolean);
    const validIndices = rawWords
      .map((w, i) => (cleanQuranWord(w).length >= 2 ? i : -1))
      .filter((i) => i >= 0);

    const qMode = step.level <= 8 && rawWords.length >= 4 && Math.random() < 0.35 ? "surah_name" : "missing_word";
    const audioStream = getReciterAudioUrl(reciterId, targetSurahId, ayahId);

    if (qMode === "missing_word" && validIndices.length > 0) {
      const tIdx = pickRandom(validIndices);
      const cleanCorrect = cleanQuranWord(rawWords[tIdx]);
      const maskedText = rawWords.map((w, i) => (i === tIdx ? "[ ? ]" : w)).join(" ");

      const wrongChoices = new Set<string>();
      const sampled = shuffle(globalWordsPool);
      for (const w of sampled) {
        if (w !== cleanCorrect && w.length >= 2) wrongChoices.add(w);
        if (wrongChoices.size === 3) break;
      }
      for (const fw of SAFE_FALLBACK_WORDS) {
        if (wrongChoices.size === 3) break;
        if (fw !== cleanCorrect) wrongChoices.add(fw);
      }

      const options = shuffle([cleanCorrect, ...Array.from(wrongChoices).slice(0, 3)]);
      const corrIdx = options.indexOf(cleanCorrect);
      const wrongIndices = [0, 1, 2, 3].filter((i) => i !== corrIdx);
      const joker50 = shuffle(wrongIndices).slice(0, 2);

      questions.push({
        level: step.level,
        points: step.points,
        title: step.title,
        checkpoint: step.checkpoint,
        surah_id: targetSurahId,
        sure_name: sureName,
        ayah_id: ayahId,
        prompt: `${sureName} Sûresi ${ayahId}. âyetteki [ ? ] yerine hangi kelime gelmelidir?`,
        ayah_arabic: maskedText,
        full_ayah_arabic: uthmani2Full,
        translation: translationTr || "",
        options,
        correct_index: corrIdx,
        joker_50_eliminated: joker50,
        audio_url: audioStream,
      });
    } else {
      const wrongNames = shuffle(allSurahNames.filter((n) => n !== sureName)).slice(0, 3);
      const options = shuffle([sureName, ...wrongNames]);
      const corrIdx = options.indexOf(sureName);
      const wrongIndices = [0, 1, 2, 3].filter((i) => i !== corrIdx);
      const joker50 = shuffle(wrongIndices).slice(0, 2);

      questions.push({
        level: step.level,
        points: step.points,
        title: step.title,
        checkpoint: step.checkpoint,
        surah_id: targetSurahId,
        sure_name: sureName,
        ayah_id: ayahId,
        prompt: `«${uthmani2Full}» âyeti hangi mübarek sûremizde yer alır?`,
        ayah_arabic: uthmani2Full,
        full_ayah_arabic: uthmani2Full,
        translation: translationTr || "",
        options,
        correct_index: corrIdx,
        joker_50_eliminated: joker50,
        audio_url: audioStream,
      });
    }
  }

  return jsonResponse({
    game_format: "Kim Hâfız Olmak İster? (100 Motivasyon Puanı Merdiveni)",
    surah_group: surahGroup || "curated",
    reciter_id: reciterId,
    total_levels: questions.length,
    ladder: questions,
  });
}

// =====================================================================
// 2. KUR'AN KELİME (PUZZLE GAME & 1v1 DÜELLO)
// =====================================================================

async function buildPuzzleRound(env: Env, origin: string, item: PuzzleMasterItem, index: number) {
  const chunk = await loadSurahChunk(env, origin, item.surah_id);
  const ayah = chunk?.ayahs.find((a) => a[0] === item.ayah_id);
  const fullAyah = ayah?.[1] || item.answer_arabic;
  const trans = ayah?.[2] || "";

  const ansUpper = item.answer.toLocaleUpperCase("tr-TR");
  const ansLetters = Array.from(ansUpper);
  const alphabet = Array.from("ABCÇDEFGHİIJKLMNOÖPRSŞTUÜVYZ");
  const distractors = shuffle(alphabet.filter((ch) => !ansLetters.includes(ch))).slice(0, 3);
  const tilePool = shuffle([...ansLetters, ...distractors]);

  return {
    round: index + 1,
    id: item.id,
    clue: item.question,
    answer: ansUpper,
    letters: ansLetters,
    word_letters: ansLetters,
    letter_count: ansLetters.length,
    scrambled_pool: tilePool,
    answer_arabic: item.answer_arabic,
    surah_id: item.surah_id,
    ayah_id: item.ayah_id,
    sure_name: item.sure_name,
    full_ayah_arabic: fullAyah,
    translation: trans,
    audio_url: item.audio_url || getReciterAudioUrl(12, item.surah_id, item.ayah_id),
    max_score: 20,
  };
}

export async function handlePuzzleGame(env: Env, origin: string, url: URL): Promise<Response> {
  const count = Math.min(20, Math.max(1, Number(url.searchParams.get("count") || "5")));
  const selected = shuffle(QURANIC_PUZZLES_MASTER).slice(0, count);
  const rounds = await Promise.all(selected.map((item, idx) => buildPuzzleRound(env, origin, item, idx)));

  return jsonResponse({
    game_format: "Kur'an Kelime Çalışması",
    rounds_count: rounds.length,
    max_total_score: 100,
    rounds,
  });
}

export async function handlePuzzleDuelMatch(env: Env, origin: string, req: Request): Promise<Response> {
  const body = await readJsonBody<{ player_name?: string; bot_opponent?: string; rounds_count?: number }>(req);
  const playerName = body.player_name || "Siz (Yarışmacı)";
  const roundsCount = Math.min(20, Math.max(1, Number(body.rounds_count || 5)));

  const p1 = await getPlayerEloRow(env, playerName);
  const bot = await pickOpponentBot(env, playerName, p1.elo_rating, body.bot_opponent);
  const selected = shuffle(QURANIC_PUZZLES_MASTER).slice(0, roundsCount);
  const rounds = await Promise.all(selected.map((item, idx) => buildPuzzleRound(env, origin, item, idx)));

  return jsonResponse({
    duel_id: `duel-${randomDigits(10000, 99999)}`,
    format: "2 Kişilik Hâfız Düellosu (1v1 Kelime)",
    player1: { name: playerName, elo: p1.elo_rating, tier: p1.hifz_tier, avatar: "👤" },
    player2: { name: bot.name, elo: bot.elo, tier: bot.tier, avatar: getBotAvatar(bot.name) },
    rounds_count: rounds.length,
    max_total_score: 100,
    rounds,
  });
}

export async function handlePuzzleBotSim(req: Request): Promise<Response> {
  const body = await readJsonBody<{ bot_name?: string; round_id?: string; letter_count?: number; difficulty?: string }>(req);
  const nLetters = Math.max(3, Number(body.letter_count || 5));
  const speed = body.difficulty === "hard" ? 0.85 : body.difficulty === "easy" ? 1.2 : 1.0;

  let currentMs = Math.floor((1500 + Math.random() * 1100) * speed);
  const delaysMs: number[] = [];
  for (let i = 0; i < nLetters; i++) {
    const hesitation = Math.random() < 0.25 ? 200 + Math.random() * 400 : 0;
    currentMs += Math.floor((900 + Math.random() * 800 + hesitation) * speed);
    delaysMs.push(currentMs);
  }
  const usedHint = nLetters >= 6 && Math.random() < 0.15;

  return jsonResponse({
    bot_name: body.bot_name || "Rakip",
    total_time_seconds: Math.round((currentMs / 1000) * 100) / 100,
    used_hint: usedHint,
    round_score: usedHint ? 15 : 20,
    letter_delays_ms: delaysMs,
    success: true,
  });
}

export async function handlePuzzleDuelFinish(env: Env, req: Request): Promise<Response> {
  const body = await readJsonBody<{
    duel_id?: string;
    player_name?: string;
    bot_name?: string;
    player_score?: number;
    bot_score?: number;
    total_rounds?: number;
  }>(req);

  const outcome = await recordDuelOutcome(env, {
    playerName: body.player_name || "Siz (Yarışmacı)",
    botName: body.bot_name || "Rakip",
    playerScore: Number(body.player_score || 0),
    botScore: Number(body.bot_score || 0),
    roomName: `2 Kişilik Düello: ${body.player_name || "Siz"} vs ${body.bot_name || "Rakip"}`,
    mode: "wordgame_duel",
    surahPool: "Kur'an Kelime & Âyet Çalışması",
    totalRounds: Number(body.total_rounds || 5),
  });

  return jsonResponse({
    success: true,
    duel_id: body.duel_id || "",
    winner: outcome.winner,
    player_score: outcome.p1Score,
    bot_score: outcome.p2Score,
    delta_elo: outcome.deltaElo,
    new_elo: outcome.newElo,
  });
}

export async function handlePuzzleBotVsBot(req: Request): Promise<Response> {
  const body = await readJsonBody<{ bot1_name?: string; bot2_name?: string; rounds_count?: number }>(req);
  const bot1 = body.bot1_name || pickRandom(BOT_POOL);
  const bot2 = body.bot2_name || pickRandom(BOT_POOL.filter((b) => b !== bot1));
  const count = Math.min(10, Math.max(1, Number(body.rounds_count || 5)));
  const selected = shuffle(QURANIC_PUZZLES_MASTER).slice(0, count);

  let b1Score = 0;
  let b2Score = 0;
  const rounds = selected.map((item, idx) => {
    const b1Time = Math.round((8 + Math.random() * 8) * 100) / 100;
    const b2Time = Math.round((8 + Math.random() * 8) * 100) / 100;
    const winner = b1Time <= b2Time ? bot1 : bot2;
    if (winner === bot1) b1Score = Math.min(100, b1Score + 20);
    else b2Score = Math.min(100, b2Score + 20);
    return { round: idx + 1, word: item.answer, bot1_time: b1Time, bot2_time: b2Time, round_winner: winner };
  });

  const overallWinner = b1Score > b2Score ? bot1 : b2Score > b1Score ? bot2 : "Berabere";
  return jsonResponse({
    success: true,
    bot1: { name: bot1, score: b1Score },
    bot2: { name: bot2, score: b2Score },
    overall_winner: overallWinner,
    rounds,
  });
}

// =====================================================================
// 3 & 4. ÂYET İÇİ KELİME BLOKLARI (MULTI-AYAH RANGE) & DRAG-DROP
// =====================================================================

async function fetchClozeRangeData(env: Env, origin: string, item: ClozeMasterItem) {
  const startAyah = item.ayah_id;
  let endAyah = item.end_ayah_id ?? startAyah;
  if (!item.end_ayah_id) {
    const m = item.reference.match(/\/\s*(\d+)\s*-\s*(\d+)/);
    if (m) endAyah = Math.max(startAyah, Number(m[2]));
  }

  const chunk = await loadSurahChunk(env, origin, item.surah_id);
  const inRange = (chunk?.ayahs ?? []).filter((a) => a[0] >= startAyah && a[0] <= endAyah);
  const isMulti = inRange.length > 1;

  const ayahsList: Array<{ ayah_id: number; arabic: string; audio_url: string }> = [];
  const audioUrls: string[] = [];
  const arabicParts: string[] = [];
  const transParts: string[] = [];

  for (const [aid, ar, tr] of inRange) {
    const aUrl = getReciterAudioUrl(12, item.surah_id, aid);
    const cleanAr = (ar || "").trim();
    ayahsList.push({ ayah_id: aid, arabic: cleanAr, audio_url: aUrl });
    audioUrls.push(aUrl);
    if (cleanAr) {
      arabicParts.push(isMulti ? `${cleanAr} ﴿${toArabicIndicDigits(aid)}﴾` : cleanAr);
    }
    const cleanTr = (tr || "").trim();
    if (cleanTr && (transParts.length === 0 || transParts[transParts.length - 1] !== cleanTr)) {
      transParts.push(cleanTr);
    }
  }

  if (audioUrls.length === 0) {
    audioUrls.push(item.audio_url || getReciterAudioUrl(12, item.surah_id, startAyah));
  }

  return {
    fullAyah: arabicParts.join(" "),
    fullTrans: transParts.join(" "),
    ayahsList,
    audioUrls,
    endAyah,
  };
}

async function buildClozeRound(env: Env, origin: string, item: ClozeMasterItem, index: number) {
  const range = await fetchClozeRangeData(env, origin, item);
  const allLetters: string[] = [];
  for (const tgt of item.targets) {
    allLetters.push(...Array.from(tgt.word.toLocaleUpperCase("tr-TR")));
  }
  const letterTiles = shuffle(allLetters).map((ch, idx) => ({
    id: `t_${idx}_${ch}`,
    char: ch,
    is_used: false,
  }));

  return {
    round: index + 1,
    id: item.id,
    surah_id: item.surah_id,
    ayah_id: item.ayah_id,
    end_ayah_id: range.endAyah,
    sure_name: item.sure_name,
    reference: item.reference,
    template: item.template,
    targets: item.targets,
    total_targets: item.targets.length,
    letter_tiles: letterTiles,
    full_ayah_arabic: range.fullAyah,
    ayahs_list: range.ayahsList,
    translation: range.fullTrans,
    audio_url: range.audioUrls[0],
    audio_urls: range.audioUrls,
    max_score: 20,
  };
}

async function buildDragDropRound(env: Env, origin: string, item: ClozeMasterItem, index: number) {
  const range = await fetchClozeRangeData(env, origin, item);
  const allLetters: string[] = [];
  const enrichedTargets = item.targets.map((tgt, tIdx) => {
    const w = tgt.word.toLocaleUpperCase("tr-TR");
    const letters = Array.from(w);
    allLetters.push(...letters);
    return {
      order: tIdx,
      word: w,
      letters,
      length: letters.length,
      suffix: tgt.suffix || "",
      badge: letters.length,
    };
  });
  const letterPool = shuffle(allLetters).map((ch, pIdx) => ({
    id: `dd_tile_${index}_${pIdx}_${ch}`,
    char: ch,
    is_placed: false,
    placed_in_zone: null,
  }));

  return {
    round: index + 1,
    id: `dragdrop-${item.id}`,
    surah_id: item.surah_id,
    ayah_id: item.ayah_id,
    end_ayah_id: range.endAyah,
    sure_name: item.sure_name,
    reference: item.reference,
    template: item.template,
    targets: enrichedTargets,
    total_targets: enrichedTargets.length,
    total_letters: allLetters.length,
    letter_pool: letterPool,
    full_ayah_arabic: range.fullAyah,
    ayahs_list: range.ayahsList,
    translation: range.fullTrans,
    audio_url: range.audioUrls[0],
    audio_urls: range.audioUrls,
    max_score: 20,
  };
}

export async function handleClozeRounds(env: Env, origin: string, url: URL): Promise<Response> {
  const count = Math.min(20, Math.max(1, Number(url.searchParams.get("count") || "5")));
  const selected = shuffle(QURANIC_CLOZE_BLOCKS_MASTER).slice(0, count);
  const rounds = await Promise.all(selected.map((item, idx) => buildClozeRound(env, origin, item, idx)));
  return jsonResponse({
    format: "Âyet İçi Kelime Blokları (Kelime Kulesi)",
    rounds_count: rounds.length,
    max_total_score: 100,
    rounds,
  });
}

export async function handleClozeDuelMatch(env: Env, origin: string, req: Request): Promise<Response> {
  const body = await readJsonBody<{ player_name?: string; bot_opponent?: string; rounds_count?: number }>(req);
  const playerName = body.player_name || "Hâfız Yarışmacı";
  const count = Math.min(12, Math.max(1, Number(body.rounds_count || 5)));

  const p1 = await getPlayerEloRow(env, playerName);
  const bot = await pickOpponentBot(env, playerName, p1.elo_rating, body.bot_opponent);
  const selected = shuffle(QURANIC_CLOZE_BLOCKS_MASTER).slice(0, count);
  const rounds = await Promise.all(selected.map((item, idx) => buildClozeRound(env, origin, item, idx)));

  return jsonResponse({
    duel_id: `cloze-duel-${randomDigits(10000, 99999)}`,
    format: "2 Kişilik Âyet Blokları Düellosu (1v1)",
    player1: { name: playerName, elo: p1.elo_rating, tier: p1.hifz_tier, avatar: "👤" },
    player2: { name: bot.name, elo: bot.elo, tier: bot.tier, avatar: getBotAvatar(bot.name) },
    rounds_count: rounds.length,
    max_total_score: 100,
    rounds,
  });
}

export async function handleClozeBotSim(req: Request): Promise<Response> {
  const body = await readJsonBody<{ bot_name?: string; target_words?: string[]; difficulty?: string }>(req);
  const words = Array.isArray(body.target_words) ? body.target_words : [];
  const speed = body.difficulty === "hard" ? 0.85 : body.difficulty === "easy" ? 1.2 : 1.0;

  let currentMs = Math.floor((2200 + Math.random() * 1800) * speed);
  const wordTimings = words.map((w) => {
    currentMs += Math.floor((2000 + Math.random() * 2500 + w.length * 400) * speed);
    return { word: w, solved_at_ms: currentMs, solved_at_sec: Math.round((currentMs / 1000) * 100) / 100 };
  });
  const usedHint = Math.random() < 0.2;

  return jsonResponse({
    bot_name: body.bot_name || "Rakip",
    total_time_seconds: Math.round((currentMs / 1000) * 100) / 100,
    used_hint: usedHint,
    round_score: usedHint ? 15 : 20,
    word_timings: wordTimings,
    success: true,
  });
}

export async function handleClozeDuelFinish(env: Env, req: Request): Promise<Response> {
  const body = await readJsonBody<{
    duel_id?: string;
    player_name?: string;
    bot_name?: string;
    player_score?: number;
    bot_score?: number;
    total_rounds?: number;
  }>(req);

  const outcome = await recordDuelOutcome(env, {
    playerName: body.player_name || "Siz (Yarışmacı)",
    botName: body.bot_name || "Rakip",
    playerScore: Number(body.player_score || 0),
    botScore: Number(body.bot_score || 0),
    roomName: `2 Kişilik Âyet Blokları: ${body.player_name || "Siz"} vs ${body.bot_name || "Rakip"}`,
    mode: "clozeblocks_duel",
    surahPool: "Kur'an Âyet Kelime Blokları",
    totalRounds: Number(body.total_rounds || 5),
  });

  return jsonResponse({
    success: true,
    duel_id: body.duel_id || "",
    winner: outcome.winner,
    player_score: outcome.p1Score,
    bot_score: outcome.p2Score,
    delta_elo: outcome.deltaElo,
    new_elo: outcome.newElo,
    message: `Âyet Blokları Düellosu Tamamlandı! Kazanan: ${outcome.winner} (${Math.max(outcome.p1Score, outcome.p2Score)} Puan)`,
  });
}

export async function handleClozeBotVsBot(req: Request): Promise<Response> {
  const body = await readJsonBody<{ bot1_name?: string; bot2_name?: string; rounds_count?: number }>(req);
  const bot1 = body.bot1_name || pickRandom(BOT_POOL);
  const bot2 = body.bot2_name || pickRandom(BOT_POOL.filter((b) => b !== bot1));
  const count = Math.min(10, Math.max(1, Number(body.rounds_count || 5)));
  const selected = shuffle(QURANIC_CLOZE_BLOCKS_MASTER).slice(0, count);

  let b1Score = 0;
  let b2Score = 0;
  const rounds = selected.map((item, idx) => {
    const b1Time = Math.round((9 + Math.random() * 9) * 100) / 100;
    const b2Time = Math.round((9 + Math.random() * 9) * 100) / 100;
    const winner = b1Time <= b2Time ? bot1 : bot2;
    if (winner === bot1) b1Score = Math.min(100, b1Score + 20);
    else b2Score = Math.min(100, b2Score + 20);
    return { round: idx + 1, reference: item.reference, bot1_time: b1Time, bot2_time: b2Time, round_winner: winner };
  });

  const overallWinner = b1Score > b2Score ? bot1 : b2Score > b1Score ? bot2 : "Berabere";
  return jsonResponse({
    success: true,
    bot1: { name: bot1, score: b1Score },
    bot2: { name: bot2, score: b2Score },
    overall_winner: overallWinner,
    rounds,
  });
}

export async function handleDragDropRounds(env: Env, origin: string, url: URL): Promise<Response> {
  const count = Math.min(20, Math.max(1, Number(url.searchParams.get("count") || "5")));
  const selected = shuffle(QURANIC_CLOZE_BLOCKS_MASTER).slice(0, count);
  const rounds = await Promise.all(selected.map((item, idx) => buildDragDropRound(env, origin, item, idx)));
  return jsonResponse({
    format: "HTML5 Sürükle-Bırak Kur'an Kelime Çalışması",
    rounds_count: rounds.length,
    max_total_score: 100,
    rounds,
  });
}

export async function handleDragDropDuelMatch(env: Env, origin: string, req: Request): Promise<Response> {
  const body = await readJsonBody<{ player_name?: string; bot_opponent?: string; rounds_count?: number }>(req);
  const playerName = body.player_name || "Hâfız Yarışmacı";
  const count = Math.min(12, Math.max(1, Number(body.rounds_count || 5)));

  const p1 = await getPlayerEloRow(env, playerName);
  const bot = await pickOpponentBot(env, playerName, p1.elo_rating, body.bot_opponent);
  const selected = shuffle(QURANIC_CLOZE_BLOCKS_MASTER).slice(0, count);
  const rounds = await Promise.all(selected.map((item, idx) => buildDragDropRound(env, origin, item, idx)));

  return jsonResponse({
    duel_id: `dd-duel-${randomDigits(10000, 99999)}`,
    format: "2 Kişilik Sürükle-Bırak Düellosu (1v1)",
    player1: { name: playerName, elo: p1.elo_rating, tier: p1.hifz_tier, avatar: "👤" },
    player2: { name: bot.name, elo: bot.elo, tier: bot.tier, avatar: getBotAvatar(bot.name) },
    rounds_count: rounds.length,
    max_total_score: 100,
    rounds,
  });
}

export async function handleDragDropBotSim(req: Request): Promise<Response> {
  const body = await readJsonBody<{ bot_name?: string; target_words?: string[]; difficulty?: string }>(req);
  const words = Array.isArray(body.target_words) ? body.target_words : [];
  const speed = body.difficulty === "hard" ? 0.85 : body.difficulty === "easy" ? 1.2 : 1.0;

  let currentMs = Math.floor((1400 + Math.random() * 1000) * speed);
  const letterActions: Array<{ word: string; char: string; placed_at_ms: number }> = [];
  for (const w of words) {
    for (const ch of Array.from(w)) {
      currentMs += Math.floor((600 + Math.random() * 500) * speed);
      letterActions.push({ word: w, char: ch, placed_at_ms: currentMs });
    }
  }
  return jsonResponse({
    bot_name: body.bot_name || "Rakip",
    total_time_seconds: Math.round((currentMs / 1000) * 100) / 100,
    round_score: 20,
    letter_actions: letterActions,
    success: true,
  });
}

export async function handleDragDropDuelFinish(env: Env, req: Request): Promise<Response> {
  const body = await readJsonBody<{
    duel_id?: string;
    player_name?: string;
    bot_name?: string;
    player_score?: number;
    bot_score?: number;
    total_rounds?: number;
  }>(req);

  const outcome = await recordDuelOutcome(env, {
    playerName: body.player_name || "Siz (Yarışmacı)",
    botName: body.bot_name || "Rakip",
    playerScore: Number(body.player_score || 0),
    botScore: Number(body.bot_score || 0),
    roomName: `2 Kişilik Sürükle-Bırak: ${body.player_name || "Siz"} vs ${body.bot_name || "Rakip"}`,
    mode: "dragdrop_duel",
    surahPool: "HTML5 Sürükle-Bırak Havuzu",
    totalRounds: Number(body.total_rounds || 5),
  });

  return jsonResponse({
    success: true,
    duel_id: body.duel_id || "",
    winner: outcome.winner,
    player_score: outcome.p1Score,
    bot_score: outcome.p2Score,
    delta_elo: outcome.deltaElo,
    new_elo: outcome.newElo,
  });
}

// =====================================================================
// 5. OKUNAN KELİMEYİ BUL (LISTEN & FIND WBW)
// =====================================================================

const CONFUSING_STEMS = ["الَّذ", "الَّت", "أُولٰ", "أُولَ", "أُولُو", "صَلٰو", "زَكٰو", "حَيٰو", "رِبٰو", "مِائَ"];

async function buildListenFindRound(
  env: Env,
  origin: string,
  surahNameMap: Map<number, string>,
  surahId: number,
  ayahId: number,
  roundNum: number
) {
  const chunk = await loadSurahChunk(env, origin, surahId);
  const ayah = chunk?.ayahs.find((a) => a[0] === ayahId);
  if (!ayah) return null;

  const [, , translation, rawWords] = ayah;
  const validRows = rawWords.filter((w) => hasInitialFethaEsreDamme(w[1]));
  if (validRows.length < 4) return null;

  const picked4 = validRows.slice(0, 4);
  const labels = ["A", "B", "C", "D"];
  const sureName = surahNameMap.get(surahId) || `${surahId}. Sûre`;

  const words = picked4.map(([wid, uth2, tr, lat], idx) => {
    let cleanLat = (lat || "").trim();
    const cleanTr = (tr || "").trim() || cleanLat;
    const lower = cleanLat.toLowerCase();
    if (lower.startsWith("llahi")) cleanLat = "Allâhi";
    else if (lower.startsWith("llahu")) cleanLat = "Allâhu";
    else if (lower === "llezī") cleanLat = "Ellezî";
    else if (lower.startsWith("l-")) cleanLat = "El-" + cleanLat.slice(2, 3).toUpperCase() + cleanLat.slice(3);
    else if (lower === "lā") cleanLat = "Lâ";

    const sPad = String(surahId).padStart(3, "0");
    const aPad = String(ayahId).padStart(3, "0");
    const wPad = String(wid).padStart(3, "0");

    return {
      label: labels[idx],
      word_id: wid,
      arabic: fixLigature(uth2),
      latin: cleanLat,
      meaning: cleanTr,
      audio_url: `https://audio.qurancdn.com/wbw/${sPad}_${aPad}_${wPad}.mp3`,
    };
  });

  const validTargetIndices = words
    .map((w, i) => {
      const ar = w.arabic.trim();
      const lat = w.latin.trim().toLowerCase();
      if (CONFUSING_STEMS.some((st) => ar.includes(st))) return -1;
      if (lat.startsWith("ll") || lat.startsWith("l-")) return -1;
      return i;
    })
    .filter((i) => i >= 0);

  const targetIndex = validTargetIndices.length > 0 ? pickRandom(validTargetIndices) : 0;
  const targetWord = words[targetIndex];

  return {
    round: roundNum,
    id: `lfg-${surahId}-${ayahId}`,
    surah_id: surahId,
    ayah_id: ayahId,
    sure_name: sureName,
    reference: `${sureName} Sûresi, ${ayahId}. Âyet`,
    question: "Okunan âyetteki kelimeyi bul",
    translation: translation || "",
    source: "words tablosu quran_uthmani2",
    target_index: targetIndex,
    target_word_arabic: targetWord.arabic,
    target_word_latin: targetWord.latin,
    audio_url: targetWord.audio_url,
    words,
  };
}

export async function handleListenFindRounds(env: Env, origin: string, url: URL): Promise<Response> {
  const count = Math.min(15, Math.max(1, Number(url.searchParams.get("count") || "5")));
  const surahsMeta = await loadAllSurahsMeta(env, origin);
  const surahNameMap = new Map(surahsMeta.map((s) => [s.surah_id, s.sure_name]));
  const coords = shuffle(BEGINNER_AYAH_COORDINATES);

  const rounds = [];
  for (const [sId, aId] of coords) {
    const r = await buildListenFindRound(env, origin, surahNameMap, sId, aId, rounds.length + 1);
    if (r) rounds.push(r);
    if (rounds.length >= count) break;
  }

  return jsonResponse({
    status: "success",
    question: "Okunan âyetteki kelimeyi bul",
    source: "words tablosu quran_uthmani2",
    total_rounds: rounds.length,
    points_per_round: 20,
    max_motivation_score: 100,
    audio_source: "quran.com WBW CDN",
    rounds,
  });
}

export async function handleListenFindDuelMatch(env: Env, origin: string, req: Request): Promise<Response> {
  const body = await readJsonBody<{ player_name?: string; bot_opponent?: string; rounds_count?: number }>(req);
  const playerName = body.player_name || "Siz (Yarışmacı)";
  const count = Math.min(15, Math.max(1, Number(body.rounds_count || 5)));

  const [p1, surahsMeta] = await Promise.all([
    getPlayerEloRow(env, playerName),
    loadAllSurahsMeta(env, origin),
  ]);
  const bot = await pickOpponentBot(env, playerName, p1.elo_rating, body.bot_opponent);
  const surahNameMap = new Map(surahsMeta.map((s) => [s.surah_id, s.sure_name]));
  const coords = shuffle(BEGINNER_AYAH_COORDINATES);

  const rounds = [];
  for (const [sId, aId] of coords) {
    const r = await buildListenFindRound(env, origin, surahNameMap, sId, aId, rounds.length + 1);
    if (r) rounds.push(r);
    if (rounds.length >= count) break;
  }

  return jsonResponse({
    success: true,
    duel_id: `lf-duel-${randomDigits(10000, 99999)}`,
    source: "words tablosu quran_uthmani2",
    player: { name: playerName, elo: p1.elo_rating },
    bot: { name: bot.name, elo: bot.elo, tier: bot.tier },
    total_rounds: rounds.length,
    points_per_round: 20,
    max_score: 100,
    rounds,
  });
}

export async function handleListenFindBotSim(req: Request): Promise<Response> {
  const body = await readJsonBody<{ bot_name?: string; round_id?: string; target_index?: number }>(req);
  const targetIdx = Number(body.target_index ?? 0);
  const botTime = Math.round((2.2 + Math.random() * 2.0) * 100) / 100;
  const isCorrect = Math.random() < 0.85;
  const botChoice = isCorrect ? targetIdx : (targetIdx + pickRandom([1, 2, 3])) % 4;

  return jsonResponse({
    bot_name: body.bot_name || "Rakip",
    round_id: body.round_id || "",
    time_seconds: botTime,
    is_correct: isCorrect,
    bot_choice_index: botChoice,
    round_score: isCorrect ? 20 : 0,
    reaction: isCorrect ? "El-Hamdülillâh doğru kelimeyi buldum!" : "Bu kelimede karıştırdım.",
  });
}

export async function handleListenFindDuelFinish(env: Env, req: Request): Promise<Response> {
  const body = await readJsonBody<{
    duel_id?: string;
    player_name?: string;
    bot_name?: string;
    player_score?: number;
    bot_score?: number;
    total_rounds?: number;
  }>(req);

  const outcome = await recordDuelOutcome(env, {
    playerName: body.player_name || "Siz (Yarışmacı)",
    botName: body.bot_name || "Rakip",
    playerScore: Number(body.player_score || 0),
    botScore: Number(body.bot_score || 0),
    roomName: `Okunan Kelimeyi Bul: ${body.player_name || "Siz"} vs ${body.bot_name || "Rakip"}`,
    mode: "listen_find_duel",
    surahPool: "Kur'an 4 Çerçeveli Kelime Dinleme Havuzu",
    totalRounds: Number(body.total_rounds || 5),
  });

  return jsonResponse({
    success: true,
    winner: outcome.winner,
    player_score: outcome.p1Score,
    bot_score: outcome.p2Score,
    delta_elo: outcome.deltaElo,
    new_elo: outcome.newElo,
    max_score_enforced: 100,
  });
}

export async function handleListenFindBotVsBot(env: Env, origin: string, req: Request): Promise<Response> {
  const body = await readJsonBody<{ bot1_name?: string; bot2_name?: string; rounds_count?: number }>(req);
  const bot1 = body.bot1_name || pickRandom(BOT_POOL);
  const bot2 = body.bot2_name || pickRandom(BOT_POOL.filter((b) => b !== bot1));
  const count = Math.min(10, Math.max(1, Number(body.rounds_count || 5)));

  const surahsMeta = await loadAllSurahsMeta(env, origin);
  const surahNameMap = new Map(surahsMeta.map((s) => [s.surah_id, s.sure_name]));
  const coords = shuffle(BEGINNER_AYAH_COORDINATES).slice(0, count);

  let b1Total = 0;
  let b2Total = 0;
  const roundLogs = [];

  for (const [sId, aId] of coords) {
    const r = await buildListenFindRound(env, origin, surahNameMap, sId, aId, roundLogs.length + 1);
    if (!r) continue;
    const b1Ok = Math.random() < 0.85;
    const b2Ok = Math.random() < 0.85;
    const b1Time = Math.round((2.1 + Math.random() * 2.2) * 100) / 100;
    const b2Time = Math.round((2.1 + Math.random() * 2.2) * 100) / 100;

    let roundWinner = "İkisi de Yanlış";
    if (b1Ok && !b2Ok) {
      roundWinner = bot1;
      b1Total += 20;
    } else if (b2Ok && !b1Ok) {
      roundWinner = bot2;
      b2Total += 20;
    } else if (b1Ok && b2Ok) {
      if (b1Time <= b2Time) {
        roundWinner = bot1;
        b1Total += 20;
      } else {
        roundWinner = bot2;
        b2Total += 20;
      }
    }

    roundLogs.push({
      round: roundLogs.length + 1,
      reference: r.reference,
      target_arabic: r.target_word_arabic,
      target_latin: r.target_word_latin,
      bot1_time: b1Time,
      bot2_time: b2Time,
      round_winner: roundWinner,
    });
  }

  b1Total = Math.min(100, b1Total);
  b2Total = Math.min(100, b2Total);
  const overallWinner = b1Total > b2Total ? bot1 : b2Total > b1Total ? bot2 : "Berabere";

  return jsonResponse({
    success: true,
    format: "2 Bot Okunan Kelimeyi Bul Simülasyonu",
    bot1: { name: bot1, score: b1Total },
    bot2: { name: bot2, score: b2Total },
    overall_winner: overallWinner,
    max_score_enforced: 100,
    rounds: roundLogs,
  });
}

// =====================================================================
// 6. SÛRE EZBERLEME (DİNLENEN ÂYETTEN SONRAKİ ÂYETİ BUL)
// =====================================================================

async function buildSurahMemorizeSession(
  env: Env,
  origin: string,
  surahId: number,
  difficulty: string
) {
  const [surahsMeta, chunk] = await Promise.all([
    loadAllSurahsMeta(env, origin),
    loadSurahChunk(env, origin, surahId),
  ]);
  const meta = surahsMeta.find((s) => s.surah_id === surahId);
  if (!meta || !chunk || chunk.ayahs.length < 2) return null;

  // Load 2 extra surah chunks for easy mode or short-surah fallback
  const extraSurahIds = shuffle(
    surahsMeta
      .map((s) => s.surah_id)
      .filter((id) => id !== surahId && (difficulty === "hard" ? id >= 90 : true))
  ).slice(0, 3);
  const extraChunks = await Promise.all(extraSurahIds.map((id) => loadSurahChunk(env, origin, id)));
  const extraAyahPool: Array<{ surah_id: number; ayah_num: number; arabic: string; translation: string }> = [];
  for (const ec of extraChunks) {
    if (!ec) continue;
    for (const [aid, ar, tr] of ec.ayahs) {
      extraAyahPool.push({
        surah_id: ec.surah_id,
        ayah_num: aid,
        arabic: fixLigature(ar),
        translation: tr || "",
      });
    }
  }

  const totalSteps = chunk.ayahs.length - 1;
  const labels = ["A", "B", "C", "D"];
  const rounds = [];

  for (let stepIdx = 0; stepIdx < totalSteps; stepIdx++) {
    const [currId, currAr, currTr] = chunk.ayahs[stepIdx];
    const [targetId, targetAr, targetTr] = chunk.ayahs[stepIdx + 1];
    const currArFixed = fixLigature(currAr);
    const targetArFixed = fixLigature(targetAr);

    const distractors: Array<{
      arabic: string;
      translation: string;
      is_correct: boolean;
      ayah_num: number;
      surah_id: number;
      label?: string;
    }> = [];

    if (difficulty === "hard") {
      const sameSurah = shuffle(chunk.ayahs.filter((r) => r[0] !== currId && r[0] !== targetId));
      for (const cand of sameSurah.slice(0, 3)) {
        distractors.push({
          arabic: fixLigature(cand[1]),
          translation: cand[2] || "",
          is_correct: false,
          ayah_num: cand[0],
          surah_id: surahId,
        });
      }
      if (distractors.length < 3) {
        for (const extra of shuffle(extraAyahPool)) {
          if (distractors.length >= 3) break;
          distractors.push({ ...extra, is_correct: false });
        }
      }
    } else {
      for (const extra of shuffle(extraAyahPool).slice(0, 3)) {
        distractors.push({ ...extra, is_correct: false });
      }
    }

    const options = shuffle([
      {
        arabic: targetArFixed,
        translation: targetTr || "",
        is_correct: true,
        ayah_num: targetId,
        surah_id: surahId,
      },
      ...distractors.slice(0, 3),
    ]);

    let correctIndex = 0;
    options.forEach((opt, i) => {
      (opt as { label?: string }).label = labels[i];
      if (opt.is_correct) correctIndex = i;
    });

    rounds.push({
      step: stepIdx + 1,
      total_steps: totalSteps,
      surah_id: surahId,
      sure_name: meta.sure_name,
      current_ayah_id: currId,
      current_arabic: currArFixed,
      current_translation: currTr || "",
      audio_url: getReciterAudioUrl(12, surahId, currId),
      target_ayah_id: targetId,
      correct_index: correctIndex,
      options,
    });
  }

  return {
    status: "success",
    surah_id: surahId,
    sure_name: meta.sure_name,
    difficulty,
    question: "Dinlenen âyetten sonraki âyet hangisi, işaretleyiniz",
    total_steps: totalSteps,
    rounds,
  };
}

export async function handleSurahMemorizeSession(env: Env, origin: string, url: URL): Promise<Response> {
  const surahId = Number(url.searchParams.get("surah_id") || "1");
  const difficulty = url.searchParams.get("difficulty") || "hard";
  const session = await buildSurahMemorizeSession(env, origin, surahId, difficulty);
  if (!session) {
    return jsonResponse({ detail: `Sûre ${surahId} için ezber oturumu oluşturulamadı` }, 404);
  }
  return jsonResponse(session);
}

export async function handleSurahMemorizeDuelMatch(env: Env, origin: string, req: Request): Promise<Response> {
  const body = await readJsonBody<{
    surah_id?: number;
    difficulty?: string;
    player_name?: string;
    bot_opponent?: string;
  }>(req);

  const surahId = Number(body.surah_id || 1);
  const difficulty = body.difficulty || "hard";
  const playerName = body.player_name || "Yeni Öğrenen Hâfız";

  const [p1, session] = await Promise.all([
    getPlayerEloRow(env, playerName),
    buildSurahMemorizeSession(env, origin, surahId, difficulty),
  ]);
  if (!session) return jsonResponse({ detail: "Sûre oturumu üretilemedi" }, 404);

  const bot = await pickOpponentBot(env, playerName, p1.elo_rating, body.bot_opponent);
  return jsonResponse({
    success: true,
    duel_id: `sm-duel-${randomDigits(10000, 99999)}`,
    surah_id: surahId,
    sure_name: session.sure_name,
    difficulty,
    player: { name: playerName, elo: p1.elo_rating },
    bot: { name: bot.name, elo: bot.elo, tier: bot.tier },
    total_rounds: session.total_steps,
    rounds: session.rounds,
  });
}

export async function handleSurahMemorizeDuelFinish(env: Env, req: Request): Promise<Response> {
  const body = await readJsonBody<{
    duel_id?: string;
    player_name?: string;
    bot_name?: string;
    player_score?: number;
    bot_score?: number;
    surah_id?: number;
  }>(req);

  const outcome = await recordDuelOutcome(env, {
    playerName: body.player_name || "Siz (Yarışmacı)",
    botName: body.bot_name || "Rakip",
    playerScore: Number(body.player_score || 0),
    botScore: Number(body.bot_score || 0),
    roomName: `Sûre Ezberleme: ${body.player_name || "Siz"} vs ${body.bot_name || "Rakip"}`,
    mode: "surah_memorize_duel",
    surahPool: `Sûre #${body.surah_id || 1} Sıralı Ezber Havuzu`,
    totalRounds: 10,
  });

  return jsonResponse({
    success: true,
    winner: outcome.winner,
    player_score: outcome.p1Score,
    bot_score: outcome.p2Score,
    delta_elo: outcome.deltaElo,
    new_elo: outcome.newElo,
    max_score_enforced: 100,
  });
}

// =====================================================================
// 7. ÂYET TAMAMLAMA (DAKTİLO İLE ÂYET TAMAMLAMA)
// =====================================================================

async function buildAyetTamamlamaSession(env: Env, origin: string, surahId: number) {
  const [surahsMeta, chunk, allBackups] = await Promise.all([
    loadAllSurahsMeta(env, origin),
    loadSurahChunk(env, origin, surahId),
    loadBackupWords(env, origin),
  ]);
  const meta = surahsMeta.find((s) => s.surah_id === surahId);
  if (!meta || !chunk) return null;

  const allSurahWords: Array<{
    ayah_id: number;
    word_id: number;
    arabic: string;
    meaning: string;
    latin: string;
  }> = [];

  const ayahsData = [];
  for (const [ayahId, ar, tr, rawWords] of chunk.ayahs) {
    const words = rawWords.map(([wid, wAr, wTr, wLat]) => {
      const obj = {
        ayah_id: ayahId,
        word_id: wid,
        arabic: fixLigature(wAr),
        meaning: wTr || "",
        latin: wLat || "",
      };
      allSurahWords.push(obj);
      return obj;
    });
    if (words.length === 0) continue;

    ayahsData.push({
      ayah_id: ayahId,
      sure_name: meta.sure_name,
      surah_id: surahId,
      full_arabic: fixLigature(ar),
      translation: tr || "",
      audio_url: getReciterAudioUrl(12, surahId, ayahId),
      words,
    });
  }

  const backupWords = shuffle(allBackups.filter((b) => b.surah_id !== surahId))
    .slice(0, 40)
    .map(({ ayah_id, word_id, arabic, meaning, latin }) => ({ ayah_id, word_id, arabic, meaning, latin }));

  return {
    status: "success",
    surah_id: surahId,
    sure_name: meta.sure_name,
    ayah_count: ayahsData.length,
    question: "Boş hücredeki olması gereken kelimeyi yerine koyarak âyeti tamamlayınız",
    ayahs: ayahsData,
    surah_words: allSurahWords,
    backup_words: backupWords,
  };
}

export async function handleAyetTamamlamaSession(env: Env, origin: string, url: URL): Promise<Response> {
  const surahId = Number(url.searchParams.get("surah_id") || "112");
  const sess = await buildAyetTamamlamaSession(env, origin, surahId);
  if (!sess) return jsonResponse({ detail: "Sûre verisi bulunamadı" }, 404);
  return jsonResponse(sess);
}

export async function handleAyetTamamlamaDuelMatch(env: Env, origin: string, req: Request): Promise<Response> {
  const body = await readJsonBody<{ surah_id?: number; player_name?: string; bot_opponent?: string }>(req);
  const surahId = Number(body.surah_id || 112);
  const playerName = body.player_name || "Yeni Öğrenen Hâfız";

  const [p1, sess] = await Promise.all([
    getPlayerEloRow(env, playerName),
    buildAyetTamamlamaSession(env, origin, surahId),
  ]);
  if (!sess) return jsonResponse({ detail: "Sûre verisi bulunamadı" }, 404);

  const bot = await pickOpponentBot(env, playerName, p1.elo_rating, body.bot_opponent);
  return jsonResponse({
    success: true,
    duel_id: `at-duel-${randomDigits(10000, 99999)}`,
    surah_id: surahId,
    sure_name: sess.sure_name,
    player: { name: playerName, elo: p1.elo_rating },
    bot: { name: bot.name, elo: bot.elo, tier: bot.tier },
    session: sess,
  });
}

export async function handleAyetTamamlamaDuelFinish(env: Env, req: Request): Promise<Response> {
  const body = await readJsonBody<{
    duel_id?: string;
    player_name?: string;
    bot_name?: string;
    player_score?: number;
    bot_score?: number;
    surah_id?: number;
  }>(req);

  const outcome = await recordDuelOutcome(env, {
    playerName: body.player_name || "Siz (Yarışmacı)",
    botName: body.bot_name || "Rakip",
    playerScore: Number(body.player_score || 0),
    botScore: Number(body.bot_score || 0),
    roomName: `Âyet Tamamlama: ${body.player_name || "Siz"} vs ${body.bot_name || "Rakip"}`,
    mode: "ayet_tamamlama_duel",
    surahPool: `Sûre #${body.surah_id || 112} Âyet Tamamlama Havuzu`,
    totalRounds: 4,
  });

  return jsonResponse({
    success: true,
    winner: outcome.winner,
    player_score: outcome.p1Score,
    bot_score: outcome.p2Score,
    delta_elo: outcome.deltaElo,
    new_elo: outcome.newElo,
    max_score_enforced: 100,
  });
}
