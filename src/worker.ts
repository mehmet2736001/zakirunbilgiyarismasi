/**
 * Zakirun Kur'an Öğrenme & Hâfızlık Merkezi — Cloudflare Workers Entry Point
 * Serves all modular pages, audio files (with Diyanet CDN fallback), and APIs
 * directly at Cloudflare Edge with Turso Cloud user persistence.
 */

import {
  handleAyetTamamlamaDuelFinish,
  handleAyetTamamlamaDuelMatch,
  handleAyetTamamlamaSession,
  handleClozeBotSim,
  handleClozeBotVsBot,
  handleClozeDuelFinish,
  handleClozeDuelMatch,
  handleClozeRounds,
  handleDragDropBotSim,
  handleDragDropDuelFinish,
  handleDragDropDuelMatch,
  handleDragDropRounds,
  handleGameshowLadder,
  handleListenFindBotSim,
  handleListenFindBotVsBot,
  handleListenFindDuelFinish,
  handleListenFindDuelMatch,
  handleListenFindRounds,
  handlePuzzleBotSim,
  handlePuzzleBotVsBot,
  handlePuzzleDuelFinish,
  handlePuzzleDuelMatch,
  handlePuzzleGame,
  handleSurahMemorizeDuelFinish,
  handleSurahMemorizeDuelMatch,
  handleSurahMemorizeSession,
} from "./handlers/games";
import {
  handleAuthLogin,
  handleAuthRegister,
  handleAuthSyncSession,
  handleClearMistakes,
  handleCompleteLesson,
  handleFirebaseSso,
  handleGetHifzKarne,
  handleGetPlayerElo,
  handleGetTournamentBracket,
  handleGetWeakAyahs,
  handleLeaderboard,
  handleLearnCurriculum,
  handleLearnLesson,
  handleLearnParts,
  handleListMistakes,
  handleListSurahs,
  handleListTournaments,
  handleMatchmake,
  handlePlayTournamentMatch,
  handleRecentMatches,
  handleRecordMatch,
  handleRecordMistake,
  handleSpacedRepetitionRecord,
  handleSystemStatus,
  handleTursoStatus,
  handleUpdateProfile,
  handleUpdateSettings,
  jsonResponse,
} from "./handlers/user";

const PAGE_ROUTES: Record<string, string> = {
  "/ezberle": "/pages/index.html",
  "/hafizlik": "/pages/index.html",
  "/oyun/okunan-kelimeyi-bul": "/pages/oyun_okunan_kelime.html",
  "/okunan-kelime": "/pages/oyun_okunan_kelime.html",
  "/dinle-bul": "/pages/oyun_okunan_kelime.html",
  "/oyun/ayet-tamamlama": "/pages/oyun_ayet_tamamlama.html",
  "/ayet-tamamlama": "/pages/oyun_ayet_tamamlama.html",
  "/tamamla": "/pages/oyun_ayet_tamamlama.html",
  "/oyun/sure-ezberleme": "/pages/oyun_sure_ezberleme.html",
  "/sure-ezberleme": "/pages/oyun_sure_ezberleme.html",
  "/sonraki-ayet": "/pages/oyun_sure_ezberleme.html",
  "/oyun/kelime-oyunu": "/pages/oyun_kelime.html",
  "/kelime": "/pages/oyun_kelime.html",
  "/oyun/bilgi-yarismasi": "/pages/oyun_bilgi_yarismasi.html",
  "/bilgiyarismasi": "/pages/oyun_bilgi_yarismasi.html",
  "/yarisma": "/pages/oyun_bilgi_yarismasi.html",
  "/quiz": "/pages/oyun_bilgi_yarismasi.html",
  "/oyun/ayet-bloklari": "/pages/oyun_ayet_bloklari.html",
  "/bloklar": "/pages/oyun_ayet_bloklari.html",
  "/turnuvalar": "/pages/oyun_turnuva.html",
  "/turnuva": "/pages/oyun_turnuva.html",
  "/giris": "/pages/giris.html",
  "/login": "/pages/giris.html",
  "/kayit": "/pages/giris.html",
  "/hesap": "/pages/giris.html",
  "/profil": "/pages/giris.html",
  "/ayarlar": "/pages/giris.html",
  "/karne": "/pages/hifz_karne.html",
  "/ogren": "/pages/kuran_ogrenme_portali.html",
  "/kuran-ogren": "/pages/kuran_ogrenme_portali.html",
  "/elifba": "/pages/kuran_ogrenme_portali.html",
  "/game": "/pages/kuran_tv_bilgi_yarismasi.html",
  "/lab": "/pages/kuran_tv_bilgi_yarismasi.html",
  "/ezber": "/pages/kuran_tv_bilgi_yarismasi.html",
  "/3d": "/pages/kuran_tv_bilgi_yarismasi.html",
  "/kuran_tv_bilgi_yarismasi.html": "/pages/kuran_tv_bilgi_yarismasi.html",
};

