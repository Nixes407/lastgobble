// Hands in LAST GOBBLE: the offline game plus the four named Playwright frames.
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const shots: { name: string }[] = JSON.parse(readFileSync(join(here, 'shots.json'), 'utf8'));

mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
for (const { name } of shots) {
  cpSync(join(here, 'screenshots', name), join(out, 'screenshots', name));
}

writeFileSync(join(out, 'dossier.json'), buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
}));
