// Spirits dos heróis em WebP (13/12/2026): o PNG em public/img/ continua sendo o original de edição
// (Estúdio, recorte); ao lado dele fica <nome>.webp, ~80% menor, que é o que o jogo carrega.
// public/img/spirits-webp.json guarda o hash do PNG de que cada WebP saiu: se o PNG mudar e o WebP
// não for refeito, o build não confia nele (refaz com o sharp ou publica o PNG).
// Usado por: tools/spirits-webp.mjs (conversão manual), build/gen-assets.mjs (build) e tools/sprite-studio.mjs (ao salvar).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';

export const WEBP_OPTS = { quality: 90, alphaQuality: 100, effort: 5, smartSubsample: true };
export const INDEX_NAME = 'spirits-webp.json';
const hash = buf => crypto.createHash('sha256').update(buf).digest('hex').slice(0, 12);

// Ids dos heróis: primeira coluna de cada linha do ROSTER (src/data/heroes.js)
export function heroIds(root) {
  const src = fs.readFileSync(path.join(root, 'src/data/heroes.js'), 'utf8');
  const a = src.indexOf('const ROSTER=['), b = src.indexOf('];', a);
  const ids = new Set();
  for (const m of src.slice(a, b).matchAll(/^\s*\["([A-Za-z0-9]+)",/gm)) ids.add(m[1]);
  return ids;
}

// Spirits em <imgDir>: <id>.png e <id>_C|R|E|L.png de heróis do ROSTER (inimigos, lacaios e retratos ficam de fora)
export function spiritPngs(imgDir, ids) {
  if (!fs.existsSync(imgDir)) return [];
  return fs.readdirSync(imgDir).filter(f => {
    const m = /^([A-Za-z0-9]+?)(_[CREL])?\.png$/.exec(f);
    return m && ids.has(m[1]);
  }).sort();
}

export function readIndex(imgDir) {
  try { return JSON.parse(fs.readFileSync(path.join(imgDir, INDEX_NAME), 'utf8')); } catch { return {}; }
}
export function writeIndex(imgDir, idx) {
  const sorted = Object.fromEntries(Object.keys(idx).sort().map(k => [k, idx[k]]));
  fs.writeFileSync(path.join(imgDir, INDEX_NAME), JSON.stringify(sorted, null, 0).replace(/,"/g, ',\n"') + '\n');
}

// sharp vem com o wrangler (miniflare); sem ele, devolve null e quem chama decide o que fazer
let sharpMod;
export function loadSharp(root) {
  if (sharpMod !== undefined) return sharpMod;
  try { sharpMod = createRequire(path.join(root, 'package.json'))('sharp'); } catch { sharpMod = null; }
  return sharpMod;
}

export function pngHash(file) { return hash(fs.readFileSync(file)); }

// Converte um PNG no WebP vizinho e devolve o hash do PNG (ou null sem sharp)
export async function convertOne(root, pngFile, outWebp) {
  const sharp = loadSharp(root);
  if (!sharp) return null;
  const buf = fs.readFileSync(pngFile);
  const out = await sharp(buf).webp(WEBP_OPTS).toBuffer();
  fs.writeFileSync(outWebp || pngFile.replace(/\.png$/, '.webp'), out);
  return hash(buf);
}

// WebP em dia com o PNG?
export function isFresh(imgDir, name, idx) {
  const png = path.join(imgDir, name), webp = png.replace(/\.png$/, '.webp');
  return fs.existsSync(webp) && idx[name] && idx[name] === pngHash(png);
}

// Converte o que faltar ou estiver velho em public/img (force: refaz tudo). Devolve contagens.
export async function syncSpirits(root, { force = false, names = null, log = () => {} } = {}) {
  const imgDir = path.join(root, 'public/img');
  const ids = heroIds(root);
  const all = spiritPngs(imgDir, ids);
  const list = names ? all.filter(n => names.includes(n)) : all;
  const idx = readIndex(imgDir);
  let made = 0, kept = 0, pngBytes = 0, webpBytes = 0;
  if (!loadSharp(root)) throw new Error('sharp indisponível: rode npm install');
  for (const name of list) {
    const png = path.join(imgDir, name);
    if (!force && isFresh(imgDir, name, idx)) kept++;
    else { idx[name] = await convertOne(root, png); made++; log(name); }
    pngBytes += fs.statSync(png).size; webpBytes += fs.statSync(png.replace(/\.png$/, '.webp')).size;
  }
  // tira do índice spirits que não existem mais
  if (!names) for (const k of Object.keys(idx)) if (!all.includes(k)) delete idx[k];
  writeIndex(imgDir, idx);
  return { total: list.length, made, kept, pngBytes, webpBytes };
}

// Build: em <dist>/img, publica o WebP no lugar do PNG quando ele está em dia; WebP velho é refeito
// (se houver sharp) ou retirado, e aí fica o PNG. O índice não vai para o site.
export async function applyToDist(root, distDir, log = console.warn) {
  const imgDir = path.join(distDir, 'img');
  const idx = readIndex(imgDir);
  fs.rmSync(path.join(imgDir, INDEX_NAME), { force: true });
  let swapped = 0, rebuilt = 0, keptPng = 0, saved = 0;
  for (const name of spiritPngs(imgDir, heroIds(root))) {
    const png = path.join(imgDir, name), webp = png.replace(/\.png$/, '.webp');
    if (!isFresh(imgDir, name, idx)) {
      const h = await convertOne(root, png, webp).catch(() => null);
      if (!h) { fs.rmSync(webp, { force: true }); keptPng++; log(`[spirits-webp] ${name}: WebP ausente ou velho e sem sharp; vai o PNG`); continue; }
      rebuilt++;
    }
    saved += fs.statSync(png).size - fs.statSync(webp).size;
    fs.rmSync(png); swapped++;
  }
  return { swapped, rebuilt, keptPng, saved };
}
