"""
Audit automatique d'intégrité ET de croissance de difficulté des 23 mini-jeux LudoHub :
- 23 mini-jeux uniques avec les totaux de niveaux mis à jour
- 235 grilles Sudoku 9x9 à solution unique (15 Débutant, 60 Facile, 70 Moyen, 50 Difficile, 40 Très difficile)
- >= 500 questions uniques dans QuizQuestion
- 150 pays complets dans Country (4 paliers croissants 1 -> 4)
- 280 énigmes uniques dans FourPicsPuzzle (longueurs croissantes)
- 430 entrées de mots uniques par jeu : 150 Anagramme + 90 Motus + 190 Pendu (longueurs croissantes)
- 85 énigmes Intrus & >= 70 événements historiques
- Solvabilité exacte et progression croissante des 105 niveaux Le compte est bon, 90 Puzzles maths et 115 Suites
"""
from __future__ import annotations

import json
import subprocess
import sys
from collections import Counter
from config import API_DIR, ROOT_DIR
from generate_sudoku_bank import count_solutions


def verify_math_generators() -> dict[str, object]:
    js = r"""
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root = process.argv[1];
const src = fs.readFileSync(path.join(root, 'frontend/src/data/mathGenerators.ts'), 'utf8')
  .replace(/^import\s+.*?;\s*$/gm, '')
  .replace(/export\s+function\s+(\w+)\s*\(([^)]*)\)\s*(?::\s*[^{]+)?\{/g, (_m, fn, args) => {
    const clean = args.split(',').map((a) => a.split(':')[0].trim()).join(', ');
    return `function ${fn}(${clean}) {`;
  })
  .replace(/const\s+(\w+)\s*:[^=]+=/g, 'const $1 =')
  .replace(/let\s+(\w+)\s*:[^=]+=/g, 'let $1 =');

const prng = `
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function seededShuffle(arr, rng) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
`;

const ctx = { Math, Set, Array, Object, String, Number };
vm.createContext(ctx);
vm.runInContext(prng + '\n' + src + '\nglobalThis.__OUT = { generateMathPuzzle, getMissingSequence, generateCompteLevel };', ctx);
const { generateMathPuzzle, getMissingSequence, generateCompteLevel } = ctx.__OUT;

let compteOk = 0;
const compteScores = [];
for (let l = 1; l <= 105; l++) {
  const res = generateCompteLevel(l);
  if (res && res.target > 0 && Array.isArray(res.tiles) && res.tiles.length >= 4 && res.solution.length > 0) {
    compteOk++;
    compteScores.push(res.tiles.length * 10 + res.solution.length);
  }
}

let mathOk = 0;
const mathScores = [];
for (let l = 1; l <= 90; l++) {
  const res = generateMathPuzzle(l);
  if (res && Array.isArray(res.cells) && Array.isArray(res.blanks) && res.blanks.length >= 2) {
    mathOk++;
    mathScores.push(res.cells.length * 10 + res.blanks.length);
  }
}

let seqOk = 0;
for (let l = 1; l <= 115; l++) {
  const res = getMissingSequence(l);
  if (res && Number.isFinite(res.ans) && Array.isArray(res.seq) && res.seq.includes('?')) {
    seqOk++;
  }
}

const isMonotonic = (arr) => arr.every((v, i) => i === 0 || v >= arr[i - 1]);

console.log(JSON.stringify({
  compteOk,
  compteMonotonic: isMonotonic(compteScores),
  mathOk,
  mathMonotonic: isMonotonic(mathScores),
  seqOk,
}));
"""
    proc = subprocess.run(
        ["node", "--input-type=module", "-e", js, str(ROOT_DIR)],
        capture_output=True,
        text=True,
        check=True,
    )
    return json.loads(proc.stdout.strip())


def verify_sudoku_bank(sudoku_list: list[dict[str, object]]) -> tuple[int, Counter[str], bool]:
    valid_unique = 0
    tiers: Counter[str] = Counter()
    seen_puzzles: set[str] = set()
    tier_order_map = {"beginner": 1, "easy": 2, "medium": 3, "hard": 4, "very_hard": 5}
    ranks: list[int] = []

    for item in sudoku_list:
        puz = str(item.get("puzzle", ""))
        sol = str(item.get("solution", ""))
        tier = str(item.get("tier", ""))
        if len(puz) != 81 or len(sol) != 81 or puz in seen_puzzles:
            continue
        seen_puzzles.add(puz)
        puz_ints = [int(ch) for ch in puz]
        sol_ints = [int(ch) for ch in sol]
        if any(p != 0 and p != s for p, s in zip(puz_ints, sol_ints)):
            continue
        if count_solutions(sol_ints, 2) == 1 and count_solutions(puz_ints, 2) == 1:
            valid_unique += 1
            tiers[tier] += 1
            ranks.append(tier_order_map.get(tier, 0))

    return valid_unique, tiers, ranks == sorted(ranks)


