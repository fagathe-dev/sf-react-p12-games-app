"""
Génération quotidienne du Défi du jour (DailyChallenge).
Seed déterministe sans répétition sur une fenêtre glissante de 14 jours.
"""
from __future__ import annotations

import argparse
import datetime as dt
import hashlib
import sqlite3
import sys
from config import resolve_sqlite_path

GAMES = [
    ("mots-codes", 90),
    ("mots-caches", 180),
    ("mots-cases", 85),
    ("mots-meles", 95),
    ("anagramme", 150),
    ("motus", 90),
    ("pendu", 190),
    ("quiz", 100),
    ("flags", 150),
    ("capitals", 150),
    ("avant-apres", 70),
    ("sudoku", 235),
    ("four-pics", 280),
    ("mastermind", 80),
    ("trouve-intrus", 85),
    ("puzzle-math", 90),
    ("calculs-mentaux", 110),
    ("nombres-manquants", 115),
    ("compte-est-bon", 105),
    ("morpion", 60),
    ("puissance-4", 75),
    ("memory-classique", 70),
    ("memory-couleurs", 65),
]


def deterministic_pick(day: dt.date, recent_slugs: set[str]) -> tuple[str, int, int]:
    digest = hashlib.sha256(f"ludohub-daily-{day.isoformat()}".encode("utf-8")).digest()
    seed = int.from_bytes(digest[:4], "big")
    available = [g for g in GAMES if g[0] not in recent_slugs] or GAMES
    slug, max_lvl = available[seed % len(available)]
    level = 1 + ((seed >> 8) % min(20, max_lvl))
    return slug, level, seed


def main() -> int:
    parser = argparse.ArgumentParser(description="Génère les défis quotidiens LudoHub.")
    parser.add_argument("--days", type=int, default=1, help="Nombre de jours à générer à partir d'aujourd'hui.")
    args = parser.parse_args()

    db_path = resolve_sqlite_path()
    today = dt.date.today()
    recent_slugs: set[str] = set()

    conn: sqlite3.Connection | None = None
    if db_path.exists():
        conn = sqlite3.connect(db_path)
        cur = conn.cursor()
        cur.execute(
            "SELECT name FROM sqlite_master WHERE type='table' AND name='daily_challenge'"
        )
        if cur.fetchone():
            since = (today - dt.timedelta(days=14)).isoformat()
            cur.execute(
                "SELECT game_slug FROM daily_challenge WHERE challenge_date >= ?",
                (since,),
            )
            recent_slugs = {row[0] for row in cur.fetchall()}
        else:
            conn.close()
            conn = None

    for offset in range(args.days):
        day = today + dt.timedelta(days=offset)
        slug, level, seed = deterministic_pick(day, recent_slugs)
        recent_slugs.add(slug)
        print(f"[DAILY] {day.isoformat()} -> jeu={slug}, niveau={level}, seed={seed}, bonus_xp=60")

        if conn is not None:
            cur = conn.cursor()
            cur.execute(
                """
                INSERT OR IGNORE INTO daily_challenge (challenge_date, game_slug, level_number, seed, bonus_xp, created_at)
                VALUES (?, ?, ?, ?, 60, ?)
                """,
                (day.isoformat(), slug, level, seed, dt.datetime.now(dt.UTC).isoformat()),
            )
            conn.commit()

    if conn is not None:
        conn.close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
