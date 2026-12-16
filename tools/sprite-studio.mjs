import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { syncSpirits } from '../build/spirits-webp.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PUB_IMG = path.join(ROOT, 'public', 'img');
const HEROES_JS = path.join(ROOT, 'src', 'data', 'heroes.js');
const AURA_JS = path.join(ROOT, 'src', 'render', 'aura.js');
const PORT = Number(process.env.STUDIO_PORT || 4173);

function readHeroes() {
  const src = fs.readFileSync(HEROES_JS, 'utf8');
  const m = src.match(/const ROSTER=\[([\s\S]*?)\];/);
  if (!m) throw new Error('ROSTER não encontrado em src/data/heroes.js');
  const ROSTER = new Function(`return [${m[1]}];`)();
  return ROSTER.map(r => ({
    id: r[0],
    tier: r[1],
    s: r[2],
    n: r[3],
    rec: r[1] > 1 && r[1] < 5 ? r[12] : '',
    rar: r[1] === 1 ? r[12] : (r[1] === 5 ? 'D' : 'CREL')
  }));
}

function readCleanArt() {
  const src = fs.readFileSync(AURA_JS, 'utf8');
  const m = src.match(/const CLEAN_ART=\{([\s\S]*?)\};/);
  if (!m) return {};
  const obj = {};
  for (const match of m[1].matchAll(/([a-zA-Z0-9_]+)\s*:\s*1/g)) obj[match[1]] = 1;
  return obj;
}

function readHeroFx() {
  const src = fs.readFileSync(AURA_JS, 'utf8');
  const m = src.match(/const HERO_FX=(\{[\s\S]*?\});/);
  if (!m) return {};
  try { return new Function(`return ${m[1]};`)(); } catch { return {}; }
}

function readVideoFx() {
  const src = fs.readFileSync(AURA_JS, 'utf8');
  const m = src.match(/const VIDEO_FX=(\{[\s\S]*?\});/);
  if (!m) return {};
  try { return new Function(`return ${m[1]};`)(); } catch { return {}; }
}

const r2 = n => Math.round(Number(n) * 100) / 100;
const FX_NUM_DEF = { spS:1, spX:0, spY:0, bgS:1, bgA:1, bgX:0, bgY:0, gndS:1, gndA:1, gndX:0, gndY:0, frS:1, frA:1, frX:0, frY:0 };

// ---- Formato de lista (até 10 efeitos livres) ----
const FX_MAX = 10;
const LIST_NUM_DEF = { spS:1, spX:0, spY:0, frS:1, frA:1, frX:0, frY:0 };
const clampN = (v, lo, hi, def) => { const n = Number(v); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : def; };
function normItem(it) {
  if (!it || !/^[a-zA-Z0-9_]+$/.test(String(it.k || ''))) return null;
  return {
    k: String(it.k), p: it.p === 'g' || it.p === 'f' ? it.p : 'b',
    s: r2(clampN(it.s, 0.05, 4, 1)), a: r2(clampN(it.a, 0, 1, 1)),
    x: r2(clampN(it.x, -2, 2, 0)), y: r2(clampN(it.y, -2, 2, 0)),
    r: Math.round(clampN(it.r, -180, 180, 0)), m: it.m ? 1 : 0, h: it.h ? 1 : 0
  };
}
const normList = l => (Array.isArray(l) ? l : []).map(normItem).filter(Boolean).slice(0, FX_MAX);
function serItem(it) {
  const p = [`k:${JSON.stringify(it.k)}`, `p:${JSON.stringify(it.p)}`];
  if (it.s !== 1) p.push(`s:${it.s}`);
  if (it.a !== 1) p.push(`a:${it.a}`);
  if (it.x) p.push(`x:${it.x}`);
  if (it.y) p.push(`y:${it.y}`);
  if (it.r) p.push(`r:${it.r}`);
  if (it.m) p.push('m:1');
  if (it.h) p.push('h:1');
  return `{${p.join(',')}}`;
}
function normalizeListEntry(raw) {
  const e = { front: raw.front || 'escola', fx: normList(raw.fx) };
  for (const [k, def] of Object.entries(LIST_NUM_DEF)) e[k] = r2(raw[k] ?? def);
  if (raw.byRar && typeof raw.byRar === 'object') {
    const byRar = {};
    for (const rar of ['C','R','E','L']) {
      const ov = raw.byRar[rar];
      if (!ov || typeof ov !== 'object') continue;
      const c = {};
      if (ov.front !== undefined && ov.front !== e.front) c.front = String(ov.front);
      for (const k of Object.keys(LIST_NUM_DEF)) if (ov[k] !== undefined && r2(ov[k]) !== e[k]) c[k] = r2(ov[k]);
      if (Array.isArray(ov.fx)) { const l = normList(ov.fx); if (JSON.stringify(l) !== JSON.stringify(e.fx)) c.fx = l; }
      if (Object.keys(c).length) byRar[rar] = c;
    }
    if (Object.keys(byRar).length) e.byRar = byRar;
  }
  return e;
}
function serializeListObj(v, isOverride) {
  const parts = [];
  if (!isOverride || v.front !== undefined) parts.push(`front:${JSON.stringify(v.front || 'escola')}`);
  for (const [k, def] of Object.entries(LIST_NUM_DEF)) {
    if (v[k] !== undefined && (isOverride || r2(v[k]) !== def)) parts.push(`${k}:${r2(v[k])}`);
  }
  if (Array.isArray(v.fx)) parts.push(`fx:[${v.fx.map(serItem).join(',')}]`);
  if (!isOverride && v.byRar) {
    const rp = [];
    for (const rar of ['C','R','E','L']) if (v.byRar[rar]) rp.push(`${rar}:{${serializeListObj(v.byRar[rar], true)}}`);
    if (rp.length) parts.push(`byRar:{${rp.join(',')}}`);
  }
  return parts.join(',');
}

function normalizeFxEntry(raw) {
  if (Array.isArray(raw?.fx)) return normalizeListEntry(raw);
  const e = {
    bg: raw?.bg || '', gnd: raw?.gnd || '', front: raw?.front || 'escola',
    spS: r2(raw?.spS ?? 1), spX: r2(raw?.spX ?? 0), spY: r2(raw?.spY ?? 0),
    bgS: r2(raw?.bgS ?? 1), bgA: r2(raw?.bgA ?? 1), bgX: r2(raw?.bgX ?? 0), bgY: r2(raw?.bgY ?? 0),
    gndS: r2(raw?.gndS ?? 1), gndA: r2(raw?.gndA ?? 1), gndX: r2(raw?.gndX ?? 0), gndY: r2(raw?.gndY ?? 0),
    frS: r2(raw?.frS ?? 1), frA: r2(raw?.frA ?? 1), frX: r2(raw?.frX ?? 0), frY: r2(raw?.frY ?? 0)
  };
  if (raw?.byRar && typeof raw.byRar === 'object') {
    const byRar = {};
    for (const rar of ['C','R','E','L']) {
      const ov = raw.byRar[rar];
      if (!ov || typeof ov !== 'object') continue;
      const clean = {};
      for (const k of ['bg','gnd','front']) {
        if (ov[k] !== undefined && ov[k] !== e[k]) clean[k] = String(ov[k]);
      }
      for (const k of Object.keys(FX_NUM_DEF)) {
        if (ov[k] !== undefined && r2(ov[k]) !== e[k]) clean[k] = r2(ov[k]);
      }
      if (Object.keys(clean).length) byRar[rar] = clean;
    }
    if (Object.keys(byRar).length) e.byRar = byRar;
  }
  return e;
}

function serializeFxObj(v, isOverride) {
  const parts = [];
  if (!isOverride) {
    parts.push(`bg:${JSON.stringify(v.bg || '')}`);
    parts.push(`gnd:${JSON.stringify(v.gnd || '')}`);
    parts.push(`front:${JSON.stringify(v.front || 'escola')}`);
  } else {
    if (v.bg !== undefined) parts.push(`bg:${JSON.stringify(v.bg)}`);
    if (v.gnd !== undefined) parts.push(`gnd:${JSON.stringify(v.gnd)}`);
    if (v.front !== undefined) parts.push(`front:${JSON.stringify(v.front)}`);
  }
  for (const [k, def] of Object.entries(FX_NUM_DEF)) {
    if (v[k] !== undefined && (isOverride || r2(v[k]) !== def)) parts.push(`${k}:${r2(v[k])}`);
  }
  if (!isOverride && v.byRar && Object.keys(v.byRar).length) {
    const rp = [];
    for (const rar of ['C','R','E','L']) {
      if (v.byRar[rar] && Object.keys(v.byRar[rar]).length) rp.push(`${rar}:{${serializeFxObj(v.byRar[rar], true)}}`);
    }
    if (rp.length) parts.push(`byRar:{${rp.join(',')}}`);
  }
  return parts.join(',');
}

function serializeFxEntry(k, v) {
  const n = normalizeFxEntry(v);
  return `${k}:{${Array.isArray(n.fx) ? serializeListObj(n, false) : serializeFxObj(n, false)}}`;
}

function hasCustomFx(v) {
  if (!v) return false;
  if (Array.isArray(v.fx)) {
    if (v.fx.length || (v.front && v.front !== 'escola')) return true;
    if (v.byRar && Object.keys(v.byRar).length) return true;
    return Object.entries(LIST_NUM_DEF).some(([k, def]) => v[k] !== undefined && r2(v[k]) !== def);
  }
  if (v.bg || v.gnd || (v.front && v.front !== 'escola')) return true;
  if (v.byRar && Object.keys(v.byRar).length) return true;
  for (const [k, def] of Object.entries(FX_NUM_DEF)) {
    if (v[k] !== undefined && r2(v[k]) !== def) return true;
  }
  return false;
}

function writeAuraTables(cleanMap, fxMap) {
  let src = fs.readFileSync(AURA_JS, 'utf8');
  if (cleanMap) {
    const keys = Object.keys(cleanMap).filter(k => cleanMap[k]).sort();
    const body = keys.length ? '\n  ' + keys.map(k => `${k}:1`).join(',\n  ') + '\n' : '\n';
    src = src.replace(/const CLEAN_ART=\{[\s\S]*?\};/, `const CLEAN_ART={${body}};`);
  }
  if (fxMap) {
    const keys = Object.keys(fxMap).filter(k => hasCustomFx(fxMap[k])).sort();
    const lines = keys.map(k => serializeFxEntry(k, fxMap[k]));
    const body = lines.length ? '\n  ' + lines.join(',\n  ') + '\n' : '\n';
    src = src.replace(/const HERO_FX=\{[\s\S]*?\};/, `const HERO_FX={${body}};`);
  }
  fs.writeFileSync(AURA_JS, src, 'utf8');
  return { cleanArt: readCleanArt(), heroFx: readHeroFx() };
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', c => {
      size += c.length;
      if (size > 40 * 1024 * 1024) { reject(new Error('Payload muito grande')); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => {
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8'))); }
      catch (e) { reject(e); }
    });
    req.on('error', reject);
  });
}