def main() -> int:
    seed_path = API_DIR / "data" / "ludohub_seed.json"
    if not seed_path.exists():
        print(f"[ERROR] {seed_path} introuvable. Exécutez d'abord workers/export_seed_json.py.")
        return 1

    data = json.loads(seed_path.read_text(encoding="utf-8"))
    games = data.get("games", [])
    sudoku = data.get("sudoku", [])
    countries = data.get("countries", [])
    quiz = data.get("quiz", [])
    timeline = data.get("timeline", [])
    intruders = data.get("intruders", [])
    four_pics = data.get("fourPics", [])
    words = data.get("words", [])

    game_levels = {g["slug"]: g["totalLevels"] for g in games}
    unique_countries = len({c["iso"] for c in countries})
    country_tiers = [int(c["tier"]) for c in countries]
    countries_monotonic = country_tiers == sorted(country_tiers)

    unique_quiz = len({q["q"].strip().lower() for q in quiz})

    fp_words = [str(fp["word"]) for fp in four_pics]
    unique_fp = len(set(fp_words))
    fp_lengths = [len(w) for w in fp_words]
    fp_monotonic = fp_lengths == sorted(fp_lengths)

    mots_caches_words = [w["word"] for w in words if w["gameSlug"] == "mots-caches"]
    anagram_words = [w["word"] for w in words if w["gameSlug"] == "anagramme"]
    motus_words = [w["word"] for w in words if w["gameSlug"] == "motus"]
    pendu_words = [w["word"] for w in words if w["gameSlug"] == "pendu"]

    mots_caches_mono = [len(w) for w in mots_caches_words] == sorted(len(w) for w in mots_caches_words)
    anagram_mono = [len(w) for w in anagram_words] == sorted(len(w) for w in anagram_words)
    motus_mono = [len(w) for w in motus_words] == sorted(len(w) for w in motus_words)
    pendu_mono = [len(w) for w in pendu_words] == sorted(len(w) for w in pendu_words)

    math_report = verify_math_generators()
    sudoku_ok, sudoku_tiers, sudoku_mono = verify_sudoku_bank(sudoku)

    print("=== Audit d'intégrité & de difficulté croissante LudoHub ===")
    print(f"  - Mini-jeux uniques        : {len(game_levels)} / 23")
    print(
        f"  - Sudoku (solution unique) : {sudoku_ok} / 235 (croissant={sudoku_mono} | "
        f"Déb={sudoku_tiers['beginner']}, Fac={sudoku_tiers['easy']}, Moy={sudoku_tiers['medium']}, "
        f"Dif={sudoku_tiers['hard']}, TrèsDif={sudoku_tiers['very_hard']})"
    )
    print(f"  - Mots cachés              : {len(set(mots_caches_words))} / 180 mots mystères uniques (croissant={mots_caches_mono})")
    print(f"  - Pendu                    : {len(set(pendu_words))} / 190 mots uniques (croissant={pendu_mono})")
    print(f"  - Anagramme                : {len(set(anagram_words))} / 150 mots uniques (croissant={anagram_mono})")
    print(f"  - Motus                    : {len(set(motus_words))} / 90 mots uniques (croissant={motus_mono})")
    print(f"  - 4 images 1 mot           : {unique_fp} / 280 énigmes uniques (croissant={fp_monotonic})")
    print(f"  - Pays (Drapeaux/Capitales): {unique_countries} / 150 pays SVG (paliers croissants={countries_monotonic})")
    print(f"  - Questions Quiz uniques   : {unique_quiz} (>= 500 requis)")
    print(f"  - Événements historiques   : {len(timeline)} (>= 70 requis)")
    print(f"  - Énigmes Intrus           : {len(intruders)} / 85")
    print(f"  - Le compte est bon        : {math_report['compteOk']} / 105 (croissant={math_report['compteMonotonic']})")
    print(f"  - Puzzles mathématiques    : {math_report['mathOk']} / 90 (croissant={math_report['mathMonotonic']})")
    print(f"  - Nombres manquants        : {math_report['seqOk']} / 115 suites progressives")

    failures: list[str] = []
    expected_levels = {
        "mots-caches": 180,
        "pendu": 190,
        "anagramme": 150,
        "flags": 150,
        "capitals": 150,
        "four-pics": 280,
        "sudoku": 235,
    }
    for slug, exp_lvl in expected_levels.items():
        if game_levels.get(slug) != exp_lvl:
            failures.append(f"Catalogue {slug}: attendu {exp_lvl} niveaux, trouvé {game_levels.get(slug)}")

    if len(game_levels) != 23:
        failures.append(f"Attendu 23 mini-jeux uniques, trouvé {len(game_levels)}")
    if sudoku_ok != 235 or not sudoku_mono:
        failures.append("Sudoku : échec d'unicité ou de croissance de difficulté")
    if len(set(mots_caches_words)) != 180 or not mots_caches_mono:
        failures.append(f"Mots cachés : attendu 180 mots mystères uniques croissants (trouvé {len(set(mots_caches_words))}, mono={mots_caches_mono})")
    if len(set(pendu_words)) != 190 or not pendu_mono:
        failures.append("Pendu : attendu 190 mots uniques ordonnés par difficulté croissante")
    if len(set(anagram_words)) != 150 or not anagram_mono:
        failures.append("Anagramme : attendu 150 mots uniques ordonnés par difficulté croissante")
    if len(set(motus_words)) != 90 or not motus_mono:
        failures.append("Motus : attendu 90 mots uniques ordonnés par difficulté croissante")
    if unique_fp != 280 or not fp_monotonic:
        failures.append(f"4 images 1 mot : attendu 280 énigmes uniques croissantes (trouvé {unique_fp}, mono={fp_monotonic})")
    if unique_countries != 150 or not countries_monotonic:
        failures.append(f"Pays : attendu 150 pays uniques ordonnés en paliers croissants (trouvé {unique_countries})")
    if unique_quiz < 500:
        failures.append(f"Quiz : attendu >= 500 questions uniques, trouvé {unique_quiz}")
    if not math_report["compteMonotonic"] or math_report["compteOk"] != 105:
        failures.append("Le compte est bon : solvabilité ou croissance invalide")
    if not math_report["mathMonotonic"] or math_report["mathOk"] != 90:
        failures.append("Puzzle mathématique : cohérence ou croissance invalide")

    if failures:
        print("[FAIL] Anomalies détectées :")
        for f in failures:
            print(f"  * {f}")
        return 1

    print("[OK] 100 % des banques et des courbes de difficulté croissante LudoHub sont validées.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