const ASSET_ALIASES: Record<string, string> = {
  "/fonts/zakirun.com.woff2": "/zakirun.com.woff2",
  "/logo.png": "/LOGO.png",
};

type MountPrefix = "" | "/ogren" | "/ezberle";

function parseMountPrefix(pathname: string): { mountPrefix: MountPrefix; innerPath: string } {
  if (pathname === "/ogren" || pathname.startsWith("/ogren/")) {
    const rest = pathname.slice("/ogren".length) || "/";
    return { mountPrefix: "/ogren", innerPath: rest };
  }
  if (pathname === "/ezberle" || pathname.startsWith("/ezberle/")) {
    const rest = pathname.slice("/ezberle".length) || "/";
    return { mountPrefix: "/ezberle", innerPath: rest };
  }
  return { mountPrefix: "", innerPath: pathname };
}

function resolveRootPage(url: URL, request: Request): string {
  const portalOverride = (url.searchParams.get("portal") || "").toLowerCase();
  if (portalOverride === "ogren") return "/pages/kuran_ogrenme_portali.html";
  if (portalOverride === "ezberle") return "/pages/index.html";

  const hostHeader = (request.headers.get("host") || url.hostname || "")
    .split(":")[0]
    .toLowerCase();
  if (hostHeader === "ogren.zakirun.com" || hostHeader.startsWith("ogren.")) {
    return "/pages/kuran_ogrenme_portali.html";
  }
  return "/pages/index.html";
}

function buildMountRuntimeShim(mountPrefix: "/ogren" | "/ezberle"): string {
  const p = JSON.stringify(mountPrefix);
  return (
    `<script>(function(p){window.__ZAKIRUN_BASE__=p;` +
    `var f=window.fetch.bind(window);` +
    `function rw(u){if(typeof u==='string'&&u.charAt(0)==='/'&&u.indexOf(p+'/')!==0&&` +
    `(u.indexOf('/api/')===0||u.indexOf('/audio/')===0||u.indexOf('/elifletter/')===0)){return p+u;}return u;}` +
    `window.fetch=function(i,n){if(typeof i==='string'){i=rw(i);}return f(i,n);};` +
    `var d=Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype,'src');` +
    `if(d&&d.set){Object.defineProperty(HTMLMediaElement.prototype,'src',{configurable:true,enumerable:true,get:d.get,set:function(v){d.set.call(this,rw(v));}});}` +
    `var A=window.Audio;if(A){window.Audio=function(s){return new A(s!==undefined?rw(s):s);};window.Audio.prototype=A.prototype;}` +
    `})(${p});</script>`
  );
}

