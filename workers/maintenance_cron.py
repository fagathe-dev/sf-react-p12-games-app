"""
Maintenance planifiée LudoHub :
- Nettoyage des codes OTP et refresh tokens expirés
- Agrégation des statistiques globales par jeu (taux de complétion, étoiles moyennes, temps moyen)
"""
from __future__ import annotations

import datetime as dt
import sqlite3
import sys
from config import resolve_sqlite_path


def main() -> int:
    db_path = resolve_sqlite_path()
    if not db_path.exists():
        print(f"[INFO] Base SQLite non encore créée ({db_path}). Rien à purger.")
        return 0

    now_iso = dt.datetime.now(dt.UTC).isoformat()
    conn = sqlite3.connect(db_path)
    cur = conn.cursor()

    tables = {
        row[0]
        for row in cur.execute("SELECT name FROM sqlite_master WHERE type='table'").fetchall()
    }

    if "otp_code" in tables:
        cur.execute("DELETE FROM otp_code WHERE expires_at < ? OR used_at IS NOT NULL", (now_iso,))
        print(f"[CLEANUP] otp_code supprimés : {cur.rowcount}")

    if "refresh_token" in tables:
        cur.execute("DELETE FROM refresh_token WHERE expires_at < ?", (now_iso,))
        print(f"[CLEANUP] refresh_token supprimés : {cur.rowcount}")

    if "level_completion" in tables and "game_progress" in tables:
        rows = cur.execute(
            """
            SELECT g.slug, COUNT(lc.id) AS completions, ROUND(AVG(lc.stars), 2) AS avg_stars,
                   ROUND(AVG(lc.best_time_ms), 0) AS avg_time_ms
            FROM game g
            LEFT JOIN game_progress gp ON gp.game_id = g.id
            LEFT JOIN level_completion lc ON lc.progress_id = gp.id
            GROUP BY g.slug
            ORDER BY completions DESC
            LIMIT 10
            """
        ).fetchall()
        print("[STATS] Top 10 jeux (complétions / étoiles moy. / temps moy. ms) :")
        for slug, comp, avg_stars, avg_ms in rows:
            print(f"  - {slug}: {comp} complétions | {avg_stars or 0}★ | {avg_ms or 0} ms")

    conn.commit()
    conn.close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