const STUDIO_HTML = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Estúdio de Sprites & Camadas — Forja de Linhagens</title>
  <style>
    :root {
      --bg: #0f131a; --card: #171c26; --card2: #11161f; --border: #283142;
      --fg: #e5eaf2; --muted: #93a0b4; --primary: #ff8a3c; --ok: #22c55e; --warn: #f59e0b;
    }
    * { box-sizing: border-box; }
    body { margin: 0; padding: 16px; background: var(--bg); color: var(--fg); font: 13px/1.45 system-ui, -apple-system, Segoe UI, sans-serif; }
    .wrap { max-width: 1260px; margin: 0 auto; display: flex; flex-direction: column; gap: 14px; }
    .hdr { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; padding-bottom: 12px; border-bottom: 1px solid var(--border); }
    .hdr h1 { margin: 0; font-size: 17px; }
    .hdr p { margin: 2px 0 0; font-size: 12px; color: var(--muted); }
    .grid { display: grid; grid-template-columns: 370px 1fr; gap: 14px; align-items: start; }
    @media (max-width: 940px) { .grid { grid-template-columns: 1fr; } }
    .panel { background: var(--card); border: 1px solid var(--border); border-radius: 12px; padding: 12px; display: flex; flex-direction: column; gap: 10px; }
    input[type=text], select { background: var(--card2); color: var(--fg); border: 1px solid var(--border); border-radius: 7px; padding: 6px 9px; font-size: 12px; outline: none; }
    input[type=text]:focus, select:focus { border-color: var(--primary); }
    .row { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
    .between { justify-content: space-between; }
    button { cursor: pointer; background: var(--card2); color: var(--fg); border: 1px solid var(--border); border-radius: 7px; padding: 5px 9px; font-size: 12px; font-weight: 600; transition: .12s; }
    button:hover:not(:disabled) { border-color: var(--primary); }
    button:disabled { opacity: .45; cursor: not-allowed; }
    .btn-save { background: #16a34a; border-color: #22c55e; color: #fff; padding: 6px 13px; }
    .btn-save:hover:not(:disabled) { background: #15803d; border-color: #4ade80; }
    .btn-fx { background: #2563eb; border-color: #3b82f6; color: #fff; padding: 6px 12px; }
    .btn-fx:hover:not(:disabled) { background: #1d4ed8; }
    .pill.on { background: var(--primary); border-color: var(--primary); color: #160c04; }
    .list { max-height: 610px; overflow-y: auto; border: 1px solid var(--border); border-radius: 8px; background: var(--card2); }
    .hrow { width: 100%; text-align: left; border: 0; border-bottom: 1px solid #1f2735; border-radius: 0; background: transparent; padding: 8px 10px; display: flex; justify-content: space-between; align-items: center; gap: 8px; }
    .hrow:hover, .hrow.sel { background: #1e2636; }
    .dot { display: inline-block; width: 8px; height: 8px; border-radius: 50%; margin-right: 4px; }
    .badge { font-size: 11px; padding: 2px 7px; border-radius: 999px; font-weight: 700; }
    .badge.ok { background: #22c55e22; color: #4ade80; border: 1px solid #22c55e55; }
    .badge.todo { background: #f59e0b1a; color: #fbbf24; border: 1px solid #f59e0b44; }
    .drop { border: 2px dashed var(--border); border-radius: 10px; padding: 14px; text-align: center; cursor: pointer; background: var(--card2); }
    .drop:hover, .drop.over { border-color: var(--primary); }
    .layers-bar { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; background: var(--card2); border: 1px solid var(--border); border-radius: 9px; padding: 10px; }
    @media (max-width: 640px) {
      body { padding: 10px; }
      .list { max-height: 210px; }
      .layers-bar { grid-template-columns: 1fr; }
      .srow input[type=range] { height: 24px; }
      button { padding: 7px 10px; }
    }
    .layer-box { display: flex; flex-direction: column; gap: 5px; }
    .layer-box label { font-size: 11px; font-weight: 700; color: var(--muted); text-transform: uppercase; letter-spacing: .04em; }
    .srow { display: flex; align-items: center; justify-content: space-between; gap: 6px; font-size: 11px; color: var(--muted); }
    .srow input[type=range] { flex: 1; accent-color: var(--primary); height: 14px; }
    .srow span.val { font-family: ui-monospace, Consolas, monospace; min-width: 34px; text-align: right; color: var(--fg); }
    .mono { font-family: ui-monospace, Consolas, monospace; font-size: 11.5px; }
    .muted { color: var(--muted); font-size: 12px; }
    .toast { padding: 8px 12px; border-radius: 8px; font-size: 12px; font-weight: 600; display: none; }
    .toast.ok { display: block; background: #14532d; border: 1px solid #22c55e; color: #dcfce7; }
    .toast.err { display: block; background: #7f1d1d; border: 1px solid #ef4444; color: #fee2e2; }
    canvas { display: block; width: 100%; border-radius: 8px; border: 1px solid var(--border); }
    .pgrid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
    .fxl { display: flex; flex-direction: column; gap: 8px; background: var(--card2); border: 1px solid var(--border); border-radius: 9px; padding: 10px; }
    .gal { display: flex; flex-direction: column; gap: 8px; border: 1px solid #3b82f655; border-radius: 8px; padding: 8px; background: #0c1018; }
    .galgrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(84px, 1fr)); gap: 6px; max-height: 330px; overflow-y: auto; }
    .gtile { display: flex; flex-direction: column; align-items: center; gap: 3px; padding: 4px; font-size: 10.5px; font-weight: 600; line-height: 1.15; text-align: center; }
    .gtile canvas { width: 72px; height: 72px; border: 0; border-radius: 6px; background: #05070b; }
    .fxi { border: 1px solid var(--border); border-radius: 8px; background: var(--card); }
    .fxi.sel { border-color: var(--primary); }
    .fxi.off { opacity: .5; }
    .fxi-h { display: flex; align-items: center; gap: 6px; padding: 6px 8px; cursor: pointer; }
    .fxi-h .nm { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 600; }
    .fxi-h button { padding: 3px 7px; }
    .fxi-b { display: grid; grid-template-columns: repeat(2, 1fr); gap: 6px 12px; padding: 4px 10px 10px; }
    .pos3 { display: inline-flex; border: 1px solid var(--border); border-radius: 7px; overflow: hidden; }
    .pos3 button { border: 0; border-radius: 0; padding: 3px 7px; }
    .pos3 button.on { background: var(--primary); color: #160c04; }
    @media (max-width: 640px) { .pgrid, .fxi-b { grid-template-columns: 1fr; } }
  </style>
</head>
<body>
  <div class="wrap">
    <div class="hdr">
      <div>
        <h1>Estúdio de Sprites &amp; Camadas de Efeito — Forja de Linhagens</h1>
        <p>Monte até <strong>10 efeitos por herói (atrás, no chão ou na frente)</strong> e substitua os sprites limpos direto em <span class="mono">public/img/</span> + <span class="mono">src/render/aura.js</span>.</p>
      </div>
      <div class="row">
        <span class="mono" id="stats-pill" style="background:var(--card);border:1px solid var(--border);padding:5px 10px;border-radius:7px;">Carregando...</span>
      </div>
    </div>

    <div class="grid">
      <!-- Catálogo -->
      <div class="panel">
        <input id="search" type="text" placeholder="Buscar por nome ou id (ex: dragoaArq, necro, avatar)..." />
        <div class="row" id="f-school"></div>
        <div class="row between">
          <div class="row" id="f-tier">
            <button data-val="all" class="pill">Todos</button>
            <button data-val="1" class="pill">T1</button>
            <button data-val="2" class="pill">T2</button>
            <button data-val="3" class="pill">T3</button>
            <button data-val="4" class="pill">T4</button>
            <button data-val="5" class="pill">T5</button>
          </div>
          <div class="row" id="f-status">
            <button data-val="all" class="pill">Todos</button>
            <button data-val="clean" class="pill">Limpos</button>
            <button data-val="todo" class="pill">Pendentes</button>
          </div>
        </div>
        <div id="hero-list" class="list"></div>
      </div>

      <!-- Editor -->
      <div style="display:flex;flex-direction:column;gap:12px;">
        <div class="panel">
          <div class="row between">
            <div>
              <div class="row">
                <strong id="h-name" style="font-size:15px;">—</strong>
                <span id="h-id" class="mono" style="background:var(--card2);border:1px solid var(--border);padding:2px 6px;border-radius:5px;color:var(--muted);">—</span>
                <span id="h-badge" class="badge todo">—</span>
              </div>
              <div id="h-meta" class="muted" style="margin-top:3px;">—</div>
            </div>
            <div class="row">
              <button id="btn-toggle-clean">Alternar Limpo</button>
              <button id="btn-copy-prompt">Copiar sufixo de prompt</button>
            </div>
          </div>

          <!-- Seletor de raridade para edição individual -->
          <div class="row between" style="margin-top:8px;padding:7px 9px;background:var(--card2);border:1px solid var(--border);border-radius:8px;">
            <div class="row" id="rar-bar" style="gap:5px;">
              <span class="muted" style="font-size:11px;font-weight:700;text-transform:uppercase;">Editando:</span>
              <button class="pill on" data-rar="ALL">Base (Todas)</button>
              <button class="pill" data-rar="C" style="border-color:#b8c0b866;">Comum (C)</button>
              <button class="pill" data-rar="R" style="border-color:#5aa9ff66;">Raro (R)</button>
              <button class="pill" data-rar="E" style="border-color:#c07bff66;">Épico (E)</button>
              <button class="pill" data-rar="L" style="border-color:#ffb83d66;">Lendário (L)</button>
            </div>
            <div class="row" style="gap:8px;">
              <label class="muted" style="font-size:12px;cursor:pointer;display:flex;align-items:center;gap:4px;">
                <input id="opt-focus-rar" type="checkbox" /> Focar só esta
              </label>
              <button id="btn-reset-rar" disabled title="Volta esta raridade a herdar da Base">Resetar raridade</button>
            </div>
          </div>

          <!-- Controle de Escala e Posição do Personagem + Régua de Altura -->
          <div style="margin-top:6px;padding:8px 10px;background:var(--card2);border:1px solid var(--border);border-radius:8px;display:flex;flex-direction:column;gap:7px;">
            <div class="row between">
              <div class="row" style="gap:5px;">
                <span class="muted" style="font-size:11px;font-weight:700;text-transform:uppercase;">Personagem:</span>
                <!-- Régua do jogo (GDD §10, 16/12/2026): mesma tabela de spS usada na padronização -->
                <button class="pill" data-stature="0.86" style="border-color:#86efac66;color:#86efac;" title="Goblin">Goblin 0,86</button>
                <button class="pill" data-stature="0.88" style="border-color:#fcd34d66;color:#fcd34d;" title="Anão e halfling">Anão/Halfling 0,88</button>
                <button class="pill" data-stature="1.00" style="border-color:#93c5fd66;color:#93c5fd;" title="Humano, elfo, morto e draconato">Humano 1</button>
                <button class="pill" data-stature="1.08" style="border-color:#f8717166;color:#f87171;" title="Orc">Orc 1,08</button>
                <button class="pill" data-stature="1.12" style="border-color:#c4b5fd66;color:#c4b5fd;" title="Herói montado">Montaria 1,12</button>
                <button class="pill" data-stature="1.24" style="border-color:#fb923c66;color:#fb923c;" title="Titã, golem, colosso e fera grande">Titã/Fera 1,24</button>
                <button class="pill" data-stature="1.42" style="border-color:#fef08a66;color:#fef08a;" title="Imperador Dragão">Dragão 1,42</button>
              </div>
              <label class="muted" style="font-size:12px;cursor:pointer;display:flex;align-items:center;gap:4px;">
                <input id="opt-ruler" type="checkbox" checked /> Régua de altura
              </label>
            </div>
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;">
              <div class="srow"><span>Escala</span><input id="fx-spS" type="range" min="0.5" max="1.65" step="0.02" value="1" /><span class="val" id="v-spS">1.00×</span></div>
              <div class="srow"><span>Pos X</span><input id="fx-spX" type="range" min="-0.5" max="0.5" step="0.02" value="0" /><span class="val" id="v-spX">0.00</span></div>
              <div class="srow"><span>Pos Y</span><input id="fx-spY" type="range" min="-0.5" max="0.5" step="0.02" value="0" /><span class="val" id="v-spY">0.00</span></div>
            </div>
          </div>

          <!-- Partículas soltas da escola + lista livre de efeitos -->
          <div class="layers-bar" style="grid-template-columns:1fr;">
            <div class="layer-box">
              <label for="fx-front">Partículas soltas (escola)</label>
              <select id="fx-front">
                <option value="escola">Automático (escola / fusão)</option>
                <option value="elem4">Elemental (4 escolas: F/G/R/N)</option>
                <option value="elem8">Elemental (todas as 8 escolas)</option>
                <option value="mariposa">Mariposas da Praga</option>
                <option value="runa">Runas Arcanas</option>
                <option value="pena">Penas Luminosas</option>
                <option value="pena_corvo">Penas de Corvo</option>
                <option value="sangue">Energia Vampírica (sangue)</option>
                <option value="F">Só Fogo</option>
                <option value="G">Só Gelo</option>
                <option value="L">Só Luz</option>
                <option value="N">Só Natureza</option>
                <option value="R">Só Raio</option>
                <option value="S">Só Sombra</option>
                <option value="T">Só Terra</option>
                <option value="W">Só Ar</option>
                <option value="nenhum">Sem partículas</option>
              </select>
              <div class="pgrid">
                <div class="srow"><span>Escala</span><input id="fx-frS" type="range" min="0.4" max="1.8" step="0.05" value="1" /><span class="val" id="v-frS">1.00×</span></div>
                <div class="srow"><span>Opac.</span><input id="fx-frA" type="range" min="0.1" max="1" step="0.05" value="1" /><span class="val" id="v-frA">100%</span></div>
                <div class="srow"><span>Pos X</span><input id="fx-frX" type="range" min="-0.6" max="0.6" step="0.02" value="0" /><span class="val" id="v-frX">0.00</span></div>
                <div class="srow"><span>Pos Y</span><input id="fx-frY" type="range" min="-0.6" max="0.6" step="0.02" value="0" /><span class="val" id="v-frY">0.00</span></div>
              </div>
            </div>
          </div>

          <div class="fxl">
            <div class="row between">
              <div class="row" style="gap:8px;">
                <strong>Efeitos <span id="fxl-count" class="mono">0/10</span></strong>
                <span id="fxl-scope" class="muted"></span>
              </div>
              <button id="fxl-add" class="btn-fx">+ Adicionar efeito</button>
            </div>
            <div id="fxl-gal" class="gal" style="display:none;">
              <div class="row" id="gal-sch"></div>
              <div id="gal-grid" class="galgrid"></div>
            </div>
            <div id="fxl-list"></div>
            <div class="muted" style="font-size:11px;">Atrás e Chão ficam atrás do personagem (Chão deita o efeito nos pés); Frente fica por cima. A ordem da lista é a ordem do desenho. Toque num efeito para ajustar; o ponto amarelo na prévia mostra onde ele está.</div>
          </div>

<div class="row between">
            <div id="h-files" class="mono muted">—</div>
            <button id="btn-save-fx" class="btn-fx">Salvar só efeitos no jogo</button>
          </div>
        </div>

        <div class="panel">
          <label id="dropzone" class="drop">
            <div style="font-weight:700;font-size:13px;">Clique ou arraste a nova folha PNG/JPG aqui (opcional se quiser só ajustar efeitos)</div>
            <div id="drop-hint" class="muted" style="margin-top:3px;">Folha 2×2 (Comum / Raro / Épico / Lendário) ou imagem única</div>
            <input id="file-in" type="file" accept="image/*" style="display:none" />
          </label>

          <div class="row between">
            <div class="row">
              <label class="muted">Modo:
                <select id="opt-mode">
                  <option value="grid2x2">Folha 2×2 (C / R / E / L)</option>
                  <option value="single">Imagem única</option>
                </select>
              </label>
              <label class="muted">Fundo:
                <select id="opt-key">
                  <option value="magenta">Magenta (#FF00FF)</option>
                  <option value="green">Verde (#00FF00)</option>
                  <option value="none">Já transparente</option>
                </select>
              </label>
              <label class="muted">Tolerância:
                <input id="opt-tol" type="range" min="25" max="85" value="46" style="width:80px;vertical-align:middle;" />
              </label>
            </div>
            <div class="row">
              <button id="btn-scale">Escala: Grande</button>
              <button id="btn-save" class="btn-save" disabled>Salvar sprites + efeitos no jogo</button>
            </div>
          </div>

          <div id="toast" class="toast"></div>
          <div id="prev-wrap"><canvas id="prev"></canvas></div>

          <div class="row between">
            <div class="muted" id="prev-caption">Mostrando sprites atuais de <span class="mono">public/img/</span></div>
            <div class="row" id="dl-buttons"></div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <script>
    const SCH = {
      F:{n:"Fogo",c:"#ff8a3c",fx:"fx_aura_fogo.png"},
      G:{n:"Gelo",c:"#8fd3ff",fx:"fx_aura_gelo.png"},
      L:{n:"Luz",c:"#ffe27a",fx:"fx_aura_luz.png"},
      N:{n:"Natureza",c:"#86d957",fx:"fx_aura_natureza.png"},
      R:{n:"Raio",c:"#b9a3ff",fx:"fx_aura_raio.png"},
      S:{n:"Sombra",c:"#c06bd9",fx:"fx_aura_sombra.png"},
      T:{n:"Terra",c:"#c48a4a",fx:"fx_aura_terra.png"},
      W:{n:"Ar",c:"#bff6ea",fx:"fx_aura_ar.png"}
    };
    const BG_FILES = { chama_anim:"fx_bg_chama_anim.png", chama:"fx_bg_chama.png", vapor:"fx_bg_vapor.png", halo:"fx_bg_halo.png", abismo:"fx_bg_abismo.png", tempestade:"fx_bg_tempestade.png", eclipse:"fx_bg_eclipse.png", asas:"fx_bg_asas.png", asas_sombrias:"fx_bg_asas_sombrias.png" };
    const GND_FILES = { mao:"fx_gnd_mao.png", raizes:"fx_gnd_raizes.png", gelo:"fx_gnd_gelo.png", magma:"fx_gnd_magma.png", veneno:"fx_gnd_veneno.png", areia:"fx_gnd_areia.png", selo_sagrado:"fx_gnd_selo_sagrado.png", circulo_necro:"fx_gnd_circulo_necro.png", selo_trovao:"fx_gnd_selo_trovao.png" };
    const EXTRA_FRONT = { mariposa:{c:"#86d957",fx:"fx_front_mariposa.png"}, runa:{c:"#6ff2ff",fx:"fx_front_runa.png"}, pena:{c:"#ffe27a",fx:"fx_front_pena.png"}, pena_corvo:{c:"#c06bd9",fx:"fx_front_pena_corvo.png"}, sangue:{c:"#ff3b5c",fx:"fx_front_sangue.png",add:1} };
    const videoImgs = {};
    const RAR_COL = { C:"#b8c0b8", R:"#5aa9ff", E:"#c07bff", L:"#ffb83d", D:"#fff0a6" };
    const RAR_NAME = { C:"Comum", R:"Raro", E:"Épico", L:"Lendário", D:"Divino" };
    const RAR_MUL = { C:{bg:0.45,gnd:0.45}, R:{bg:0.62,gnd:0.65}, E:{bg:0.86,gnd:0.86}, L:{bg:1.05,gnd:1.05}, D:{bg:1.05,gnd:1.05} };
    const PROMPT_SUFFIX = "sem efeitos mágicos, sem fogo, sem partículas, sem brilho ou aura em volta do personagem; só o personagem e a arma, contorno limpo, fundo magenta chapado #FF00FF";

    const auraImgs = {}, bgImgs = {}, gndImgs = {};
    for (const k in SCH) { const im = new Image(); im.onload = () => auraImgs[k] = im; im.src = "/img/fx/" + SCH[k].fx; }
    for (const k in EXTRA_FRONT) { const im = new Image(); im.onload = () => auraImgs[k] = im; im.src = "/img/fx/" + EXTRA_FRONT[k].fx; }
    for (const k in BG_FILES) { const im = new Image(); im.onload = () => bgImgs[k] = im; im.src = "/img/fx/" + BG_FILES[k]; }
    for (const k in GND_FILES) { const im = new Image(); im.onload = () => gndImgs[k] = im; im.src = "/img/fx/" + GND_FILES[k]; }

    const FX_NUM_KEYS = ["spS","spX","spY","frS","frA","frX","frY"];
    const FX_NUM_DEF = { spS:1, spX:0, spY:0, frS:1, frA:1, frX:0, frY:0 };
    const FX_MAX = 10;
    // Efeitos desenhados à mão (antigos), com escola para o filtro; g:1 = nasceu para o chão
    const LEGACY_FX = {
      chama_anim:{n:"Chama animada",sch:"F"}, chama:{n:"Chama grande",sch:"F"}, vapor:{n:"Vapor subindo",sch:"W"},
      halo:{n:"Halo solar",sch:"L"}, abismo:{n:"Vórtice abissal",sch:"S"}, tempestade:{n:"Nuvem de tempestade",sch:"R"},
      eclipse:{n:"Eclipse arcano",sch:"S"}, asas:{n:"Asas de luz",sch:"L"}, asas_sombrias:{n:"Asas sombrias",sch:"S"},
      mao:{n:"Mãos esqueléticas",sch:"S",g:1}, raizes:{n:"Raízes com espinhos",sch:"N",g:1}, gelo:{n:"Cristais de gelo",sch:"G",g:1},
      magma:{n:"Rochas de magma",sch:"F",g:1}, veneno:{n:"Poça tóxica",sch:"N",g:1}, areia:{n:"Redemoinho de areia",sch:"T",g:1},
      selo_sagrado:{n:"Selo sagrado",sch:"L",g:1}, circulo_necro:{n:"Círculo necromântico",sch:"S",g:1}, selo_trovao:{n:"Selo do trovão",sch:"R",g:1}
    };
    const SCH_X = { n:"Misto", c:"#e879f9" };
    function fxInfo(k) {
      const vf = st.videoFx[k];
      if (vf) return { n: (vf.label || k).replace(/ \\(vídeo\\)$/, ""), sch: vf.sch || "X", layer: vf.layer, video: true };
      const lg = LEGACY_FX[k];
      if (lg) return { n: lg.n, sch: lg.sch, layer: lg.g ? "gnd" : "bg", video: false };
      return { n: k, sch: "X", layer: "bg", video: false };
    }
    const schCol = s => (SCH[s] || SCH_X).c;
    const POS_NAME = { b: "Atrás", g: "Chão", f: "Frente" };
    const STATURE_MARKS = [
      // mesma régua do jogo (GDD §10); "dir" põe o rótulo à direita quando duas linhas ficam juntas
      { id: "Goblin",   mul: 0.86, col: "#86efac", dir: 1 },
      { id: "Anão",     mul: 0.88, col: "#fcd34d" },
      { id: "Humano",   mul: 1.00, col: "#93c5fd" },
      { id: "Orc",      mul: 1.08, col: "#f87171", dir: 1 },
      { id: "Montaria", mul: 1.12, col: "#c4b5fd" },
      { id: "Titã",     mul: 1.24, col: "#fb923c" },
      { id: "Dragão",   mul: 1.42, col: "#fef08a" }
    ];

    const st = {
      heroes: [], cleanArt: {}, heroFx: {}, videoFx: {},
      search: "", school: "all", tier: "all", status: "all",
      sel: null, rawImg: null, cutSprites: [], curSprites: [],
      editRar: "ALL", focusRar: false, showRuler: true,
      fx: { front: "escola", spS: 1, spX: 0, spY: 0, frS: 1, frA: 1, frX: 0, frY: 0, fx: [], byRar: {} },
      selFx: -1, galOpen: false, galSch: "all",
      scale: "large", cacheBust: Date.now()
    };

    // ---- Receita antiga (bg/gnd/front fixos) → lista livre ----
    function mkItem(k, p, s, a, x, y) { return { k, p, s: s ?? 1, a: a ?? 1, x: x || 0, y: y || 0, r: 0, m: 0, h: 0 }; }
    function legacyList(e) {
      const L = [];
      if (e.bg) L.push(mkItem(e.bg, "b", e.bgS, e.bgA, e.bgX, e.bgY));
      if (e.gnd) L.push(mkItem(e.gnd, "g", e.gndS, e.gndA, e.gndX, e.gndY));
      if (e.front && st.videoFx[e.front]) L.push(mkItem(e.front, "f", e.frS, e.frA, e.frX, e.frY));
      return L;
    }
    function partOf(e) {
      if (e.front && st.videoFx[e.front]) return { front: "nenhum", frS: 1, frA: 1, frX: 0, frY: 0 };
      return { front: e.front || "escola", frS: e.frS ?? 1, frA: e.frA ?? 1, frX: e.frX || 0, frY: e.frY || 0 };
    }
    const cloneList = l => (l || []).map(it => Object.assign({ s: 1, a: 1, x: 0, y: 0, r: 0, m: 0, h: 0 }, it));
    function toModel(saved) {
      saved = saved || {};
      const m = { fx: [], byRar: {} };
      if (Array.isArray(saved.fx)) {
        m.front = saved.front || "escola"; m.fx = cloneList(saved.fx);
        for (const k in FX_NUM_DEF) m[k] = saved[k] ?? FX_NUM_DEF[k];
        for (const r of ["C","R","E","L"]) {
          const ov = saved.byRar && saved.byRar[r]; if (!ov) continue;
          const o = Object.assign({}, ov); if (ov.fx) o.fx = cloneList(ov.fx);
          m.byRar[r] = o;
        }
        return m;
      }
      const p = partOf(saved);
      m.front = p.front; m.fx = legacyList(saved);
      for (const k in FX_NUM_DEF) m[k] = k.startsWith("fr") ? p[k] : (saved[k] ?? FX_NUM_DEF[k]);
      for (const r of ["C","R","E","L"]) {
        const ov = saved.byRar && saved.byRar[r]; if (!ov) continue;
        const eff = Object.assign({}, saved, ov), o = {};
        const L = legacyList(eff);
        if (JSON.stringify(L) !== JSON.stringify(m.fx)) o.fx = L;
        const ep = partOf(eff);
        for (const k of ["front","frS","frA","frX","frY"]) if (ep[k] !== m[k]) o[k] = ep[k];
        for (const k of ["spS","spX","spY"]) if (eff[k] != null && eff[k] !== m[k]) o[k] = eff[k];
        if (Object.keys(o).length) m.byRar[r] = o;
      }
      return m;
    }

    // Lista em edição: a da Base ou a própria da raridade escolhida
    function curList() {
      if (st.editRar === "ALL") return st.fx.fx;
      const ov = st.fx.byRar[st.editRar];
      return (ov && ov.fx) || st.fx.fx;
    }
    function editList() {
      if (st.editRar === "ALL") return st.fx.fx;
      const r = st.editRar;
      if (!st.fx.byRar[r]) st.fx.byRar[r] = {};
      if (!st.fx.byRar[r].fx) st.fx.byRar[r].fx = cloneList(st.fx.fx);
      return st.fx.byRar[r].fx;
    }
    function tidyRar() {
      for (const r of Object.keys(st.fx.byRar)) {
        const ov = st.fx.byRar[r];
        if (ov.fx && JSON.stringify(ov.fx) === JSON.stringify(st.fx.fx)) delete ov.fx;
        if (!Object.keys(ov).length) delete st.fx.byRar[r];
      }
    }

    function effectiveFx(rar) {
      const ov = st.fx.byRar && st.fx.byRar[rar];
      return ov ? Object.assign({}, st.fx, ov) : st.fx;
    }

    const fSch = document.getElementById("f-school");
    const bAll = document.createElement("button");
    bAll.dataset.val = "all"; bAll.className = "pill"; bAll.textContent = "Todas";
    fSch.appendChild(bAll);
    for (const k in SCH) {
      const b = document.createElement("button");
      b.dataset.val = k; b.className = "pill";
      b.innerHTML = '<span class="dot" style="background:'+SCH[k].c+'"></span>' + SCH[k].n;
      fSch.appendChild(b);
    }

    function heroBaseSchools(h) {
      if (h.tier >= 2 && h.tier <= 4 && h.rec && h.rec.length === 2 && h.rec[0] !== h.rec[1] && SCH[h.rec[0]] && SCH[h.rec[1]]) return [h.rec[0], h.rec[1]];
      return [h.s];
    }
    function frontSchools(h, frontOpt) {
      if (frontOpt === "nenhum" || (frontOpt && st.videoFx[frontOpt])) return [];
      if (frontOpt === "elem4") return ["F","G","R","N"];
      if (frontOpt === "elem8") return ["F","G","L","N","R","S","T","W"];
      if (EXTRA_FRONT[frontOpt]) return [frontOpt];
      if (frontOpt && frontOpt !== "escola" && SCH[frontOpt]) return [frontOpt];
      return heroBaseSchools(h);
    }
    function heroFiles(h) {
      return (h.tier >= 2 && h.tier <= 4) ? ["C","R","E","L"].map(r => h.id + "_" + r + ".png") : [h.id + ".png"];
    }
    function showToast(msg, ok) {
      const el = document.getElementById("toast");
      el.textContent = msg;
      el.className = "toast " + (ok ? "ok" : "err");
    }

    function syncFilters() {
      const cleanCnt = st.heroes.filter(h => st.cleanArt[h.id]).length;
      document.getElementById("stats-pill").textContent = cleanCnt + " / " + st.heroes.length + " limpos";
      [["f-school", st.school],["f-tier", st.tier],["f-status", st.status]].forEach(([id, cur]) => {
        document.querySelectorAll("#" + id + " button").forEach(b => b.classList.toggle("on", b.dataset.val === cur));
      });
    }

    function renderList() {
      const q = st.search.trim().toLowerCase();
      const filtered = st.heroes.filter(h => {
        if (st.school !== "all" && !heroBaseSchools(h).includes(st.school)) return false;
        if (st.tier !== "all" && String(h.tier) !== st.tier) return false;
        if (st.status === "clean" && !st.cleanArt[h.id]) return false;
        if (st.status === "todo" && st.cleanArt[h.id]) return false;
        if (q && !h.n.toLowerCase().includes(q) && !h.id.toLowerCase().includes(q)) return false;
        return true;
      });
      const el = document.getElementById("hero-list");
      el.innerHTML = "";
      for (const h of filtered) {
        const scs = heroBaseSchools(h), isClean = !!st.cleanArt[h.id], hasFx = !!st.heroFx[h.id];
        const btn = document.createElement("button");
        btn.className = "hrow" + (st.sel && st.sel.id === h.id ? " sel" : "");
        btn.innerHTML = '<div><div>' + scs.map(k => '<span class="dot" style="background:'+SCH[k].c+'"></span>').join("") +
          '<strong>' + h.n + '</strong></div><div class="mono muted">' + h.id + ' · T' + h.tier + (hasFx ? ' · FX' : '') + '</div></div>' +
          '<span class="badge ' + (isClean ? 'ok' : 'todo') + '">' + (isClean ? 'Limpo' : 'Pendente') + '</span>';
        btn.onclick = () => selectHero(h);
        el.appendChild(btn);
      }
    }

    function loadCurrentHeroSprites(h) {
      st.curSprites = [];
      const rars = (h.tier >= 2 && h.tier <= 4) ? ["C","R","E","L"] : [h.tier === 1 ? h.rar : "D"];
      rars.forEach(rar => {
        const file = (h.tier >= 2 && h.tier <= 4) ? (h.id + "_" + rar + ".png") : (h.id + ".png");
        const entry = { rar, name: file, img: null };
        st.curSprites.push(entry);
        const im = new Image();
        im.onload = () => entry.img = im;
        im.src = "/img/" + file + "?t=" + st.cacheBust;
      });
    }

    function selectHero(h) {
      st.sel = h; st.rawImg = null; st.cutSprites = [];
      document.getElementById("file-in").value = "";
      document.getElementById("toast").className = "toast";
      document.getElementById("btn-save").disabled = true;
      document.getElementById("dl-buttons").innerHTML = "";

      st.fx = toModel(st.heroFx[h.id]);
      st.editRar = "ALL"; st.selFx = -1;
      syncFxControls();

      const scs = heroBaseSchools(h), isClean = !!st.cleanArt[h.id];
      document.getElementById("h-name").textContent = h.n;
      document.getElementById("h-id").textContent = h.id;
      const b = document.getElementById("h-badge");
      b.textContent = isClean ? "Arte limpa ativa" : "Pendente";
      b.className = "badge " + (isClean ? "ok" : "todo");
      document.getElementById("h-meta").textContent = "Tier " + h.tier + " · Escola: " + scs.map(k => SCH[k].n).join(" + ");
      document.getElementById("h-files").textContent = "Arquivos: " + heroFiles(h).join(", ");
      document.getElementById("opt-mode").value = (h.tier >= 2 && h.tier <= 4) ? "grid2x2" : "single";
      document.getElementById("prev-caption").innerHTML = 'Mostrando sprites <strong>atuais</strong> em <span class="mono">public/img/</span> (clique em uma raridade para editar só ela)';
      loadCurrentHeroSprites(h);
      renderList();
    }

    function syncFxControls() {
      const cur = st.editRar === "ALL" ? st.fx : effectiveFx(st.editRar);
      document.getElementById("fx-front").value = cur.front || "escola";
      for (const k of ["spS","frS"]) {
        document.getElementById("fx-" + k).value = cur[k];
        document.getElementById("v-" + k).textContent = Number(cur[k]).toFixed(2) + "×";
      }
      for (const k of ["frA"]) {
        document.getElementById("fx-" + k).value = cur[k];
        document.getElementById("v-" + k).textContent = Math.round(Number(cur[k]) * 100) + "%";
      }
      for (const k of ["spX","spY","frX","frY"]) {
        const val = Number(cur[k] || 0);
        document.getElementById("fx-" + k).value = val;
        document.getElementById("v-" + k).textContent = (val > 0 ? "+" : "") + val.toFixed(2);
      }
      const isMulti = st.sel && st.sel.tier >= 2 && st.sel.tier <= 4;
      document.querySelectorAll("#rar-bar button").forEach(btn => {
        const r = btn.dataset.rar;
        btn.classList.toggle("on", r === st.editRar);
        btn.style.display = (r === "ALL" || isMulti) ? "" : "none";
        const hasOv = r !== "ALL" && st.fx.byRar && st.fx.byRar[r] && Object.keys(st.fx.byRar[r]).length > 0;
        const baseLbl = r === "ALL" ? "Base (Todas)" : (RAR_NAME[r] + " (" + r + ")");
        btn.textContent = hasOv ? (baseLbl + " ●") : baseLbl;
      });
      const canReset = st.editRar !== "ALL" && st.fx.byRar && st.fx.byRar[st.editRar] && Object.keys(st.fx.byRar[st.editRar]).length > 0;
      document.getElementById("btn-reset-rar").disabled = !canReset;
      renderFxList();
    }

    function applyControlChange() {
      const vals = {
        front: document.getElementById("fx-front").value,
        spS: Number(document.getElementById("fx-spS").value),
        spX: Number(document.getElementById("fx-spX").value),
        spY: Number(document.getElementById("fx-spY").value),
        frS: Number(document.getElementById("fx-frS").value),
        frA: Number(document.getElementById("fx-frA").value),
        frX: Number(document.getElementById("fx-frX").value),
        frY: Number(document.getElementById("fx-frY").value)
      };
      if (st.editRar === "ALL") {
        Object.assign(st.fx, vals);
      } else {
        const ov = {}, old = st.fx.byRar[st.editRar];
        if (vals.front !== st.fx.front) ov.front = vals.front;
        for (const k of FX_NUM_KEYS) {
          if (Math.round(vals[k] * 100) !== Math.round(st.fx[k] * 100)) ov[k] = vals[k];
        }
        if (old && old.fx) ov.fx = old.fx; // a lista própria da raridade não se perde
        if (Object.keys(ov).length) st.fx.byRar[st.editRar] = ov;
        else delete st.fx.byRar[st.editRar];
      }
      syncFxControls();
    }

    ["fx-front","fx-spS","fx-spX","fx-spY","fx-frS","fx-frA","fx-frX","fx-frY"].forEach(id => {
      const el = document.getElementById(id);
      el.addEventListener("input", applyControlChange);
      if (el.type === "range") {
        const k = id.slice(3);
        el.title = "Duplo clique para resetar";
        el.addEventListener("dblclick", () => { el.value = FX_NUM_DEF[k]; applyControlChange(); });
      }
    });

    document.querySelectorAll("[data-stature]").forEach(btn => {
      btn.addEventListener("click", () => {
        document.getElementById("fx-spS").value = Number(btn.dataset.stature);
        applyControlChange();
      });
    });
    document.getElementById("opt-ruler").addEventListener("change", e => {
      st.showRuler = e.target.checked;
    });

    document.querySelectorAll("#rar-bar button").forEach(btn => {
      btn.addEventListener("click", () => {
        st.editRar = btn.dataset.rar;
        syncFxControls();
      });
    });
    document.getElementById("opt-focus-rar").addEventListener("change", e => {
      st.focusRar = e.target.checked;
    });
    document.getElementById("btn-reset-rar").addEventListener("click", () => {
      if (st.editRar !== "ALL" && st.fx.byRar) {
        delete st.fx.byRar[st.editRar];
        syncFxControls();
      }
    });

    // ==================== LISTA DE EFEITOS + GALERIA ====================
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;" }[c]));
    const sgn = v => (v > 0 ? "+" : "") + v.toFixed(2);
    const ITEM_SLIDERS = [
      ["s", "Escala", 0.1, 3, 0.05, v => v.toFixed(2) + "×"],
      ["a", "Opac.", 0.05, 1, 0.05, v => Math.round(v * 100) + "%"],
      ["x", "Pos X", -1, 1, 0.02, sgn],
      ["y", "Pos Y", -1.2, 0.8, 0.02, sgn],
      ["r", "Giro", -180, 180, 1, v => Math.round(v) + "°"]
    ];
    const ITEM_DEF = { s: 1, a: 1, x: 0, y: 0, r: 0 };

    function renderFxList() {
      const list = curList(), el = document.getElementById("fxl-list");
      document.getElementById("fxl-count").textContent = list.length + "/" + FX_MAX;
      document.getElementById("fxl-add").disabled = !st.sel || (list.length >= FX_MAX && !st.galOpen);
      const own = st.editRar !== "ALL" && st.fx.byRar[st.editRar] && st.fx.byRar[st.editRar].fx;
      document.getElementById("fxl-scope").textContent = st.editRar === "ALL"
        ? "da Base (vale para as raridades sem lista própria)"
        : own ? ("lista própria do " + RAR_NAME[st.editRar])
        : ("herdando da Base; ao mexer, o " + RAR_NAME[st.editRar] + " ganha lista própria");
      if (st.selFx >= list.length) st.selFx = -1;
      el.innerHTML = "";
      if (!list.length) {
        el.innerHTML = '<div class="muted" style="padding:6px 2px;">Nenhum efeito. Toque em “+ Adicionar efeito”.</div>';
      }
      list.forEach((it, i) => {
        const inf = fxInfo(it.k);
        const d = document.createElement("div");
        d.className = "fxi" + (i === st.selFx ? " sel" : "") + (it.h ? " off" : "");
        d.dataset.i = i;
        let html = '<div class="fxi-h" data-act="sel"><span class="dot" style="background:' + schCol(inf.sch) + '"></span>' +
          '<span class="nm">' + (i + 1) + ". " + esc(inf.n) + '</span>' +
          '<span class="pos3">' + ["b","g","f"].map(p => '<button data-act="pos" data-p="' + p + '" class="' + (it.p === p ? "on" : "") + '">' + POS_NAME[p] + '</button>').join("") + '</span>' +
          '<button data-act="hide" title="Mostrar/ocultar">' + (it.h ? "Oculto" : "Ver") + '</button>' +
          '<button data-act="up" title="Subir (desenha antes)">↑</button><button data-act="dn" title="Descer (desenha depois)">↓</button>' +
          '<button data-act="dup" title="Duplicar">⧉</button><button data-act="del" title="Excluir">✕</button></div>';
        if (i === st.selFx) {
          html += '<div class="fxi-b">' + ITEM_SLIDERS.map(([k, lb, mn, mx, sp, fmt]) => {
            const v = Number(it[k] ?? ITEM_DEF[k]);
            return '<div class="srow"><span>' + lb + '</span><input type="range" data-k="' + k + '" min="' + mn + '" max="' + mx + '" step="' + sp + '" value="' + v + '" title="Duplo clique para resetar" /><span class="val" data-v="' + k + '">' + fmt(v) + '</span></div>';
          }).join("") +
          '<label class="srow" style="justify-content:flex-start;gap:6px;cursor:pointer;"><input type="checkbox" data-k="m" ' + (it.m ? "checked" : "") + ' /> Espelhar</label></div>';
        }
        d.innerHTML = html;
        el.appendChild(d);
      });
    }

    function listChanged() { tidyRar(); syncFxControls(); }

    document.getElementById("fxl-list").addEventListener("click", e => {
      const actEl = e.target.closest("[data-act]"); if (!actEl) return;
      const row = e.target.closest(".fxi"); if (!row) return;
      const i = Number(row.dataset.i), act = actEl.dataset.act;
      if (act === "sel") { st.selFx = st.selFx === i ? -1 : i; renderFxList(); return; }
      const list = editList();
      if (act === "pos") list[i].p = actEl.dataset.p;
      else if (act === "hide") list[i].h = list[i].h ? 0 : 1;
      else if (act === "up" && i > 0) { [list[i - 1], list[i]] = [list[i], list[i - 1]]; st.selFx = i - 1; }
      else if (act === "dn" && i < list.length - 1) { [list[i + 1], list[i]] = [list[i], list[i + 1]]; st.selFx = i + 1; }
      else if (act === "dup" && list.length < FX_MAX) { list.splice(i + 1, 0, Object.assign({}, list[i])); st.selFx = i + 1; }
      else if (act === "del") { list.splice(i, 1); st.selFx = -1; }
      listChanged();
    });
    document.getElementById("fxl-list").addEventListener("input", e => {
      const k = e.target.dataset.k; if (!k) return;
      const row = e.target.closest(".fxi"), i = Number(row.dataset.i);
      const list = editList();
      if (k === "m") { list[i].m = e.target.checked ? 1 : 0; listChanged(); return; }
      const v = Number(e.target.value);
      list[i][k] = v;
      const sl = ITEM_SLIDERS.find(s => s[0] === k);
      const lab = row.querySelector('[data-v="' + k + '"]'); if (lab && sl) lab.textContent = sl[5](v);
    });
    document.getElementById("fxl-list").addEventListener("change", e => { if (e.target.dataset.k && e.target.dataset.k !== "m") listChanged(); });
    document.getElementById("fxl-list").addEventListener("dblclick", e => {
      const k = e.target.dataset && e.target.dataset.k; if (!k || !(k in ITEM_DEF)) return;
      const i = Number(e.target.closest(".fxi").dataset.i);
      editList()[i][k] = ITEM_DEF[k]; listChanged();
    });

    function renderGallery() {
      const g = document.getElementById("fxl-gal");
      g.style.display = st.galOpen ? "" : "none";
      document.getElementById("fxl-add").textContent = st.galOpen ? "Fechar galeria" : "+ Adicionar efeito";
      if (!st.galOpen) return;
      const sb = document.getElementById("gal-sch");
      sb.innerHTML = "";
      [["all", "Todos"]].concat(Object.keys(SCH).map(k => [k, SCH[k].n]), [["X", SCH_X.n]]).forEach(([v, n]) => {
        const b = document.createElement("button");
        b.className = "pill" + (st.galSch === v ? " on" : ""); b.dataset.v = v;
        b.innerHTML = (v !== "all" ? '<span class="dot" style="background:' + schCol(v) + '"></span>' : "") + n;
        sb.appendChild(b);
      });
      const grid = document.getElementById("gal-grid");
      grid.innerHTML = "";
      const keys = Object.keys(st.videoFx).concat(Object.keys(LEGACY_FX));
      for (const k of keys) {
        const inf = fxInfo(k);
        if (st.galSch !== "all" && inf.sch !== st.galSch) continue;
        const b = document.createElement("button");
        b.className = "gtile"; b.dataset.k = k; b.title = k + (inf.video ? "" : " (desenho fixo)");
        const c = document.createElement("canvas"); c.width = 72; c.height = 72; c.dataset.k = k;
        const t = document.createElement("span"); t.textContent = inf.n;
        b.appendChild(c); b.appendChild(t);
        grid.appendChild(b);
      }
    }
    document.getElementById("fxl-add").addEventListener("click", () => { st.galOpen = !st.galOpen; renderGallery(); renderFxList(); });
    document.getElementById("gal-sch").addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      st.galSch = b.dataset.v; renderGallery();
    });
    document.getElementById("gal-grid").addEventListener("click", e => {
      const b = e.target.closest(".gtile"); if (!b) return;
      const list = editList();
      if (list.length >= FX_MAX) { showToast("Limite de " + FX_MAX + " efeitos por herói.", false); return; }
      const inf = fxInfo(b.dataset.k);
      list.push(mkItem(b.dataset.k, inf.layer === "gnd" ? "g" : inf.layer === "front" ? "f" : "b"));
      st.selFx = list.length - 1; st.galOpen = false;
      renderGallery(); listChanged();
    });

    function drawThumbs(now) {
      if (!st.galOpen) return;
      document.querySelectorAll("#gal-grid canvas").forEach(c => {
        const g = c.getContext("2d"), k = c.dataset.k;
        g.globalCompositeOperation = "source-over";
        g.fillStyle = "#05070b"; g.fillRect(0, 0, 72, 72);
        const vf = st.videoFx[k];
        let im, sx = 0, sw, sh;
        if (vf) {
          im = videoImgs[vf.key]; if (!im || !im.width) return;
          const nf = vf.frames || 18; sw = im.width / nf; sh = im.height;
          sx = Math.floor((now * (vf.fps || 14)) % nf) * sw;
        } else {
          im = bgImgs[k] || gndImgs[k]; if (!im || !im.width) return;
          if (k === "chama_anim") { sw = im.width / 18; sh = im.height; sx = Math.floor((now * 14) % 18) * sw; }
          else { sw = im.width; sh = im.height; }
        }
        const sc = Math.min(68 / sw, 68 / sh), w = sw * sc, h = sh * sc;
        if (vf && vf.add) g.globalCompositeOperation = "lighter";
        g.drawImage(im, sx, 0, sw, sh, 36 - w / 2, 36 - h / 2, w, h);
      });
    }

    function keyAndTrim(img, sx, sy, sw, sh, keyMode, tol) {
      const off = document.createElement("canvas");
      off.width = sw; off.height = sh;
      const g = off.getContext("2d", { willReadFrequently: true });
      g.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
      if (keyMode === "none") return off;

      const data = g.getImageData(0, 0, sw, sh);
      const d = data.data;
      let minX = sw, minY = sh, maxX = 0, maxY = 0;

      for (let y = 0; y < sh; y++) {
        for (let x = 0; x < sw; x++) {
          const i = (y * sw + x) * 4;
          const r = d[i], gr = d[i + 1], b = d[i + 2];
          if (keyMode === "green") {
            const rb = r > b ? r : b, exc = gr - rb;
            if (exc > tol && gr > 90) {
              const t = Math.min(1, Math.max(0, (exc - tol) / 65));
              const a = Math.round((1 - t) * 255);
              d[i + 3] = a;
              if (a > 0 && a < 255) d[i + 1] = Math.min(gr, rb);
            } else if (exc > tol * 0.38 && gr > 80) {
              const sp = Math.min(1, (exc - tol * 0.38) / 40);
              d[i + 1] = Math.round(gr - (gr - rb) * sp * 0.72);
            }
          } else {
            const rb = r < b ? r : b, mag = rb - gr, diff = Math.abs(r - b);
            if (mag > tol && diff < 92 && rb > 100) {
              const t = Math.min(1, Math.max(0, (mag - tol) / 68));
              const a = Math.round((1 - t) * 255);
              d[i + 3] = a;
              if (a > 0 && a < 255) {
                const avg = Math.min(rb, Math.max(gr, 40));
                d[i] = Math.min(r, Math.round(r * (1 - t * 0.65) + avg * (t * 0.65)));
                d[i + 2] = Math.min(b, Math.round(b * (1 - t * 0.65) + avg * (t * 0.65)));
              }
            } else if (mag > tol * 0.42 && diff < 70 && b > 95 && r > 95) {
              const sp = Math.min(1, (mag - tol * 0.42) / 45);
              d[i + 2] = Math.round(b - (b - gr) * sp * 0.58);
              d[i] = Math.round(r - (r - gr) * sp * 0.25);
            }
          }
          if (d[i + 3] > 24) {
            if (x < minX) minX = x; if (x > maxX) maxX = x;
            if (y < minY) minY = y; if (y > maxY) maxY = y;
          }
        }
      }
      g.putImageData(data, 0, 0);
      if (maxX <= minX || maxY <= minY) return off;
      const bw = maxX - minX + 1, bh = maxY - minY + 1;
      const sc = Math.max(bw, bh) > 384 ? 384 / Math.max(bw, bh) : 1;
      const ow = Math.max(1, Math.round(bw * sc)), oh = Math.max(1, Math.round(bh * sc));
      const out = document.createElement("canvas");
      out.width = ow; out.height = oh;
      const og = out.getContext("2d");
      og.imageSmoothingEnabled = true; og.imageSmoothingQuality = "high";
      og.drawImage(off, minX, minY, bw, bh, 0, 0, ow, oh);
      return out;
    }

    function processRaw() {
      if (!st.rawImg || !st.sel) return;
      const mode = document.getElementById("opt-mode").value;
      const key = document.getElementById("opt-key").value;
      const tol = Number(document.getElementById("opt-tol").value);
      st.cutSprites = [];
      if (mode === "grid2x2") {
        const hw = Math.floor(st.rawImg.width / 2), hh = Math.floor(st.rawImg.height / 2);
        const pad = Math.max(8, Math.floor(hw * 0.025));
        for (const [rar, qx, qy] of [["C",0,0],["R",1,0],["E",0,1],["L",1,1]]) {
          const sx = qx * hw + (qx === 1 ? pad : 0);
          const sy = qy * hh + (qy === 1 ? pad : 0);
          st.cutSprites.push({ rar, name: st.sel.id + "_" + rar + ".png", canvas: keyAndTrim(st.rawImg, sx, sy, hw - pad, hh - pad, key, tol) });
        }
      } else {
        const rar = st.sel.tier === 1 ? st.sel.rar : (st.sel.tier === 5 ? "D" : "L");
        st.cutSprites.push({ rar, name: st.sel.id + ".png", canvas: keyAndTrim(st.rawImg, 0, 0, st.rawImg.width, st.rawImg.height, key, tol) });
      }
      document.getElementById("btn-save").disabled = false;
      document.getElementById("prev-caption").innerHTML = 'Prévia da <strong>nova arte recortada</strong> + 3 camadas';
      const dl = document.getElementById("dl-buttons");
      dl.innerHTML = "";
      for (const item of st.cutSprites) {
        const b = document.createElement("button");
        b.textContent = "Baixar " + item.rar;
        b.onclick = () => { const a = document.createElement("a"); a.download = item.name; a.href = item.canvas.toDataURL("image/png"); a.click(); };
        dl.appendChild(b);
      }
    }

    function handleFile(file) {
      if (!file) return;
      const r = new FileReader();
      r.onload = () => { const im = new Image(); im.onload = () => { st.rawImg = im; processRaw(); }; im.src = r.result; };
      r.readAsDataURL(file);
    }

    document.getElementById("file-in").addEventListener("change", e => handleFile(e.target.files[0]));
    const dz = document.getElementById("dropzone");
    dz.addEventListener("dragover", e => { e.preventDefault(); dz.classList.add("over"); });
    dz.addEventListener("dragleave", () => dz.classList.remove("over"));
    dz.addEventListener("drop", e => { e.preventDefault(); dz.classList.remove("over"); handleFile(e.dataTransfer.files[0]); });

    ["opt-mode","opt-key","opt-tol"].forEach(id => document.getElementById(id).addEventListener("input", processRaw));
    document.getElementById("btn-scale").addEventListener("click", () => {
      st.scale = st.scale === "large" ? "field" : "large";
      document.getElementById("btn-scale").textContent = st.scale === "large" ? "Escala: Grande" : "Escala: Campo (~62px)";
    });
    document.getElementById("btn-copy-prompt").addEventListener("click", () => {
      navigator.clipboard?.writeText(PROMPT_SUFFIX);
      const b = document.getElementById("btn-copy-prompt"); b.textContent = "Copiado!";
      setTimeout(() => b.textContent = "Copiar sufixo de prompt", 1200);
    });

    document.getElementById("btn-save-fx").addEventListener("click", async () => {
      if (!st.sel) return;
      try {
        const res = await fetch("/api/save-fx", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ heroId: st.sel.id, fx: st.fx })
        });
        const j = await res.json();
        if (!res.ok || !j.ok) throw new Error(j.error || "Erro");
        st.heroFx = j.heroFx; st.cleanArt = j.cleanArt;
        syncFilters(); renderList();
        if (j.record) navigator.clipboard?.writeText(j.record).catch(() => {});
        showToast("Salvo em HERO_FX e registro copiado: " + (j.record || st.sel.id), true);
      } catch (e) { showToast("Erro: " + e.message, false); }
    });

    document.getElementById("btn-save").addEventListener("click", async () => {
      if (!st.sel || !st.cutSprites.length) return;
      const btn = document.getElementById("btn-save");
      btn.disabled = true; btn.textContent = "Salvando...";
      try {
        const files = st.cutSprites.map(it => ({ name: it.name, dataUrl: it.canvas.toDataURL("image/png") }));
        const res = await fetch("/api/save", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ heroId: st.sel.id, markClean: true, fx: st.fx, files })
        });
        const j = await res.json();
        if (!res.ok || !j.ok) throw new Error(j.error || "Falha ao salvar");
        st.cleanArt = j.cleanArt; st.heroFx = j.heroFx; st.cacheBust = Date.now();
        syncFilters(); loadCurrentHeroSprites(st.sel);
        const b = document.getElementById("h-badge"); b.textContent = "Arte limpa ativa"; b.className = "badge ok";
        renderList();
        if (j.record) navigator.clipboard?.writeText(j.record).catch(() => {});
        showToast("Salvo (" + j.saved.join(", ") + ") e registro copiado: " + (j.record || st.sel.id), true);
      } catch (e) { showToast("Erro: " + e.message, false); }
      finally { btn.disabled = false; btn.textContent = "Salvar sprites + efeitos no jogo"; }
    });

    document.getElementById("btn-toggle-clean").addEventListener("click", async () => {
      if (!st.sel) return;
      const res = await fetch("/api/toggle-clean", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ heroId: st.sel.id })
      });
      const j = await res.json();
      if (j.ok) {
        st.cleanArt = j.cleanArt; syncFilters();
        const isClean = !!st.cleanArt[st.sel.id];
        const b = document.getElementById("h-badge"); b.textContent = isClean ? "Arte limpa ativa" : "Pendente"; b.className = "badge " + (isClean ? "ok" : "todo");
        renderList();
      }
    });

    document.getElementById("search").addEventListener("input", e => { st.search = e.target.value; renderList(); });
    [["f-school","school"],["f-tier","tier"],["f-status","status"]].forEach(([id, key]) => {
      document.getElementById(id).addEventListener("click", e => {
        const b = e.target.closest("button"); if (!b) return;
        st[key] = b.dataset.val; syncFilters(); renderList();
      });
    });

    // ==================== PREVIEW AO VIVO (3 CAMADAS) ====================
    const cv = document.getElementById("prev");
    const ctx = cv.getContext("2d");
    let PW = 640, PH = 290, dpr = 1;
    function resizePrev() {
      PW = Math.max(300, Math.floor(document.getElementById("prev-wrap").clientWidth));
      PH = 290; dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = PW * dpr; cv.height = PH * dpr; cv.style.height = PH + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    window.addEventListener("resize", resizePrev);
    resizePrev();

    function drawVideoStrip(vf, x, base, cw, fh, now, mul, alMul, seed, mode) {
      const im = videoImgs[vf.key];
      if (!im || !im.width || mul <= 0.01) return;
      const nf = vf.frames || 18, fw = im.width / nf, fh0 = im.height;
      const fi = Math.floor((now * (vf.fps || 14) + seed * 3) % nf);
      const gnd = mode ? mode === "gnd" : vf.layer === "gnd";
      ctx.save();
      if (vf.add) ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = Math.min(1, 0.92 * alMul);
      if (gnd && vf.layer !== "gnd") {
        const w = cw * 1.18 * mul, h = w * (fh0 / fw) * 0.4;
        ctx.drawImage(im, fi * fw, 0, fw, fh0, x - w / 2, base - h / 2 + fh * 0.04, w, h);
      } else if (gnd) {
        const w = cw * 1.18 * mul, h = w * (fh0 / fw);
        ctx.drawImage(im, fi * fw, 0, fw, fh0, x - w / 2, base - h + fh * 0.13, w, h);
      } else {
        const maxW = fh * 1.38 * mul, maxH = fh * 1.32 * mul;
        const sc = Math.min(maxW / fw, maxH / fh0);
        const w = fw * sc, h = fh0 * sc;
        const cy = base - fh * 0.52;
        ctx.drawImage(im, fi * fw, 0, fw, fh0, x - w / 2, cy - h / 2, w, h);
      }
      ctx.restore();
    }

    function drawBgLayer(bgKey, x, base, fh, now, mul, alMul, seed) {
      if (bgKey && st.videoFx[bgKey]) { drawVideoStrip(st.videoFx[bgKey], x, base, fh * 0.92, fh, now, mul, alMul, seed); return; }
      const im = bgImgs[bgKey];
      if (!im || mul <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = alMul;
      if (bgKey === "chama_anim") {
        const nf = 18, fw = im.width / nf, fh0 = im.height;
        const fi = Math.floor((now * 14 + seed * 3) % nf);
        const h = fh * 1.32 * mul, w = h * (fw / fh0);
        ctx.globalAlpha = 0.94 * alMul;
        ctx.drawImage(im, fi * fw, 0, fw, fh0, x - w / 2, base - h + fh * 0.04, w, h);
        if (mul >= 0.95) {
          ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.26 * alMul;
          ctx.drawImage(im, fi * fw, 0, fw, fh0, x - w * 0.44, base - h * 1.04 + fh * 0.04, w * 0.88, h * 1.04);
        }
      } else if (bgKey === "chama") {
        const h = fh * 1.18 * mul, w = h * (im.width / im.height);
        const sx = 1 + 0.06 * Math.sin(now * 6.5 + seed), sy = 0.92 + 0.12 * Math.sin(now * 8.2 + seed * 1.7);
        ctx.translate(x + Math.sin(now * 4.2 + seed) * fh * 0.03, base + fh * 0.03);
        ctx.scale(sx, sy); ctx.globalAlpha = 0.88 * alMul;
        ctx.drawImage(im, -w / 2, -h, w, h);
        if (mul >= 0.95) { ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.35 * alMul; ctx.scale(0.84, 1.08); ctx.drawImage(im, -w / 2, -h, w, h); }
      } else if (bgKey === "vapor") {
        const cnt = mul >= 0.9 ? 3 : 2;
        for (let i = 0; i < cnt; i++) {
          const p = (now * 0.38 + i / cnt + seed * 0.13) % 1;
          const sc = (0.55 + p * 0.65) * mul;
          const w = fh * 0.95 * sc, h = w * (im.height / im.width);
          ctx.globalAlpha = Math.sin(p * 3.1416) * 0.68 * alMul;
          ctx.drawImage(im, x + Math.sin(p * 6.28 + i * 2.1) * fh * 0.16 - w / 2, base - fh * (0.15 + p * 0.85) - h / 2, w, h);
        }
      } else if (bgKey === "halo") {
        const sz = fh * 1.12 * mul, pulse = 0.95 + 0.07 * Math.sin(now * 3.2 + seed);
        ctx.translate(x, base - fh * 0.58); ctx.rotate(now * 0.55); ctx.scale(pulse, pulse); ctx.globalAlpha = 0.86 * alMul;
        ctx.drawImage(im, -sz / 2, -sz / 2, sz, sz);
      } else if (bgKey === "abismo") {
        const sz = fh * 1.18 * mul, pulse = 0.92 + 0.09 * Math.sin(now * 3.8 + seed);
        ctx.translate(x, base - fh * 0.5); ctx.rotate(-now * 0.9); ctx.scale(pulse, pulse); ctx.globalAlpha = 0.86 * alMul;
        ctx.drawImage(im, -sz / 2, -sz / 2, sz, sz);
      } else if (bgKey === "tempestade") {
        const w = fh * 1.28 * mul, h = w * (im.height / im.width);
        const flash = Math.sin(now * 7.5 + seed * 3) > 0.92 ? 1 : 0;
        ctx.translate(x + Math.sin(now * 2.2 + seed) * fh * 0.05, base - fh * 0.72 + Math.sin(now * 3.1 + seed) * fh * 0.03);
        ctx.globalAlpha = (flash ? 1 : 0.88) * alMul;
        ctx.drawImage(im, -w / 2, -h / 2, w, h);
        if (flash) { ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.45 * alMul; ctx.drawImage(im, -w / 2, -h / 2, w, h); }
      } else if (bgKey === "eclipse") {
        const sz = fh * 1.16 * mul, pulse = 0.94 + 0.07 * Math.sin(now * 2.8 + seed);
        ctx.translate(x, base - fh * 0.56); ctx.rotate(now * 0.32); ctx.scale(pulse, pulse); ctx.globalAlpha = 0.9 * alMul;
        ctx.drawImage(im, -sz / 2, -sz / 2, sz, sz);
      } else if (bgKey === "asas" || bgKey === "asas_sombrias") {
        const w = fh * 1.48 * mul, h = w * (im.height / im.width);
        ctx.translate(x, base - fh * 0.56);
        ctx.scale(0.9 + 0.12 * Math.sin(now * 3.8 + seed), 0.96 + 0.06 * Math.cos(now * 3.8 + seed));
        ctx.globalAlpha = 0.92 * alMul;
        ctx.drawImage(im, -w / 2, -h / 2, w, h);
      }
      ctx.restore();
    }

    function drawGndLayer(gndKey, x, base, cw, fh, now, mul, alMul, seed, frontPass) {
      if (gndKey && st.videoFx[gndKey]) { if (!frontPass) drawVideoStrip(st.videoFx[gndKey], x, base, cw, fh, now, mul, alMul, seed); return; }
      const im = gndImgs[gndKey];
      if (!im || mul <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = alMul;
      if (gndKey === "mao") {
        const slots = mul >= 0.95 ? [
          {ox:-cw*0.32,oy:2,sc:0.46,ph:0,flip:false,front:false},
          {ox:cw*0.34,oy:3,sc:0.44,ph:2.1,flip:true,front:false},
          {ox:-cw*0.16,oy:7,sc:0.38,ph:4.2,flip:true,front:true}
        ] : [
          {ox:-cw*0.3,oy:2,sc:0.42,ph:0,flip:false,front:false},
          {ox:cw*0.3,oy:4,sc:0.40,ph:2.5,flip:true,front:true}
        ];
        for (const sl of slots) {
          if (sl.front !== frontPass) continue;
          const cyc = 0.5 + 0.5 * Math.sin(now * 1.9 + sl.ph + seed);
          const h = fh * sl.sc * mul, w = h * (im.width / im.height), gy = base + sl.oy;
          const rise = (0.35 + 0.65 * cyc) * h;
          ctx.save(); ctx.beginPath(); ctx.rect(x + sl.ox - w, gy - h * 1.3, w * 2, h * 1.3); ctx.clip();
          ctx.translate(x + sl.ox, gy + h - rise); ctx.rotate(Math.sin(now * 2.8 + sl.ph) * 0.09);
          if (sl.flip) ctx.scale(-1, 1);
          ctx.globalAlpha = (0.6 + 0.38 * cyc) * alMul;
          ctx.drawImage(im, -w / 2, -h, w, h); ctx.restore();
        }
      } else if (gndKey === "raizes" && !frontPass) {
        const h = fh * 0.58 * mul, w = h * (im.width / im.height);
        ctx.translate(x, base + fh * 0.04); ctx.rotate(Math.sin(now * 2.4 + seed) * 0.04); ctx.globalAlpha = 0.9 * alMul;
        ctx.drawImage(im, -w / 2, -h, w, h);
      } else if (gndKey === "gelo" && !frontPass) {
        const h = fh * (mul >= 0.95 ? 0.56 : 0.46), w = h * (im.width / im.height);
        ctx.globalAlpha = 0.88 * alMul;
        ctx.drawImage(im, x - cw * 0.32 - w * 0.5, base - h + fh * 0.04, w, h);
        ctx.save(); ctx.translate(x + cw * 0.32, base + fh * 0.04); ctx.scale(-1, 1); ctx.drawImage(im, -w * 0.5, -h, w, h); ctx.restore();
      } else if (gndKey === "magma" && !frontPass) {
        const w = cw * 0.92 * mul, h = w * (im.height / im.width);
        ctx.globalAlpha = (0.88 + 0.12 * Math.sin(now * 4.5 + seed)) * alMul;
        ctx.drawImage(im, x - w / 2, base - h + fh * 0.08, w, h);
      } else if (gndKey === "veneno" && !frontPass) {
        const w = cw * 0.94 * mul, h = w * (im.height / im.width);
        ctx.translate(x, base + fh * 0.06); ctx.scale(1, 0.9 + 0.12 * Math.sin(now * 5.2 + seed)); ctx.globalAlpha = 0.9 * alMul;
        ctx.drawImage(im, -w / 2, -h, w, h);
      } else if (gndKey === "areia" && frontPass) {
        const w = cw * 1.08 * mul, h = w * (im.height / im.width);
        ctx.translate(x + Math.sin(now * 5.5 + seed) * cw * 0.08, base + fh * 0.06);
        ctx.scale(0.92 + 0.1 * Math.cos(now * 6.2 + seed), 1); ctx.globalAlpha = 0.86 * alMul;
        ctx.drawImage(im, -w / 2, -h * 0.72, w, h);
      } else if ((gndKey === "selo_sagrado" || gndKey === "circulo_necro" || gndKey === "selo_trovao") && !frontPass) {
        const w = cw * 1.12 * mul, h = w * (im.height / im.width);
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = (0.82 + 0.18 * Math.sin(now * 3.6 + seed)) * alMul;
        ctx.drawImage(im, x - w / 2, base - h * 0.52, w, h);
      }
      ctx.restore();
    }

    // Mesmo desenho do jogo (drawFxItem em src/render/aura.js)
    function drawStudioItem(it, pass, x, base, cw, fh, now, rm, seed) {
      if (!it || !it.k || it.h) return;
      const p = it.p === "g" || it.p === "f" ? it.p : "b";
      const vf = st.videoFx[it.k], lg = !vf && GND_FILES[it.k];
      if (pass === "back" && p === "f") return;
      if (pass === "front" && p !== "f" && !lg) return;
      const mul = (p === "g" ? rm.gnd : rm.bg) * (it.s ?? 1);
      if (mul <= 0.01) return;
      const al = it.a ?? 1, ix = x + (it.x || 0) * fh, ib = base + (it.y || 0) * fh;
      const py = (p === "g" || lg) ? ib : ib - fh * 0.52, r = (it.r || 0) * Math.PI / 180;
      ctx.save();
      if (r || it.m) { ctx.translate(ix, py); if (r) ctx.rotate(r); if (it.m) ctx.scale(-1, 1); ctx.translate(-ix, -py); }
      if (vf) drawVideoStrip(vf, ix, ib, cw, fh, now, mul, al, seed, p === "g" ? "gnd" : "body");
      else if (lg) {
        if (p === "f") { drawGndLayer(it.k, ix, ib, cw, fh, now, mul, al, seed, false); drawGndLayer(it.k, ix, ib, cw, fh, now, mul, al, seed, true); }
        else drawGndLayer(it.k, ix, ib, cw, fh, now, mul, al, seed, pass === "front");
      } else drawBgLayer(it.k, ix, ib, fh, now, mul, al, seed);
      ctx.restore();
    }
    function drawStudioList(list, pass, x, base, cw, fh, now, rm, seed) {
      (list || []).slice(0, FX_MAX).forEach((it, j) => drawStudioItem(it, pass, x, base, cw, fh, now, rm, seed + j * 0.37));
    }
    function drawSelMarker(list, x, base, fh) {
      const it = st.selFx >= 0 && list && list[st.selFx]; if (!it) return;
      const lg = !st.videoFx[it.k] && GND_FILES[it.k];
      const px = x + (it.x || 0) * fh, py = base + (it.y || 0) * fh - ((it.p === "g" || lg) ? 0 : fh * 0.52);
      ctx.save(); ctx.strokeStyle = "#facc15"; ctx.fillStyle = "#facc15"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(px, py, 6, 0, 6.2832); ctx.stroke();
      ctx.beginPath(); ctx.arc(px, py, 2, 0, 6.2832); ctx.fill();
      ctx.restore();
    }

    function drawPreview(nowMs) {
      const now = nowMs / 1000;
      drawThumbs(now);
      ctx.fillStyle = "#121720"; ctx.fillRect(0, 0, PW, PH);
      ctx.strokeStyle = "#ffffff10"; ctx.lineWidth = 1;
      for (let x = 40; x < PW; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, PH); ctx.stroke(); }
      for (let y = 40; y < PH; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(PW, y); ctx.stroke(); }

      if (st.sel) {
        const allList = st.cutSprites.length ? st.cutSprites : st.curSprites;
        const list = (st.focusRar && st.editRar !== "ALL")
          ? allList.filter(it => it.rar === st.editRar)
          : allList;
        const n = Math.max(1, list.length);
        const fh = st.scale === "field" ? 62 : (n === 4 ? 116 : 142);
        const slotW = PW / n, base = PH * 0.81;

        if (st.showRuler) {
          ctx.save();
          // Linha do chão (pés)
          ctx.strokeStyle = "#ffffff28"; ctx.lineWidth = 1; ctx.setLineDash([]);
          ctx.beginPath(); ctx.moveTo(0, base); ctx.lineTo(PW, base); ctx.stroke();
          // Marcas de estatura (Goblin, Anão, Humano, Titã, Deus)
          ctx.font = "700 10px system-ui, sans-serif";
          ctx.textBaseline = "bottom";
          for (const mk of STATURE_MARKS) {
            const ly = base - fh * 1.08 * mk.mul + fh * 0.02;
            if (ly < 8) continue;
            ctx.strokeStyle = mk.col + "66";
            ctx.lineWidth = 1;
            ctx.setLineDash([4, 4]);
            ctx.beginPath(); ctx.moveTo(0, ly); ctx.lineTo(PW, ly); ctx.stroke();
            ctx.setLineDash([]);
            const lx = mk.dir ? PW - 60 : 4;
            ctx.fillStyle = "#0f131acc";
            ctx.fillRect(lx, ly - 13, 56, 13);
            ctx.fillStyle = mk.col;
            ctx.textAlign = "left";
            ctx.fillText(mk.id, lx + 3, ly - 1);
          }
          ctx.restore();
        }

        list.forEach((it, i) => {
          const rfx = effectiveFx(it.rar);
          const scs = frontSchools(st.sel, rfx.front);
          const cx = slotW * (i + 0.5), cw = fh * 0.92;
          const rarc = RAR_COL[it.rar] || "#ffb83d";
          const schc = scs.length ? ((SCH[scs[0]] || EXTRA_FRONT[scs[0]]).c) : SCH[st.sel.s].c;
          const isLeg = it.rar === "L" || it.rar === "D", isEpic = it.rar === "E" || isLeg;
          const rm = RAR_MUL[it.rar] || RAR_MUL.L;

          const frX = (rfx.frX || 0) * fh, frY = (rfx.frY || 0) * fh;

          if (st.editRar === it.rar && n > 1) {
            ctx.save();
            ctx.strokeStyle = rarc + "99";
            ctx.lineWidth = 2;
            ctx.setLineDash([5, 4]);
            ctx.strokeRect(slotW * i + 6, 6, slotW - 12, PH - 12);
            ctx.restore();
          }

          ctx.beginPath(); ctx.ellipse(cx, base, cw * 0.36, fh * 0.12, 0, 0, 6.2832); ctx.fillStyle = "#0008"; ctx.fill();
          ctx.beginPath(); ctx.ellipse(cx, base - 2, cw * 0.34, fh * 0.11, 0, 0, 6.2832); ctx.fillStyle = rarc + "36"; ctx.fill();
          ctx.lineWidth = 2; ctx.strokeStyle = rarc; ctx.stroke();
          ctx.beginPath(); ctx.ellipse(cx, base - 2, cw * 0.27, fh * 0.082, 0, 0, 6.2832); ctx.lineWidth = 1.2; ctx.strokeStyle = schc; ctx.stroke();

          if (isEpic && scs.length) {
            ctx.save(); ctx.globalCompositeOperation = scs[0] === "S" ? "source-over" : "lighter";
            ctx.globalAlpha = (isLeg ? 0.34 : 0.2) * rfx.frA;
            const gr = ctx.createRadialGradient(cx + frX, base + frY - fh * 0.46, 2, cx + frX, base + frY - fh * 0.46, fh * 0.68 * rfx.frS);
            gr.addColorStop(0, schc); gr.addColorStop(1, schc + "00");
            ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(cx + frX, base + frY - fh * 0.46, fh * 0.68 * rfx.frS, 0, 6.2832); ctx.fill(); ctx.restore();
          }

          // Camada 1 (Fundo) e Camada 2 (Chão atrás)
          drawStudioList(rfx.fx, "back", cx, base, cw, fh, now, rm, i * 1.7);

          // Partículas vivas com comportamento próprio por escola (sem "giro de satélite")
          const drawAliveParticles = (back) => {
            if (!scs.length) return;
            const cnt = it.rar === "C" ? 3 : it.rar === "R" ? 5 : it.rar === "E" ? 8 : Math.max(11, scs.length + 4);
            for (let k = 0; k < cnt; k++) {
              const isBack = (k % 3 !== 0);
              if (isBack !== back) continue;
              const sch = scs[k % scs.length], im = auraImgs[sch];
              const h1 = Math.sin(k * 12.9898 + i * 7.13) * 43758.5453;
              const rnd1 = h1 - Math.floor(h1);
              const h2 = Math.sin(k * 78.233 + i * 3.71) * 43758.5453;
              const rnd2 = h2 - Math.floor(h2);
              const speed = sch === "R" ? 2.4 : sch === "W" ? 1.35 : sch === "G" || sch === "pena" ? 0.42 : 0.65;
              const t = (now * speed + rnd1 * 4.3) % 1;
              let px = cx + frX, py = base + frY, rot = 0, sc = 1, al = Math.sin(t * 3.1416);

              if (sch === "R") {
                const step = Math.floor(now * 6 + k * 2.7);
                const rx = Math.sin(step * 17.3 + k) * fh * 0.42;
                const ry = -fh * (0.18 + Math.abs(Math.cos(step * 11.1 + k)) * 0.72);
                px = cx + frX + rx; py = base + frY + ry;
                rot = Math.sin(step * 5.7 + k) * 0.9;
                al = (t < 0.35 ? 1 : 0.15) * (it.rar === "C" ? 0.55 : 0.95);
                sc = 0.75 + rnd2 * 0.5;
              } else if (sch === "G" || sch === "pena") {
                px = cx + frX + (rnd2 - 0.5) * fh * 0.88 + Math.sin(now * 2.2 + k * 2) * fh * 0.12;
                py = base + frY - fh * (1.05 - t * 0.95);
                rot = Math.sin(now * 2.5 + k) * 0.45;
                sc = 0.65 + 0.35 * Math.sin(t * 3.1416);
              } else if (sch === "W") {
                const dir = k % 2 === 0 ? 1 : -1;
                px = cx + frX + dir * fh * (-0.52 + t * 1.04);
                py = base + frY - fh * (0.18 + rnd2 * 0.75) - Math.sin(t * 3.1416) * fh * 0.12;
                rot = dir * -0.15;
                sc = 0.8 + 0.35 * Math.sin(t * 3.1416);
              } else if (sch === "L" || sch === "runa") {
                px = cx + frX + (rnd2 - 0.5) * fh * 0.82;
                py = base + frY - fh * (0.16 + rnd1 * 0.62 + t * 0.24);
                rot = sch === "runa" ? Math.sin(now * 1.4 + k) * 0.25 : (now * 0.6 + k);
                sc = 0.45 + 0.65 * Math.sin(t * 3.1416);
              } else if (sch === "mariposa") {
                px = cx + frX + Math.sin(now * (1.4 + rnd1) + k * 2.1) * fh * 0.46;
                py = base + frY - fh * (0.35 + 0.45 * (0.5 + 0.5 * Math.cos(now * (1.1 + rnd2) + k)));
                rot = Math.cos(now * 2 + k) * 0.25;
                al = 0.92;
              } else {
                px = cx + frX + (rnd2 - 0.5) * fh * 0.78 + Math.sin(now * (2.6 + rnd1 * 2) + k * 3) * fh * 0.09;
                py = base + frY - fh * (0.06 + t * 0.92);
                rot = (sch === "N" || sch === "T") ? (now * (rnd1 > 0.5 ? 1.6 : -1.6) + k) : Math.sin(now * 3 + k) * 0.22;
                sc = (1 - t * 0.45) * (0.72 + rnd2 * 0.42);
              }

              al *= (it.rar === "C" ? 0.52 : 0.92) * rfx.frA;
              const sz = fh * (isLeg ? 0.21 : 0.16) * sc * rfx.frS;
              if (im && al > 0.02) {
                const mx = Math.max(im.width, im.height);
                const dw = (im.width / mx) * sz, dh = (im.height / mx) * sz;
                const flap = sch === "mariposa" ? (0.38 + 0.62 * Math.abs(Math.sin(now * 15 + k))) : 1;
                ctx.save(); ctx.translate(px, py); ctx.rotate(rot); ctx.scale(flap, 1);
                if (EXTRA_FRONT[sch] && EXTRA_FRONT[sch].add) ctx.globalCompositeOperation = "lighter";
                ctx.globalAlpha = al;
                ctx.drawImage(im, -dw / 2, -dh / 2, dw, dh); ctx.restore();
              }
            }
          };

          drawAliveParticles(true);
          const sp = it.canvas || it.img;
          if (sp) {
            const spS = rfx.spS || 1, spX = (rfx.spX || 0) * fh, spY = (rfx.spY || 0) * fh;
            const th = fh * 1.08 * spS, tw = th * (sp.width / sp.height);
            ctx.drawImage(sp, cx + spX - tw / 2, base + spY - th + fh * 0.02, tw, th);
          }
          // Camada 2 (Chão na frente) e Camada 3 (Frente)
          drawStudioList(rfx.fx, "front", cx, base, cw, fh, now, rm, i * 1.7);
          drawAliveParticles(false);
          if (rfx.fx === curList()) drawSelMarker(rfx.fx, cx, base, fh);

          const hasOv = st.fx.byRar && st.fx.byRar[it.rar] && Object.keys(st.fx.byRar[it.rar]).length > 0;
          ctx.fillStyle = rarc; ctx.font = "700 12px system-ui, sans-serif"; ctx.textAlign = "center";
          ctx.fillText((RAR_NAME[it.rar] || it.rar) + (hasOv ? " ●" : ""), cx, base + 22);
        });
      }
      requestAnimationFrame(drawPreview);
    }

    cv.addEventListener("click", e => {
      if (!st.sel || st.sel.tier < 2 || st.sel.tier > 4 || st.focusRar) return;
      const rect = cv.getBoundingClientRect();
      const x = (e.clientX - rect.left) * (PW / rect.width);
      const list = st.cutSprites.length ? st.cutSprites : st.curSprites;
      if (list.length <= 1) return;
      const idx = Math.min(list.length - 1, Math.max(0, Math.floor(x / (PW / list.length))));
      const clickedRar = list[idx].rar;
      st.editRar = (st.editRar === clickedRar) ? "ALL" : clickedRar;
      syncFxControls();
    });

    async function boot() {
      const res = await fetch("/api/catalog");
      const data = await res.json();
      st.heroes = data.heroes; st.cleanArt = data.cleanArt; st.heroFx = data.heroFx || {}; st.videoFx = data.videoFx || {};
      // Tiras dos vídeos importados (tools/import-fx-videos.mjs): aparecem na galeria de efeitos
      for (const [id, vf] of Object.entries(st.videoFx)) {
        const im = new Image(); im.onload = () => videoImgs[vf.key] = im;
        im.src = "/img/fx/fx_" + vf.key + ".png";
      }
      syncFilters();
      selectHero(st.heroes.find(h => h.id === "dragoaArq") || st.heroes[0]);
      requestAnimationFrame(drawPreview);
    }
    boot();
  </script>
</body>
</html>`;

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://127.0.0.1:${PORT}`);
    if (req.method === 'GET' && url.pathname === '/') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(STUDIO_HTML);
      return;
    }
    if (req.method === 'GET' && url.pathname === '/api/catalog') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ heroes: readHeroes(), cleanArt: readCleanArt(), heroFx: readHeroFx(), videoFx: readVideoFx() }));
      return;
    }
    if (req.method === 'GET' && url.pathname.startsWith('/img/')) {
      const rel = url.pathname.slice('/img/'.length).replace(/\.\./g, '');
      const full = path.resolve(PUB_IMG, rel);
      if (!full.startsWith(PUB_IMG) || !fs.existsSync(full)) { res.writeHead(404); res.end('Not found'); return; }
      const ext = path.extname(full).toLowerCase();
      const ct = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
      res.writeHead(200, { 'Content-Type': ct, 'Cache-Control': 'no-store' });
      fs.createReadStream(full).pipe(res);
      return;
    }
    if (req.method === 'POST' && url.pathname === '/api/save-fx') {
      const { heroId, fx } = await readJsonBody(req);
      if (!/^[a-zA-Z0-9_]+$/.test(heroId || '')) throw new Error('heroId inválido');
      const fxMap = readHeroFx();
      const entry = normalizeFxEntry(fx);
      fxMap[heroId] = entry;
      const out = writeAuraTables(null, fxMap);
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ ok: true, record: serializeFxEntry(heroId, entry), ...out }));
      return;
    }
    if (req.method === 'POST' && url.pathname === '/api/save') {
      const { heroId, markClean, fx, files } = await readJsonBody(req);
      if (!/^[a-zA-Z0-9_]+$/.test(heroId || '')) throw new Error('heroId inválido');
      if (!Array.isArray(files) || !files.length) throw new Error('Nenhum arquivo enviado');
      const saved = [];
      for (const f of files) {
        if (!/^[a-zA-Z0-9_]+\.png$/.test(f.name || '')) throw new Error('Nome inválido: ' + f.name);
        const m = String(f.dataUrl || '').match(/^data:image\/png;base64,(.+)$/);
        if (!m) throw new Error('PNG inválido: ' + f.name);
        fs.writeFileSync(path.join(PUB_IMG, f.name), Buffer.from(m[1], 'base64'));
        saved.push(f.name);
      }
      // WebP ao lado do PNG (é o que o jogo carrega); se falhar, o build publica o PNG
      let webp = '';
      try { const r = await syncSpirits(ROOT, { names: saved }); webp = r.made + ' WebP'; }
      catch (e) { webp = 'WebP não gerado: ' + e.message; console.warn('[sprite-studio] ' + webp); }
      const cleanMap = readCleanArt();
      if (markClean) cleanMap[heroId] = 1;
      const fxMap = readHeroFx();
      let record = '';
      if (fx) {
        const entry = normalizeFxEntry(fx);
        fxMap[heroId] = entry;
        record = serializeFxEntry(heroId, entry);
      }
      const out = writeAuraTables(cleanMap, fxMap);
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ ok: true, saved, webp, record, ...out }));
      return;
    }
    if (req.method === 'POST' && url.pathname === '/api/toggle-clean') {
      const { heroId } = await readJsonBody(req);
      if (!/^[a-zA-Z0-9_]+$/.test(heroId || '')) throw new Error('heroId inválido');
      const cleanMap = readCleanArt();
      if (cleanMap[heroId]) delete cleanMap[heroId]; else cleanMap[heroId] = 1;
      const out = writeAuraTables(cleanMap, null);
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ ok: true, ...out }));
      return;
    }
    res.writeHead(404); res.end('Not found');
  } catch (e) {
    res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ ok: false, error: e.message }));
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`[sprite-studio] PC:      http://127.0.0.1:${PORT}`);
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const ni of nets[name] || []) {
      if (ni.family === 'IPv4' && !ni.internal) {
        console.log(`[sprite-studio] Celular: http://${ni.address}:${PORT} (${name})`);
      }
    }
  }
});
