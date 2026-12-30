"""
Validation lexicale des grilles croisées H/V (Mots codés & Mots casés).
Garantit ZERO mot fantôme : toute séquence horizontale ou verticale >= 2 lettres
doit appartenir au dictionnaire français autorisé.
"""
from __future__ import annotations

import re
import sys
from pathlib import Path
from config import FRONTEND_DIR

WORDS_BANK_TS = FRONTEND_DIR / "src" / "data" / "wordsBank.ts"


def extract_dictionary(ts_text: str) -> set[str]:
    words = set(re.findall(r"'([A-Z]{2,15})'", ts_text))
    return words


def extract_coded_starters(ts_text: str) -> list[tuple[str, list[str]]]:
    match = re.search(r"export const CODED_STARTERS.*?=\s*\[(.*?)\];", ts_text, re.S)
    if not match:
        return []
    block = match.group(1)
    entries: list[tuple[str, list[str]]] = []
    for item in re.finditer(r"name:\s*'([^']+)'.*?rows:\s*\[([^\]]+)\]", block, re.S):
        name = item.group(1)
        rows = re.findall(r"'([^']+)'", item.group(2))
        entries.append((name, rows))
    return entries


def extract_sequences(rows: list[str]) -> list[tuple[str, str]]:
    seqs: list[tuple[str, str]] = []
    h = len(rows)
    w = len(rows[0]) if h else 0

    # Horizontales
    for r in range(h):
        for token in re.split(r"[#.\s]+", rows[r]):
            if len(token) >= 2:
                seqs.append(("H", token))

    # Verticales
    for c in range(w):
        col = "".join(rows[r][c] for r in range(h))
        for token in re.split(r"[#.\s]+", col):
            if len(token) >= 2:
                seqs.append(("V", token))

    return seqs


def main() -> int:
    if not WORDS_BANK_TS.exists():
        print(f"[ERROR] Fichier introuvable : {WORDS_BANK_TS}")
        return 1

    ts_text = WORDS_BANK_TS.read_text(encoding="utf-8")
    dictionary = extract_dictionary(ts_text)
    starters = extract_coded_starters(ts_text)

    if not starters:
        print("[ERROR] Aucune grille CODED_STARTERS détectée.")
        return 1

    ghosts: list[str] = []
    total_seqs = 0
    for name, rows in starters:
        seqs = extract_sequences(rows)
        total_seqs += len(seqs)
        for direction, word in seqs:
            if word not in dictionary:
                ghosts.append(f"{name} ({direction}): {word}")

    print(f"[CROSSWORDS] Dictionnaire chargé : {len(dictionary)} mots français")
    print(f"[CROSSWORDS] Grilles vérifiées : {len(starters)} ({total_seqs} séquences H/V >= 2 lettres)")

    if ghosts:
        print(f"[FAIL] {len(ghosts)} mot(s) fantôme(s) détecté(s) :")
        for g in ghosts:
            print(f"  - {g}")
        return 1

    print("[OK] Validation lexicale réussie : ZÉRO mot fantôme.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
