// Turkey Run entrypoint (Node 22, standard library only).
//
// The grader runs this program twice in a fresh container: the repository
// is mounted read-only beside this file, and /output is writable. The
// program copies the playable game and its screenshots into the output
// directory and writes dossier.json — the summary the judge reads — using
// the vendored make.fun library. It never deletes anything, and it writes
// the same bytes on every run, so the two grading runs agree.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output and
// MAKEFUN_INPUT_DIR stands in for the repository root:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

// The dossier caps are the gate's own limits (see the kit's RULES.txt):
// the text budget, at most 4 screenshots of at most 256 KiB, and the
// game/ caps the scorer enforces. Keeping them here keeps a too-big
// screenshot or game from ever reaching the judge.
const DOSSIER_OPTIONS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function handIn(sourceRoot, outputDir) {
  // Create the output directory if it is missing; never remove it or
  // anything inside it that this program did not just write.
  mkdirSync(outputDir, { recursive: true });

  const gameSource = join(sourceRoot, 'game');
  const shotsSource = join(sourceRoot, 'screenshots');
  const gameOut = join(outputDir, 'game');
  const shotsOut = join(outputDir, 'screenshots');

  cpSync(gameSource, gameOut, { recursive: true });
  mkdirSync(shotsOut, { recursive: true });
  if (existsSync(shotsSource)) {
    cpSync(shotsSource, shotsOut, { recursive: true });
  }

  const dossier = buildDossier(outputDir, DOSSIER_OPTIONS);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
}

const repoRoot = process.env.MAKEFUN_INPUT_DIR
  ? resolve(process.env.MAKEFUN_INPUT_DIR)
  : fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

handIn(repoRoot, outputDir);
console.log(`turkey-run-game-01 handed in: ${repoRoot} -> ${outputDir}`);
