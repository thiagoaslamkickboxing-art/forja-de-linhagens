// Gera dist/asset-manifest.json e dist/service-worker.js no fim do build (substitui o generate-assets.ps1).
// Regras de pacote copiadas do generate-assets.ps1:
//  - Essencial: index.html, scripts/CSS (assets/*), manifest, fonts/, sfx/, audio/, img/fx, img/icon-*, img/menu_bg,
//    img/fundos/menu_*, fundos do Reino 1 (forest), m_titulo/m_menu e demais imagens sem sufixo de raridade.
//  - Completo: artes de raridade (*_C|_R|_E|_L), vídeos, demais músicas, fundos dos Reinos 2–6 (com "realm").
// Formato idêntico ao antigo: { version, generatedAt, totals{...}, files:[{path,size,hash,pack[,realm]}] }.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { applyToDist } from './spirits-webp.mjs';

const SCAN_DIRS = ['fonts', 'img', 'music', 'videos', 'video', 'sfx', 'audio', 'vendor']; // vendor/: PixiJS (camada de efeitos), pacote Essencial
const ALLOWED = new Set(['.html', '.css', '.woff2', '.js', '.mjs', '.json', '.webmanifest', '.png', '.jpg', '.jpeg', '.webp', '.svg', '.mp4', '.webm', '.m4a', '.mp3', '.ogg', '.wav']);
const shortHash = buf => crypto.createHash('sha256').update(buf).digest('hex').slice(0, 8);

// Heróis marcados em CLEAN_ART (src/render/aura.js) entram no Essencial (inApk: true) para que o APK use as artes limpas direto sem cair no cache antigo do site.
const CLEAN_IDS = (() => {
  const s = new Set();
  try {
    const src = fs.readFileSync(path.resolve(process.cwd(), 'src/render/aura.js'), 'utf8');
    const m = src.match(/const CLEAN_ART=\{([\s\S]*?)\};/);
    if (m) for (const k of m[1].matchAll(/([a-zA-Z0-9_]+)\s*:\s*1/g)) s.add(k[1]);
  } catch {}
  return s;
})();

