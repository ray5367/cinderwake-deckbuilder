// CINDERWAKE — 72 cards · 36 foes · 12 bosses · 15 floors · 48 relics ·
// 24 events · 48 medals · 6 modes · 3 heroes. A roguelike deckbuilder
// entry (Node 22, standard library only): the game is this directory's
// game/ folder, plain static files a desktop browser loads offline
// (game/index.html and its ES modules, no library, no network request),
// and this program hands it in: it copies game/ and screenshots/ to
// /output and writes /output/dossier.json with the vendored make.fun
// library, the summary the judge reads.
//
// ONE RULE: EVERY CARD YOU BURN MAKES THE NEXT ONE HIT HARDER. Burned
// cards feed Ember stacks; every attack hits +1 per Ember. Climb a
// branching map of 15 floors — battles, elites, shops, rests, events,
// treasure — draft rewards, collect relics, kill the floor-15 boss.
//
// Serve locally with `node serve.ts`, open http://localhost:8080.
// Outside the grader: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const preflight: string[] = [];
if (!existsSync(join(here, 'game', 'index.html'))) preflight.push('game/index.html is missing');
if (!existsSync(join(here, 'vendor', 'makefun-game.ts'))) preflight.push('vendor/makefun-game.ts is missing');
const shots = existsSync(join(here, 'screenshots'))
  ? readdirSync(join(here, 'screenshots')).filter((n) => !n.startsWith('.'))
  : [];
if (shots.length < 3 || shots.length > 4) preflight.push(`screenshots/ holds ${shots.length} images (3 or 4 required)`);
if (preflight.length > 0) {
  console.error('main.ts: pre-flight failed:\n' + preflight.map((l) => `  ${l}`).join('\n'));
  process.exit(1);
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's caps: at most 4 screenshots of 256 KiB, game/ at most 993
// entries and 48 MiB, paths at most 1000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log(`CINDERWAKE handed in: game/ + ${shots.length} screenshots + dossier.json -> ${out}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: dossier rejected: ${err.message}`);
    process.exit(1);
  }
  throw err;
}
