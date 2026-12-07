// The hand-in program for "The Lantern Keeper's Hut" (Node 22,
// standard library only). It copies this repository's game/ and
// screenshots/ from beside this file into /output — or into
// MAKEFUN_OUTPUT_DIR when run outside the grader — and writes
// /output/dossier.json with the kit's vendored library, so the
// judge reads exactly the files the browser plays.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps, from the kit's RULES.txt: the text budget
// shapes the dossier's bytes; the rest refuse an entry the scorer
// would refuse, so a local run fails loudly instead of the grader.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log(`handed in: ${out}/game, ${out}/screenshots, ${out}/dossier.json`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`dossier refused: ${err.message}`);
  for (const problem of listProblems(out)) console.error(`  ${problem}`);
  process.exitCode = 1;
}

// A short, local-only diagnosis for a refusal: what the tree holds
// against the caps, so the fix is visible before submitting.
function listProblems(dir: string): string[] {
  const found: string[] = [];
  const walk = (root: string, rel: string): { path: string; bytes: number }[] => {
    const entries: { path: string; bytes: number }[] = [];
    let items: ReturnType<typeof readdirSync>;
    try {
      items = readdirSync(join(root, rel), { withFileTypes: true });
    } catch {
      return entries;
    }
    for (const item of items) {
      const path = rel ? `${rel}/${item.name}` : item.name;
      const full = join(root, path);
      if (item.isDirectory()) entries.push(...walk(root, path));
      else if (item.isFile()) entries.push({ path, bytes: lstatSync(full).size });
      else found.push(`${path} is not a plain file`);
    }
    return entries;
  };

  const gameDir = join(dir, 'game');
  if (!existsSync(join(gameDir, 'index.html'))) found.push('game/index.html is missing');
  const gameFiles = existsSync(gameDir) ? walk(dir, 'game') : [];
  const shots = existsSync(join(dir, 'screenshots')) ? walk(dir, 'screenshots') : [];
  const countEntries = (root: string): number => {
    let n = 0;
    const stack = [root];
    while (stack.length > 0) {
      const d = stack.pop()!;
      for (const e of readdirSync(d, { withFileTypes: true })) {
        n++;
        if (e.isDirectory()) stack.push(join(d, e.name));
      }
    }
    return n;
  };
  if (existsSync(gameDir)) {
    const entries = countEntries(gameDir);
    if (entries > 993) found.push(`game/ holds ${entries} files and directories (max 993)`);
    const bytes = gameFiles.reduce((sum, f) => sum + f.bytes, 0);
    if (bytes > 50331648) found.push(`game/ holds ${bytes} bytes (max 50331648)`);
    for (const f of gameFiles) {
      if (Buffer.byteLength(f.path) > 1000) found.push(`game/${f.path} is over 1000 bytes as a path`);
    }
    const index = gameFiles.find((f) => f.path === 'index.html');
    if (index && index.bytes > 1048576) found.push(`game/index.html is ${index.bytes} bytes (max 1048576)`);
  }
  if (shots.length > 4) found.push(`screenshots/ holds ${shots.length} images (max 4)`);
  for (const s of shots) {
    if (s.bytes > 262144) found.push(`screenshots/${s.path} is ${s.bytes} bytes (max 262144)`);
  }
  return found;
}