function classify(rel, core) {
  if (core.has(rel)) return { pack: 'essential' };
  // Atenção: a regra _[CREL] é sensível a maiúsculas para não mandar inimigos (img/e_l.png, img/e_r.png) para o Completo (corrigido em 09/12/2026).
  if (/^(fonts|css|sfx|audio)\//i.test(rel)) return { pack: 'essential' };
  if (/^music\//i.test(rel)) return { pack: /^music\/(m_titulo|m_menu)\.m4a$/i.test(rel) ? 'essential' : 'complete' };
  // v_solD: o tutorial mostra a prévia do Deus do Sol logo na primeira partida, antes de qualquer download (10/12/2026)
  if (/^(videos|video)\//i.test(rel)) return { pack: /^videos\/v_solD\.mp4$/.test(rel) ? 'essential' : 'complete' };
  const bg = /^img\/fundos\/(bg|map)_([a-z]+)\.(jpg|jpeg|png|webp)$/i.exec(rel);
  if (bg) return { pack: bg[2].toLowerCase() === 'forest' ? 'essential' : 'complete', realm: bg[2] };
  const foe = /^img\/e_(swamp|sand|snow|lava|abyss)_[a-z_]+\.(png|jpg|webp)$/i.exec(rel);
  if (foe) { const th = foe[1].toLowerCase(); return { pack: th === 'swamp' ? 'essential' : 'complete', realm: th }; }
  if (/^img\/fundos\/menu_/i.test(rel)) return { pack: 'essential' };
  // Cidadela = tela principal: vai no APK (Essencial). Só a Torre (Fase 2, ainda escondida) fica no Completo.
  if (/^img\/cid\//i.test(rel)) return { pack: /^img\/cid\/torre_/i.test(rel) ? 'complete' : 'essential' };
  if (/^img\/menu_bg\./i.test(rel) || /^img\/icon-/i.test(rel) || /^img\/fx\//i.test(rel)) return { pack: 'essential' };
  const rarM = /^img\/([a-zA-Z0-9_]+)_[CREL]\.(png|jpg|webp)$/.exec(rel);
  if (rarM) return { pack: CLEAN_IDS.has(rarM[1]) ? 'essential' : 'complete' };
  return { pack: 'essential' };
}

function walk(dir, base, out) {
  if (!fs.existsSync(dir)) return;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, base, out);
    else out.push(path.relative(base, p).split(path.sep).join('/'));
  }
}

// dir = pasta servida (dist/ no build, public/ no dev); core = arquivos do núcleo relativos a dir
export function buildManifest(dir, coreList) {
  const core = new Set(coreList);
  const entries = [];
  const add = (rel) => {
    const full = path.join(dir, rel);
    const buf = fs.readFileSync(full);
    const c = classify(rel, core);
    const o = { path: rel, size: buf.length, hash: shortHash(buf), pack: c.pack };
    if (c.realm) o.realm = c.realm;
    entries.push(o);
  };
  for (const rel of coreList) if (fs.existsSync(path.join(dir, rel))) add(rel);
  for (const d of SCAN_DIRS) {
    const files = []; walk(path.join(dir, d), dir, files);
    for (const rel of files.sort()) {
      if (!ALLOWED.has(path.extname(rel).toLowerCase())) continue;
      if (/^music\//i.test(rel) && !/^music\/(m_|j_)[a-z]+\.m4a$/i.test(rel)) continue; // ignora faixas extras
      if (core.has(rel)) continue;
      if (EXCLUDE_FROM_DIST.some(e => rel.startsWith(e + '/'))) continue; // dev: mesma regra do build
      add(rel);
    }
  }
  const coll = new Intl.Collator('en', { sensitivity: 'base' });
  entries.sort((a, b) => coll.compare(a.path, b.path) || (a.path < b.path ? -1 : 1));
  const ess = entries.filter(f => f.pack === 'essential'), cmp = entries.filter(f => f.pack === 'complete');
  const sum = a => a.reduce((s, f) => s + f.size, 0);
  const verHash = crypto.createHash('sha256').update(entries.map(f => `${f.path}:${f.hash}`).join('\n')).digest('hex').slice(0, 6);
  const now = new Date();
  const date = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')}`;
  return {
    version: `${date}-${verHash}`,
    generatedAt: now.toISOString().replace(/\.\d{3}Z$/, 'Z'),
    totals: { essentialCount: ess.length, essentialBytes: sum(ess), completeCount: cmp.length, completeBytes: sum(cmp), totalCount: entries.length, totalBytes: sum(entries) },
    files: entries,
  };
}

// Núcleo do build: index.html, tudo em assets/ (JS/CSS com hash) e o manifest PWA
export function coreFilesOf(dist) {
  const a = fs.existsSync(path.join(dist, 'assets')) ? fs.readdirSync(path.join(dist, 'assets')).filter(f => /\.(js|css)$/.test(f)).sort().map(f => 'assets/' + f) : [];
  return ['index.html', ...a, 'manifest.webmanifest'];
}

const UI_EXTS = new Set(['.png', '.webp', '.jpg', '.jpeg']);

// Gera o conteúdo de img/ui/manifest.js com o mapa de arquivos existentes em <dir>/img/ui/
export function buildUiArtManifestJs(dir) {
  const uiDir = path.join(dir, 'img', 'ui');
  const map = {};
  if (fs.existsSync(uiDir)) {
    for (const e of fs.readdirSync(uiDir, { withFileTypes: true })) {
      if (!e.isFile()) continue;
      if (!UI_EXTS.has(path.extname(e.name).toLowerCase())) continue;
      map[e.name] = 1;
    }
  }
  const sorted = Object.fromEntries(Object.keys(map).sort().map(k => [k, 1]));
  return `// Gerado automaticamente pelo build (build/gen-assets.mjs) — não editar à mão.\nwindow.UIART_FILES=${JSON.stringify(sorted)};\n`;
}

export function writeServiceWorker(dist, templateFile, manifest) {
  const assets = coreFilesOf(dist).filter(f => f.startsWith('assets/'));
  const core = ['./', './index.html', ...assets.map(f => './' + f),
    './img/ui/ui_canto.png', './img/ui/ui_divisor.png', './img/ui/ui_gema.png', './img/ui/ui_moeda.png', './img/ui/ui_titulo.png',
    './img/ui/manifest.js', './img/anim/manifest.js', './manifest.webmanifest'];
  for (const c of core) if (c !== './' && !fs.existsSync(path.join(dist, c))) throw new Error(`[gen-assets] SW: ${c} não existe em dist/`);
  const ver = 'forja-de-linhagens-' + manifest.version.split('-').pop() + '-' + shortHash(assets.join('|')).slice(0, 6);
  let sw = fs.readFileSync(templateFile, 'utf8');
  if (!sw.includes('__CACHE_VERSION__') || !sw.includes('__CORE_ASSETS__')) throw new Error('[gen-assets] template do SW sem marcadores');
  sw = sw.replace('__CACHE_VERSION__', JSON.stringify(ver)).replace('__CORE_ASSETS__', JSON.stringify(core, null, 2).replace(/\n/g, '\n'));
  fs.writeFileSync(path.join(dist, 'service-worker.js'), sw);
  return ver;
}

// Pastas de public/ que não vão para o site nem para o app (artes brutas, antes do recorte).
const EXCLUDE_FROM_DIST = ['img/novas'];

// Modo app (vite build --mode app, para o Capacitor): o APK leva só o Essencial.
// Os arquivos do Completo saem do dist/ e ficam marcados no manifest; o app os baixa do site
// (interceptador nativo em android/.../ForjaWebViewClient.java). Sem service worker no app.
function applyAppMode(dist, mf) {
  let removed = 0, removedBytes = 0;
  for (const f of mf.files) {
    if (f.pack === 'essential') { f.inApk = 1; continue; }
    const full = path.join(dist, f.path);
    if (fs.existsSync(full)) { fs.rmSync(full); removed++; removedBytes += f.size; }
  }
  return { removed, removedBytes };
}

// Plugin do Vite
export default function genAssets({ swTemplate }) {
  let root = process.cwd(), outDir = 'dist', publicDir = 'public', isBuild = false, isApp = false, devManifest = null;
  return {
    name: 'forja-gen-assets',
    apply: () => true,
    configResolved(c) { root = c.root; outDir = path.resolve(root, c.build.outDir); publicDir = c.publicDir; isBuild = c.command === 'build'; isApp = c.mode === 'app'; },
    configureServer(server) {
      // dev: img/ui/manifest.js gerado dinamicamente a partir de public/img/ui/
      server.middlewares.use((req, res, next) => {
        const u = (req.url || '').split('?')[0];
        if (u === '/img/ui/manifest.js') {
          res.setHeader('Content-Type', 'text/javascript; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store');
          res.end(buildUiArtManifestJs(publicDir));
          return;
        }
        if (u !== '/asset-manifest.json') return next();
        if (!devManifest) devManifest = buildManifest(publicDir, ['manifest.webmanifest']);
        res.setHeader('Content-Type', 'application/json'); res.setHeader('Cache-Control', 'no-store');
        res.end(JSON.stringify(devManifest));
      });
    },
    closeBundle: {
      order: 'post',
      sequential: true,
      async handler() {
        if (!isBuild) return;
        for (const rel of EXCLUDE_FROM_DIST) fs.rmSync(path.join(outDir, rel), { recursive: true, force: true });
        // spirits: o WebP em dia substitui o PNG (build/spirits-webp.mjs)
        const sw = await applyToDist(root, outDir);
        console.log(`\n[forja] spirits em WebP: ${sw.swapped} (${sw.rebuilt} refeitos no build), ${sw.keptPng} em PNG · -${(sw.saved / 1048576).toFixed(1)} MB`);
        const uiDir = path.join(outDir, 'img', 'ui');
        fs.mkdirSync(uiDir, { recursive: true });
        fs.writeFileSync(path.join(uiDir, 'manifest.js'), buildUiArtManifestJs(outDir));
        const mf = buildManifest(outDir, coreFilesOf(outDir));
        const mb = b => (b / 1048576).toFixed(2) + ' MB';
        if (isApp) {
          const r = applyAppMode(outDir, mf);
          fs.writeFileSync(path.join(outDir, 'asset-manifest.json'), JSON.stringify(mf));
          console.log(`\n[forja] modo app ${mf.version}: APK com essencial ${mf.totals.essentialCount} arquivos (${mb(mf.totals.essentialBytes)}); completo fora do APK: ${r.removed} arquivos (${mb(r.removedBytes)}) · sem service worker`);
          return;
        }
        fs.writeFileSync(path.join(outDir, 'asset-manifest.json'), JSON.stringify(mf));
        const ver = writeServiceWorker(outDir, path.resolve(root, swTemplate), mf);
        console.log(`\n[forja] asset-manifest ${mf.version}: essencial ${mf.totals.essentialCount} arquivos (${mb(mf.totals.essentialBytes)}), completo +${mf.totals.completeCount} (+${mb(mf.totals.completeBytes)}) · service-worker ${ver}`);
      },
    },
  };
}
