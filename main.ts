// Emberfall Archive — make.fun deliverable entry point.
// Copies game/ and screenshots/ into the output directory and writes
// dossier.json there, using the vendored buildDossier helper.
// Node 22, standard library only. The output directory itself is never
// removed (the grader mounts it); only its contents are refreshed.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outDir, { recursive: true });

// Clear previous contents (but never the directory itself).
for (const name of readdirSync(outDir)) {
  rmSync(join(outDir, name), { recursive: true, force: true });
}

for (const part of ['game', 'screenshots']) {
  const src = join(here, part);
  if (!existsSync(src)) throw new Error(`missing ${part}/ next to main.ts`);
  cpSync(src, join(outDir, part), { recursive: true });
}

const dossier = buildDossier(here, {
  text_max_bytes: 262144,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 64,
  game_max_bytes: 1048576,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);

// Best-effort relative copy for local runs; the grader's / is read-only.
try {
  writeFileSync(join(process.cwd(), 'dossier.json'), dossier);
} catch {
  // ignore: /output already holds the real dossier
}

console.log(`Emberfall Archive delivered to ${outDir} (dossier ${dossier.length} bytes)`);