function rewriteHtmlForMountPrefix(html: string, mountPrefix: "/ogren" | "/ezberle"): string {
  const shim = buildMountRuntimeShim(mountPrefix);
  let out = html;

  // 1. Inject runtime fetch/audio shim BEFORE zakirun_theme.js
  if (out.includes('<script src="/zakirun_theme.js">')) {
    out = out.replace('<script src="/zakirun_theme.js">', `${shim}\n    <script src="${mountPrefix}/zakirun_theme.js">`);
  } else {
    out = out.replace("</head>", `${shim}\n</head>`);
  }

  // 2. Prefix static asset paths so requests stay strictly inside /ogren/* or /ezberle/*
  out = out
    .replaceAll('href="/zakirun_theme.css"', `href="${mountPrefix}/zakirun_theme.css"`)
    .replaceAll('src="/supabase_client.js"', `src="${mountPrefix}/supabase_client.js"`)
    .replaceAll("url('/zakirun.com.woff2')", `url('${mountPrefix}/zakirun.com.woff2')`)
    .replaceAll('url("/zakirun.com.woff2")', `url("${mountPrefix}/zakirun.com.woff2")`)
    .replaceAll('src="/LOGO.png"', `src="${mountPrefix}/LOGO.png"`)
    .replaceAll('src="/logo.png"', `src="${mountPrefix}/logo.png"`);

  // 3. Prefix internal Ezberle & subpage navigation links
  out = out
    .replaceAll('href="/oyun/', 'href="/ezberle/oyun/')
    .replaceAll('href="/turnuvalar"', 'href="/ezberle/turnuvalar"')
    .replaceAll('href="/karne"', 'href="/ezberle/karne"')
    .replaceAll('href="/giris"', 'href="/ezberle/giris"')
    .replaceAll('href="/"', `href="${mountPrefix}"`)
    .replaceAll("window.location.href = '/'", `window.location.href = '${mountPrefix}'`)
    .replaceAll('window.location.href = "/"', `window.location.href = "${mountPrefix}"`);

  return out;
}

async function serveAssetPath(
  env: Env,
  origin: string,
  assetPath: string,
  varyHost = false,
  mountPrefix: MountPrefix = ""
): Promise<Response> {
  const resp = await env.ASSETS.fetch(new Request(`${origin}${assetPath}`));
  if (resp.ok && assetPath.endsWith(".html")) {
    const headers = new Headers(resp.headers);
    headers.set("Content-Type", "text/html; charset=utf-8");
    if (varyHost) {
      headers.set("Vary", "Host");
    }
    if (mountPrefix) {
      const rawHtml = await resp.text();
      const rewritten = rewriteHtmlForMountPrefix(rawHtml, mountPrefix);
      headers.delete("Content-Length");
      return new Response(rewritten, { status: resp.status, headers });
    }
    return new Response(resp.body, { status: resp.status, headers });
  }
  return resp;
}

