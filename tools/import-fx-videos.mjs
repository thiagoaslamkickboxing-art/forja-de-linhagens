// Importador em lote de vídeos do Flow (.mp4) → tiras PNG em loop + registro automático no jogo e Estúdio.
// Uso: node tools/import-fx-videos.mjs  (ou npm.cmd run import:fx)
// Convenção de nome na pasta tools/fx-videos/:
//   bg_<id>.mp4     → Camada 1 (Fundo, atrás do personagem)
//   gnd_<id>.mp4    → Camada 2 (Chão, na base dos pés)
//   front_<id>.mp4  → Camada 3 (Frente, sobreposição viva)
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const VIDEO_DIR = path.join(ROOT, 'tools', 'fx-videos');
const FX_DIR = path.join(ROOT, 'public', 'img', 'fx');
const FX_JS = path.join(ROOT, 'src', 'render', 'fx.js');
const AURA_JS = path.join(ROOT, 'src', 'render', 'aura.js');
const EXTRACTOR = path.join(ROOT, 'tools', 'video-to-fx.mjs');

if (!fs.existsSync(VIDEO_DIR)) fs.mkdirSync(VIDEO_DIR, { recursive: true });

const files = fs.readdirSync(VIDEO_DIR).filter(f => /\.(mp4|webm|mov)$/i.test(f)).sort();
if (!files.length) {
  console.log('[import-fx] Nenhum vídeo encontrado em tools/fx-videos/.');
  console.log('Salve seus vídeos com prefixo bg_, gnd_ ou front_ (ex: bg_raio_arcos.mp4) e rode novamente.');
  process.exit(0);
}

function readVideoFxTable() {
  const src = fs.readFileSync(AURA_JS, 'utf8');
  const m = src.match(/const VIDEO_FX=(\{[\s\S]*?\});/);
  if (!m) return {};
  try { return new Function(`return ${m[1]};`)(); } catch { return {}; }
}

function writeVideoFxTable(map) {
  let src = fs.readFileSync(AURA_JS, 'utf8');
  const keys = Object.keys(map).sort();
  const lines = keys.map(k => {
    const v = map[k];
    return `${JSON.stringify(k)}:{layer:${JSON.stringify(v.layer)},sch:${JSON.stringify(v.sch || guessSchool(k))},key:${JSON.stringify(v.key)},label:${JSON.stringify(v.label)},frames:${v.frames},fps:${v.fps},add:${v.add ? 1 : 0}}`;
  });
  const body = lines.length ? '\n  ' + lines.join(',\n  ') + '\n' : '\n';
  src = src.replace(/const VIDEO_FX=\{[\s\S]*?\};/, `const VIDEO_FX={${body}};`);
  fs.writeFileSync(AURA_JS, src, 'utf8');
}

function ensureFxArtEntry(fxKey, relPath, add) {
  let src = fs.readFileSync(FX_JS, 'utf8');
  const re = new RegExp(`\\b${fxKey}\\s*:\\s*\\{[^}]*\\}`);
  const entry = add ? `${fxKey}:{src:${JSON.stringify(relPath)},add:1}` : `${fxKey}:{src:${JSON.stringify(relPath)}}`;
  if (re.test(src)) {
    src = src.replace(re, entry);
  } else {
    src = src.replace(/\n\};\s*$/, `,\n  ${entry}\n};\n`);
  }
  fs.writeFileSync(FX_JS, src, 'utf8');
}

// Escola do efeito (filtro do Estúdio), pelo nome do arquivo; X = misto/outros. Corrija à mão em VIDEO_FX se errar.
const SCH_WORDS = [
  ['S', /sombr|abismo|necro|alma|esquelet|espectr|corvo|eclipse|vampir|runa/],
  ['T', /areia|pedra|sismic|terra|rocha/],
  ['F', /fogo|chama|brasa|lava|magma|fenix|inferno|cinza|vulcao/],
  ['G', /gelo|gelid|neve|nevasca|geada|crista|aurora|frio|glacial/],
  ['L', /luz|divin|sagrad|halo_run|estrela|dourad|solar|sol_|supernova|anjo/],
  ['N', /floresta|folha|flor|raiz|esporo|veneno|praga|mariposa|planta/],
  ['R', /raio|trovao|tempestade|eletric|plasma|relampago/],
  ['W', /vento|ar_|tornado|vapor|nuvem_leve/]
];
function guessSchool(id) {
  for (const [s, re] of SCH_WORDS) if (re.test(id)) return s;
  return 'X';
}

function niceLabel(layer, slug) {
  const words = slug.split('_').filter(Boolean).map(w => w[0].toUpperCase() + w.slice(1)).join(' ');
  return `${words} (vídeo)`;
}

const forceAll = process.argv.includes('--force');
const videoFx = readVideoFxTable();
let okCount = 0;

for (const file of files) {
  const m = file.match(/^(bg|gnd|front)_([a-zA-Z0-9_]+)\.(mp4|webm|mov)$/i);
  if (!m) {
    console.warn(`[import-fx] Ignorado (use prefixo bg_, gnd_ ou front_): ${file}`);
    continue;
  }
  const layer = m[1].toLowerCase();
  const slug = m[2].toLowerCase();
  const fxKey = `${layer}_v_${slug}`;
  const outName = `fx_${fxKey}.png`;
  const outPath = path.join(FX_DIR, outName);
  const inPath = path.join(VIDEO_DIR, file);
  const size = layer === 'front' ? 144 : 160;

  if (!forceAll && fs.existsSync(outPath) && videoFx[`v_${slug}`] && fs.statSync(outPath).mtimeMs >= fs.statSync(inPath).mtimeMs) {
    console.log(`[import-fx] Pulando (já atualizado): ${outName}`);
    continue;
  }

  console.log(`[import-fx] Extraindo ${file} → ${outName}...`);
  const stdout = execFileSync(process.execPath, [EXTRACTOR, inPath, outPath, '--frames=18', `--size=${size}`], { encoding: 'utf8' });
  const info = JSON.parse(stdout.trim().split('\n').pop());
  const add = info.detectedBg === 'black';

  ensureFxArtEntry(fxKey, `img/fx/${outName}`, add);
  videoFx[`v_${slug}`] = {
    layer,
    sch: videoFx[`v_${slug}`]?.sch || guessSchool(slug),
    key: fxKey,
    label: niceLabel(layer, slug),
    frames: info.frames,
    fps: 14,
    add: add ? 1 : 0
  };
  okCount++;
  console.log(`  ✓ ${outName} (${info.frames} frames ${info.frameRes}, fundo=${info.detectedBg}, add=${add ? 1 : 0})`);
}

writeVideoFxTable(videoFx);
console.log(`[import-fx] Concluído! ${okCount} vídeo(s) importado(s) e registrados em fx.js e aura.js.`);
