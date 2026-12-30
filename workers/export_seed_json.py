"""
Exporte les banques de contenus vérifiées directement depuis frontend/src/data/*.ts
vers api/data/ludohub_seed.json pour alimenter Symfony (`bin/console app:seed-ludohub`).
"""
from __future__ import annotations

import json
import subprocess
import sys
from config import API_DIR, ROOT_DIR

EXPORTER_JS = r"""
import fs from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import path from 'node:path';
import vm from 'node:vm';

const root = process.argv[1];
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');

function stripTs(src) {
  return stripTypeScriptTypes(src)
    .replace(/^import\s+.*?;\s*$/gm, '')
    .replace(/\bexport\s+(const|function|let|var)\b/g, '$1');
}

const prngJs = `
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

const countriesJs = stripTs(read('frontend/src/data/countriesBank.ts'));
const quizJs = stripTs(read('frontend/src/data/quizBank.ts')).replace(
  /\(sec:\s*string,\s*cat:\s*string,\s*q:\s*string,\s*correct:\s*string,\s*pool:\s*string\[\],\s*expl:\s*string\)/g,
  '(sec, cat, q, correct, pool, expl)'
);
const cultureJs = stripTs(read('frontend/src/data/cultureLogicBank.ts'));
const wordsJs = stripTs(read('frontend/src/data/wordsBank.ts'));
const sudokuJs = stripTs(read('frontend/src/data/sudokuBank.ts'));

const fullCode = [
  prngJs,
  countriesJs,
  quizJs,
  cultureJs,
  wordsJs,
  sudokuJs,
  `globalThis.__EXPORT = {
    CODED_STARTERS,
    MOTS_CACHES_CATALOG,
    ANAGRAM_LEVELS,
    MOTUS_LEVELS,
    PENDU_LEVELS,
    COUNTRIES_DB,
    QUIZ_BANK,
    TIMELINE_EVENTS,
    INTRUS_LEVELS,
    FOUR_PICS_LEVELS,
    SUDOKU_LEVELS,
  };`
].join('\n');

const ctx = { Math, Set, Array, Object, String, Number, Map, JSON };
vm.createContext(ctx);
vm.runInContext(fullCode, ctx);
const exp = ctx.__EXPORT;

const catalogSrc = read('frontend/src/data/gamesCatalog.ts');
const games = [];
const gameRegex = /slug:\s*'([^']+)',\s*name:\s*(?:'([^']+)'|"([^"]+)"),\s*category:\s*'([^']+)',[\s\S]*?totalLevels:\s*(\d+)/g;
let m;
while ((m = gameRegex.exec(catalogSrc)) !== null) {
  games.push({
    slug: m[1],
    name: m[2] || m[3],
    category: m[4],
    totalLevels: Number(m[5]),
  });
}

const payload = {
  games,
  countries: exp.COUNTRIES_DB.map(([iso, name, capital, continent, tier, flag]) => ({
    iso, name, capital, continent, tier, flag,
  })),
  quiz: exp.QUIZ_BANK,
  timeline: exp.TIMELINE_EVENTS,
  intruders: exp.INTRUS_LEVELS.map(([theme, intruder, others, explanation]) => ({
    theme, intruder, others, exp: explanation,
  })),
  fourPics: exp.FOUR_PICS_LEVELS,
  crosswords: exp.CODED_STARTERS,
  words: [
    ...exp.MOTS_CACHES_CATALOG.map((x) => ({ gameSlug: 'mots-caches', level: x.level, word: x.mystery, category: x.theme })),
    ...exp.ANAGRAM_LEVELS.map((x, idx) => ({ gameSlug: 'anagramme', level: idx + 1, word: x.w, hint: x.hint })),
    ...exp.MOTUS_LEVELS.map((x, idx) => ({ gameSlug: 'motus', level: idx + 1, word: x.w, hint: x.hint })),
    ...exp.PENDU_LEVELS.map((x, idx) => ({ gameSlug: 'pendu', level: idx + 1, word: x.w, category: x.t })),
  ],
  sudoku: exp.SUDOKU_LEVELS,
};

console.log(JSON.stringify(payload));
"""


def main() -> int:
    proc = subprocess.run(
        ["node", "--input-type=module", "-e", EXPORTER_JS, str(ROOT_DIR)],
        capture_output=True,
        text=True,
        check=False,
    )
    if proc.returncode != 0:
        print("[ERROR] Échec export Node :", proc.stderr)
        return 1

    data = json.loads(proc.stdout)
    out_dir = API_DIR / "data"
    out_dir.mkdir(parents=True, exist_ok=True)
    out_path = out_dir / "ludohub_seed.json"
    out_path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")

    print(
        f"[OK] Exporté {out_path} : "
        f"{len(data['games'])} jeux, {len(data['sudoku'])} grilles Sudoku, "
        f"{len(data['countries'])} pays, {len(data['quiz'])} questions Quiz, "
        f"{len(data['timeline'])} événements, {len(data['intruders'])} intrus, "
        f"{len(data['fourPics'])} 4-images, {len(data['words'])} mots."
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