async function handleAudioFallback(env: Env, origin: string, pathname: string): Promise<Response | null> {
  // /elifletter/{filename} or /audio/elifletter/{filename}
  if (pathname.startsWith("/elifletter/") || pathname.startsWith("/audio/elifletter/")) {
    const filename = pathname.replace(/^\/(audio\/)?elifletter\//, "");
    const candidates = [`/audio/elifletter/${filename}`, `/audio/elifletter/${filename}.mp3`, `/audio/elifletter/${filename}.mp4`];
    for (const c of candidates) {
      const r = await env.ASSETS.fetch(new Request(`${origin}${c}`));
      if (r.ok) return r;
    }
    return new Response("Harf ses dosyası bulunamadı", { status: 404 });
  }

  // /audio/learn/{filename} -> fallback to elifletter
  if (pathname.startsWith("/audio/learn/")) {
    const filename = pathname.replace(/^\/audio\/learn\//, "");
    const candidates = [
      `/audio/learn/${filename}`,
      `/audio/elifletter/${filename}`,
      `/audio/elifletter/${filename}.mp3`,
    ];
    for (const c of candidates) {
      const r = await env.ASSETS.fetch(new Request(`${origin}${c}`));
      if (r.ok) return r;
    }
    return new Response("Ses dosyası bulunamadı", { status: 404 });
  }

  // /audio/diyanet/{path} -> fallback to Diyanet official CDN if a rare audio file is absent locally
  if (pathname.startsWith("/audio/diyanet/")) {
    const assetResp = await env.ASSETS.fetch(new Request(`${origin}${pathname}`));
    if (assetResp.ok) return assetResp;

    const relPath = pathname.replace(/^\/audio\/diyanet\//, "");
    const encoded = relPath
      .split("/")
      .map((seg) => encodeURIComponent(decodeURIComponent(seg)))
      .join("/");
    const upstream = await fetch(`https://kuran.diyanet.gov.tr/elifba/data/sound/${encoded}`, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; Zakirun/2.0)" },
    });
    if (upstream.ok) {
      return new Response(upstream.body, {
        status: 200,
        headers: {
          "Content-Type": "audio/mpeg",
          "Cache-Control": "public, max-age=86400",
        },
      });
    }
    return new Response("Diyanet ses dosyası bulunamadı", { status: 404 });
  }

  return null;
}

async function routeApi(request: Request, env: Env, url: URL): Promise<Response> {
  const method = request.method.toUpperCase();
  const path = url.pathname;
  const origin = url.origin;

  if (method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
      },
    });
  }

  // System & Quran Metadata
  if (method === "GET" && path === "/api/status") return handleSystemStatus(env, origin);
  if (method === "GET" && path === "/api/turso/status") return handleTursoStatus(env);
  if (method === "GET" && path === "/api/surahs") return handleListSurahs(env, origin);

  // Diyanet Kur'an Öğrenme Portalı (Elifbâ & Tecvid)
  if (method === "GET" && path === "/api/learn/parts") return handleLearnParts(env, origin);
  if (method === "GET" && path === "/api/learn/curriculum") return handleLearnCurriculum(env, origin, url);
  if (method === "POST" && path === "/api/learn/complete-lesson") return handleCompleteLesson(env, origin, request);
  const learnLessonMatch = path.match(/^\/api\/learn\/lesson\/(\d+)$/);
  if (method === "GET" && learnLessonMatch) {
    return handleLearnLesson(env, origin, Number(learnLessonMatch[1]));
  }

  // 1. Bilgi Yarışması (11-Step Ladder)
  if (method === "GET" && path === "/api/gameshow/ladder") return handleGameshowLadder(env, origin, url);

  // 2. Kelime Çalışması & Düello
  if (method === "GET" && (path === "/api/gameshow/puzzle-game" || path === "/api/gameshow/wordgame")) {
    return handlePuzzleGame(env, origin, url);
  }
  if (method === "POST" && path === "/api/gameshow/puzzle-duel/match") return handlePuzzleDuelMatch(env, origin, request);
  if (method === "POST" && path === "/api/gameshow/puzzle-duel/simulate-bot-round") return handlePuzzleBotSim(request);
  if (method === "POST" && path === "/api/gameshow/puzzle-duel/finish") return handlePuzzleDuelFinish(env, request);
  if (method === "POST" && path === "/api/gameshow/puzzle-duel/simulate-bot-match") return handlePuzzleBotVsBot(request);

  // 3. Âyet İçi Kelime Blokları & Düello
  if (method === "GET" && path === "/api/gameshow/cloze-blocks/rounds") return handleClozeRounds(env, origin, url);
  if (method === "POST" && path === "/api/gameshow/cloze-blocks/duel/match") return handleClozeDuelMatch(env, origin, request);
  if (method === "POST" && path === "/api/gameshow/cloze-blocks/duel/simulate-bot-round") return handleClozeBotSim(request);
  if (method === "POST" && path === "/api/gameshow/cloze-blocks/duel/finish") return handleClozeDuelFinish(env, request);
  if (method === "POST" && path === "/api/gameshow/cloze-blocks/duel/simulate-bot-match") return handleClozeBotVsBot(request);

  // 4. Sürükle-Bırak & Düello
  if (method === "GET" && path === "/api/gameshow/drag-drop/rounds") return handleDragDropRounds(env, origin, url);
  if (method === "POST" && path === "/api/gameshow/drag-drop/duel/match") return handleDragDropDuelMatch(env, origin, request);
  if (method === "POST" && path === "/api/gameshow/drag-drop/duel/simulate-bot-round") return handleDragDropBotSim(request);
  if (method === "POST" && path === "/api/gameshow/drag-drop/duel/finish") return handleDragDropDuelFinish(env, request);
  if (method === "POST" && path === "/api/gameshow/drag-drop/duel/simulate-bot-match") return handleClozeBotVsBot(request);

  // 5. Okunan Kelimeyi Bul & Düello
  if (method === "GET" && path === "/api/gameshow/listen-find/rounds") return handleListenFindRounds(env, origin, url);
  if (method === "POST" && path === "/api/gameshow/listen-find/duel/match") return handleListenFindDuelMatch(env, origin, request);
  if (method === "POST" && path === "/api/gameshow/listen-find/duel/bot-sim") return handleListenFindBotSim(request);
  if (method === "POST" && path === "/api/gameshow/listen-find/duel/finish") return handleListenFindDuelFinish(env, request);
  if (method === "POST" && path === "/api/gameshow/listen-find/duel/bot-vs-bot") return handleListenFindBotVsBot(env, origin, request);

  // 6. Sûre Ezberleme & Düello
  if (method === "GET" && path === "/api/gameshow/surah-memorize/session") return handleSurahMemorizeSession(env, origin, url);
  if (method === "POST" && path === "/api/gameshow/surah-memorize/duel/match") return handleSurahMemorizeDuelMatch(env, origin, request);
  if (method === "POST" && path === "/api/gameshow/surah-memorize/duel/finish") return handleSurahMemorizeDuelFinish(env, request);

  // 7. Âyet Tamamlama & Düello
  if (method === "GET" && path === "/api/gameshow/ayet-tamamlama/session") return handleAyetTamamlamaSession(env, origin, url);
  if (method === "POST" && path === "/api/gameshow/ayet-tamamlama/duel/match") return handleAyetTamamlamaDuelMatch(env, origin, request);
  if (method === "POST" && path === "/api/gameshow/ayet-tamamlama/duel/finish") return handleAyetTamamlamaDuelFinish(env, request);

  // ELO, Spaced Repetition, Hifz Karne, Tournaments, Leaderboard, Matches
  if (method === "POST" && path === "/api/gameshow/elo/matchmake") return handleMatchmake(env, request);
  const eloMatch = path.match(/^\/api\/gameshow\/elo\/(.+)$/);
  if (method === "GET" && eloMatch) {
    return handleGetPlayerElo(env, decodeURIComponent(eloMatch[1]));
  }

  if (method === "POST" && path === "/api/gameshow/spaced-repetition/record") {
    return handleSpacedRepetitionRecord(env, request);
  }
  const weakMatch = path.match(/^\/api\/gameshow\/spaced-repetition\/weak-ayahs\/(.+)$/);
  if (method === "GET" && weakMatch) {
    const limit = Number(url.searchParams.get("limit") || "5");
    return handleGetWeakAyahs(env, decodeURIComponent(weakMatch[1]), limit);
  }

  const karneMatch = path.match(/^\/api\/gameshow\/hifz-karne\/(.+)$/);
  if (method === "GET" && karneMatch) {
    return handleGetHifzKarne(env, decodeURIComponent(karneMatch[1]));
  }

  if (method === "GET" && path === "/api/gameshow/tournaments") return handleListTournaments(env);
  const bracketMatch = path.match(/^\/api\/gameshow\/tournaments\/([^/]+)\/bracket$/);
  if (method === "GET" && bracketMatch) {
    return handleGetTournamentBracket(env, decodeURIComponent(bracketMatch[1]));
  }
  const playMatch = path.match(/^\/api\/gameshow\/tournaments\/([^/]+)\/play-match$/);
  if (method === "POST" && playMatch) {
    return handlePlayTournamentMatch(env, decodeURIComponent(playMatch[1]), request);
  }

  if (method === "GET" && path === "/api/gameshow/leaderboard") {
    return handleLeaderboard(env, Number(url.searchParams.get("limit") || "10"));
  }
  if (method === "POST" && path === "/api/gameshow/matches/record") return handleRecordMatch(env, request);
  if (method === "GET" && path === "/api/gameshow/matches/recent") {
    return handleRecentMatches(env, Number(url.searchParams.get("limit") || "6"));
  }

  // Mistakes Log
  if (method === "POST" && path === "/api/gameshow/mistakes/record") return handleRecordMistake(env, request);
  if (method === "GET" && path === "/api/gameshow/mistakes/list") {
    const playerName = url.searchParams.get("player_name") || "Siz (Yarışmacı)";
    const limit = Number(url.searchParams.get("limit") || "50");
    return handleListMistakes(env, playerName, limit);
  }
  if (method === "POST" && path === "/api/gameshow/mistakes/clear") {
    const playerName = url.searchParams.get("player_name") || "Siz (Yarışmacı)";
    return handleClearMistakes(env, playerName);
  }

  // Auth & Account Center
  if (method === "POST" && path === "/api/auth/register") return handleAuthRegister(env, request);
  if (method === "POST" && path === "/api/auth/login") return handleAuthLogin(env, request);
  if (method === "POST" && path === "/api/auth/firebase-sso") {
    return handleFirebaseSso(env, request);
  }
  if (method === "POST" && (path === "/api/auth/sync-session" || path === "/api/auth/google")) {
    return handleAuthSyncSession(env, request);
  }
  if (method === "POST" && path === "/api/auth/update-profile") return handleUpdateProfile(env, request);
  if (method === "POST" && path === "/api/auth/update-settings") return handleUpdateSettings(request);

  return jsonResponse({ detail: `Endpoint bulunamadı: ${method} ${path}` }, 404);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const pathname = url.pathname;

    try {
      const { mountPrefix, innerPath } = parseMountPrefix(pathname);

      // 1. API Routes (supports both /api/* and /ogren/api/*, /ezberle/api/*)
      if (innerPath.startsWith("/api/")) {
        const apiUrl = new URL(request.url);
        apiUrl.pathname = innerPath;
        return await routeApi(request, env, apiUrl);
      }

      // 2. Clean HTML Page Routes (supports zakirun.com/ogren*, zakirun.com/ezberle*, and subdomain roots)
      const normalizedInner =
        innerPath.length > 1 && innerPath.endsWith("/") ? innerPath.slice(0, -1) : innerPath;

      if (mountPrefix === "/ogren" && normalizedInner === "/") {
        return await serveAssetPath(env, url.origin, "/pages/kuran_ogrenme_portali.html", false, "/ogren");
      }
      if (mountPrefix === "/ezberle" && normalizedInner === "/") {
        return await serveAssetPath(env, url.origin, "/pages/index.html", false, "/ezberle");
      }
      if (mountPrefix === "" && normalizedInner === "/") {
        return await serveAssetPath(env, url.origin, resolveRootPage(url, request), true, "");
      }

      const mappedPage = PAGE_ROUTES[normalizedInner];
      if (mappedPage) {
        return await serveAssetPath(env, url.origin, mappedPage, false, mountPrefix);
      }

      // 3. Static Asset Aliases
      const mappedAsset = ASSET_ALIASES[normalizedInner];
      if (mappedAsset) {
        return await serveAssetPath(env, url.origin, mappedAsset);
      }

      // 4. Audio Fallback & Diyanet CDN Proxy
      const audioResp = await handleAudioFallback(env, url.origin, innerPath);
      if (audioResp) return audioResp;

      // 5. Fallback to Static Assets (stripping /ogren or /ezberle mount prefix if present)
      if (mountPrefix) {
        return await env.ASSETS.fetch(new Request(`${url.origin}${innerPath}`));
      }
      return await env.ASSETS.fetch(request);
    } catch (err) {
      console.error(
        JSON.stringify({
          message: "worker_request_error",
          method: request.method,
          path: pathname,
          error: err instanceof Error ? err.message : String(err),
        })
      );
      return jsonResponse({ detail: "Sunucu hatası oluştu" }, 500);
    }
  },
} satisfies ExportedHandler<Env>;
