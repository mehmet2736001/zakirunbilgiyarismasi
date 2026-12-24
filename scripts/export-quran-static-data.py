"""
Exports compact, Cloudflare-Worker-friendly static JSON chunks from:
  1. database/kuran_master_fihrist_v2.db -> data/quran/ (114 per-surah files + surahs.json + word pools)
  2. data/diyanet_curriculum_v2.json     -> data/learn/ (summary.json + per-lesson files)

Each individual file stays well under 500 KB so Cloudflare Workers on the Free plan
can parse any surah or lesson in < 1 ms CPU time and < 2 MB RAM.
"""

import json
import os
import re
import sqlite3
import sys

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DB_PATH = os.path.join(ROOT, "database", "kuran_master_fihrist_v2.db")
CURRICULUM_PATH = os.path.join(ROOT, "data", "diyanet_curriculum_v2.json")
QURAN_OUT = os.path.join(ROOT, "data", "quran")
LEARN_OUT = os.path.join(ROOT, "data", "learn")

WAQF_PATTERN = re.compile(r"[ۖ-ۭؐ-ٟؕٞࣔ-࣢\s\.\,\;\:\!\?]+")


def clean_quran_word(word: str) -> str:
    if not word:
        return ""
    cleaned = WAQF_PATTERN.sub("", word).strip()
    return cleaned if len(cleaned) >= 2 else word.strip()


def fix_ligature(ar: str) -> str:
    if not ar:
        return ""
    return ar.replace("\u0644\u064e\u0653\u0627", "\u0644\u064e\u0627\u0653").replace("\u0644\u0653\u0627", "\u0644\u0627\u0653")


def export_quran():
    os.makedirs(QURAN_OUT, exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    c = conn.cursor()

    # 1. All 114 surahs metadata
    c.execute("""
        SELECT
            surah_id, inis_sirasi, sure_name, name_arabic,
            name_latin, name_english, ayah_count, location,
            sajda, alternative_names, bismillah_pre, page_start, page_end
        FROM surahs
        ORDER BY surah_id ASC
    """)
    surahs = [dict(r) for r in c.fetchall()]
    with open(os.path.join(QURAN_OUT, "surahs.json"), "w", encoding="utf-8") as f:
        json.dump(surahs, f, ensure_ascii=False, separators=(",", ":"))

    # 2. Per-surah ayahs + Diyanet translation + word-by-word data
    distractor_set = set()
    backup_words = []
    total_bytes = 0

    for s in range(1, 115):
        c.execute("""
            SELECT a.ayah_id, a.quran_uthmani2, COALESCE(t.text, '') as tr
            FROM ayahs a
            LEFT JOIN translations t
                ON t.surah_id = a.surah_id AND t.ayah_id = a.ayah_id AND t.edition_id = 'tr-diyanet-yeni'
            WHERE a.surah_id = ?
            ORDER BY a.ayah_id ASC
        """, (s,))
        ayah_rows = c.fetchall()

        c.execute("""
            SELECT ayah_id, word_id, quran_uthmani2, COALESCE(text_turkish, '') as tr, COALESCE(text_latin, '') as lat
            FROM words
            WHERE surah_id = ?
            ORDER BY ayah_id ASC, word_id ASC
        """, (s,))
        word_rows = c.fetchall()

        words_by_ayah = {}
        for r in word_rows:
            a_id = int(r["ayah_id"])
            w_id = int(r["word_id"])
            ar = r["quran_uthmani2"] or ""
            tr = r["tr"] or ""
            lat = r["lat"] or ""
            words_by_ayah.setdefault(a_id, []).append([w_id, ar, tr, lat])

            if s >= 105 and len(backup_words) < 160 and ar:
                backup_words.append({
                    "surah_id": s,
                    "ayah_id": a_id,
                    "word_id": w_id,
                    "arabic": fix_ligature(ar),
                    "meaning": tr,
                    "latin": lat,
                })

        ayahs_payload = []
        for r in ayah_rows:
            a_id = int(r["ayah_id"])
            ar = r["quran_uthmani2"] or ""
            tr = r["tr"] or ""
            ayahs_payload.append([a_id, ar, tr, words_by_ayah.get(a_id, [])])

            if len(distractor_set) < 600 and ar:
                for token in ar.split():
                    cw = clean_quran_word(token)
                    if len(cw) >= 3:
                        distractor_set.add(cw)

        surah_payload = {"surah_id": s, "ayahs": ayahs_payload}
        out_file = os.path.join(QURAN_OUT, f"surah_{s:03d}.json")
        raw = json.dumps(surah_payload, ensure_ascii=False, separators=(",", ":"))
        with open(out_file, "w", encoding="utf-8") as f:
            f.write(raw)
        total_bytes += len(raw.encode("utf-8"))

    # 3. Precomputed distractor & backup word pools
    with open(os.path.join(QURAN_OUT, "distractor_words.json"), "w", encoding="utf-8") as f:
        json.dump(sorted(distractor_set), f, ensure_ascii=False, separators=(",", ":"))

    with open(os.path.join(QURAN_OUT, "backup_words.json"), "w", encoding="utf-8") as f:
        json.dump(backup_words, f, ensure_ascii=False, separators=(",", ":"))

    conn.close()
    print(f"[OK] Exported 114 surahs ({total_bytes / (1024 * 1024):.2f} MB), {len(distractor_set)} distractor words, {len(backup_words)} backup words.")


def export_learn():
    os.makedirs(LEARN_OUT, exist_ok=True)
    with open(CURRICULUM_PATH, "r", encoding="utf-8") as f:
        raw = json.load(f)

    curriculum = raw.get("curriculum", [])
    parts = raw.get("parts", [])

    summary = []
    for d in curriculum:
        lid = d["id"]
        summary.append({
            "id": lid,
            "stage": d.get("stage", 1),
            "stage_title": d.get("stage_title", ""),
            "part_key": d.get("part_key", ""),
            "chapter_key": d.get("chapter_key", ""),
            "chapter_number": d.get("chapter_number", 0),
            "lesson_key": d.get("lesson_key", ""),
            "title": d["title"],
            "subtitle": d.get("subtitle", d["title"]),
            "intro": d.get("intro", ""),
            "rule_badge": d.get("rule_badge", ""),
            "items_count": len(d.get("items", [])),
            "groups_count": len(d.get("groups", [])),
            "quiz_count": len(d.get("quiz", [])),
        })
        with open(os.path.join(LEARN_OUT, f"lesson_{lid}.json"), "w", encoding="utf-8") as lf:
            json.dump(d, lf, ensure_ascii=False, separators=(",", ":"))

    with open(os.path.join(LEARN_OUT, "summary.json"), "w", encoding="utf-8") as sf:
        json.dump({
            "total_lessons": len(curriculum),
            "parts": parts,
            "curriculum": summary,
        }, sf, ensure_ascii=False, separators=(",", ":"))

    print(f"[OK] Exported Diyanet curriculum: {len(parts)} parts, {len(curriculum)} per-lesson JSON files.")


if __name__ == "__main__":
    export_quran()
    export_learn()
