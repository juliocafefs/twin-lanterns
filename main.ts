// Twin Lanterns entry point (Node 22, standard library only).
// The game itself is the static site under game/ — plain HTML/CSS/ES modules
// that a desktop browser plays offline with no network requests. This program
// hands it in: it copies game/ and screenshots/ beside this file into the
// output directory (/output in the grader, MAKEFUN_OUTPUT_DIR elsewhere) and
// writes dossier.json with the vendored make.fun library, refusing loudly if
// anything would break the dossier caps.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { closeSync, lstatSync, openSync, readdirSync, readSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError } from './vendor/makefun-game.ts';
import { GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('Twin Lanterns dossier written to', join(out, 'dossier.json'));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(refusalReport(out, 'game', caps, err));
  process.exitCode = 1;
}

// Report every refusal buildDossier would make, not just the first, so a local
// run shows all the caps an entry is over at once.
function refusalReport(dir: string, root: string, caps: DossierCaps, first: DossierError): string {
  const lines = [`dossier refused: ${first.message}`];
  const shotsDir = join(dir, 'screenshots');
  if (existsSync(shotsDir)) {
    const shots = readdirSync(shotsDir).filter(n => /\.(png|jpe?g)$/i.test(n));
    if (shots.length > (caps.screenshots?.max ?? DOSSIER_MAX_IMAGES)) {
      lines.push(`screenshots: ${shots.length} images, cap ${caps.screenshots?.max ?? DOSSIER_MAX_IMAGES}`);
    }
    for (const name of shots) {
      const p = join(shotsDir, name);
      const size = lstatSync(p).size;
      const cap = caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES;
      if (size > cap) lines.push(`screenshots/${name}: ${size} bytes, cap ${cap}`);
      const fd = openSync(p, 'r'); const head = Buffer.alloc(8);
      readSync(fd, head, 0, 8, 0); closeSync(fd);
      const isPng = head[0] === 0x89 && head[1] === 0x50;
      const isJpeg = head[0] === 0xff && head[1] === 0xd8;
      if (!isPng && !isJpeg) lines.push(`screenshots/${name}: not a PNG or JPEG`);
    }
  }
  const indexHtml = join(dir, root, 'index.html');
  if (existsSync(indexHtml) && lstatSync(indexHtml).size > INDEX_HTML_MAX_BYTES) {
    lines.push(`${root}/index.html over ${INDEX_HTML_MAX_BYTES} bytes`);
  }
  let files = 0, bytes = 0;
  const walk = (d: string, rel: string) => {
    for (const name of readdirSync(d)) {
      const p = join(d, name), r = rel ? `${rel}/${name}` : name;
      if (Buffer.byteLength(r) > (caps.game_path_max_bytes ?? GAME_PATH_MAX_BYTES)) {
        lines.push(`path too long: ${r}`);
      }
      const st = lstatSync(p);
      if (st.isDirectory()) walk(p, r);
      else { files++; bytes += st.size; }
    }
  };
  if (existsSync(join(dir, root))) walk(join(dir, root), '');
  if (files > (caps.game_max_files ?? Infinity)) lines.push(`game files: ${files}, cap ${caps.game_max_files}`);
  if (bytes > (caps.game_max_bytes ?? Infinity)) lines.push(`game bytes: ${bytes}, cap ${caps.game_max_bytes}`);
  return lines.join('\n');
}
