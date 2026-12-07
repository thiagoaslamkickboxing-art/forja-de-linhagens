// ================= Efeitos da batalha em GPU (PixiJS / WebGL) — cena 'battle' =================
// Usa a PIXI.Application única de src/pixi/pixi-core.js.
// Desenha G.parts, bloom, impactos por escola, crítico, reações, chefe, clima e rachaduras na muralha.
import { core, ensurePixi, pixiWanted, pixiWarn } from './pixi-core.js';

const warn = (msg, e) => pixiWarn('gpu-fx', msg, e);

const api = { on: false, lite: false, frame() {}, fuse() {}, boom() {}, hit() {}, crit() {}, react() {}, bossIn() {}, bossOut() {} };
window.GPUFX = api;

// ---------- presets por escola (unidades do jogo: casas/s; grav > 0 puxa para baixo) ----------
const SCHOOL = {
  F: { col: ['#ff9a3d', '#ffd166', '#ff5a2a'], n: 6, spd: 1.6, grav: -2.2, life: 0.55, size: 0.06, tex: 'glow' },
  G: { col: ['#bfefff', '#ffffff', '#7fd6ff'], n: 6, spd: 2.4, grav: 5, life: 0.45, size: 0.06, tex: 'star' },
  R: { col: ['#fff27a', '#ffffff', '#9fd3ff'], n: 5, spd: 3.2, grav: 0, life: 0.25, size: 0.05, tex: 'star', bolt: 1 },
  N: { col: ['#9be36a', '#d9ff9e', '#5fbf3a'], n: 5, spd: 1.2, grav: 1.2, life: 0.8, size: 0.055, tex: 'glow' },
  S: { col: ['#b46bff', '#6a2fb3', '#e0b8ff'], n: 5, spd: 0.9, grav: -0.6, life: 0.7, size: 0.09, tex: 'glow' },
  L: { col: ['#ffe9a3', '#ffffff', '#ffd166'], n: 5, spd: 1.4, grav: -1.6, life: 0.6, size: 0.06, tex: 'star' },
  W: { col: ['#bff6ea', '#ffffff', '#8fe3cf'], n: 6, spd: 2.2, grav: -0.8, life: 0.5, size: 0.06, tex: 'soft', flat: 0.5 },
  T: { col: ['#c48a4a', '#8a5a2a', '#e0b27a'], n: 6, spd: 2.0, grav: 6, life: 0.5, size: 0.07, tex: 'glow' },
};
const CLIMA = {
  forest: { n: 18, col: ['#d9ff7a', '#fff6a0'], vx: [-6, 6], vy: [-8, 4], size: [2, 3.5], life: [3, 6], blink: 1, tint: '#1b3a10', tintA: 0.10 },
  swamp: { n: 14, col: ['#a8c9b0', '#cfe8d6'], vx: [6, 14], vy: [-2, 2], size: [10, 22], life: [5, 9], fog: 1, tint: '#0c2a26', tintA: 0.16 },
  sand: { n: 34, col: ['#f1ddb0', '#d9b878'], vx: [40, 80], vy: [-4, 6], size: [1.2, 2.4], life: [2, 4], tint: '#5a3c10', tintA: 0.08 },
  snow: { n: 42, col: ['#ffffff', '#e6f4ff'], vx: [-10, 10], vy: [18, 36], size: [1.5, 3.2], life: [6, 10], tint: '#1a3a5a', tintA: 0.08 },
  lava: { n: 30, col: ['#ff8a3d', '#ffcf6b', '#ff4a1a'], vx: [-8, 8], vy: [-40, -18], size: [1.4, 3], life: [2, 4], tint: '#5a1000', tintA: 0.14 },
  abyss: { n: 22, col: ['#b46bff', '#3a1a6a', '#e0b8ff'], vx: [-6, 6], vy: [-14, -4], size: [1.5, 3.5], life: [3, 6], blink: 1, tint: '#1a0630', tintA: 0.18 },
};
const rr = (a) => a[0] + Math.random() * (a[1] - a[0]);
const pick = (a) => a[Math.floor(Math.random() * a.length)];

let _built = false;

function setupBattle() {
  if (_built || !core.app) return;
  _built = true;
  const { PIXI, TEX, battleRoot } = core;
  const { glow: texGlow, soft: texSoft, star: texStar, vig: texVig } = TEX;

  const ambC = new PIXI.Container(), partsC = new PIXI.Container(), fxC = new PIXI.Container();
  const gfx = new PIXI.Graphics(); gfx.blendMode = 'add';
  const wallG = new PIXI.Graphics();
  const tint = new PIXI.Sprite(texVig), vig = new PIXI.Sprite(texVig);
  tint.alpha = 0; vig.tint = 0x000000; vig.alpha = 0;
  battleRoot.addChild(tint, ambC, partsC, fxC, gfx, wallG, vig);

  const pool = [];
  const sprite = () => { const s = new PIXI.Sprite(texGlow); s.anchor.set(0.5); partsC.addChild(s); pool.push(s); return s; };
  const fx = [], rings = [], bolts = [], amb = [];
  let last = performance.now(), curTh = null;
  const colNum = c => core.colNum(c);
  const lightTheme = () => { try { const th = TH[G.bgTh || G.ph.th]; return !!(th && th.light); } catch (e) { return false; } };
  const cap = () => core.lite ? 260 : 520;

  function emit(x, y, o) {
    const n = Math.round((o.n || 8) * (core.lite ? 0.5 : 1)), cols = [].concat(o.col || '#fff');
    for (let i = 0; i < n && fx.length < cap(); i++) {
      const a = Math.random() * 6.283, v = (o.spd || 1.5) * (0.35 + Math.random() * 0.75);
      const s = new PIXI.Sprite(TEX[o.tex === 'mix' ? (Math.random() < 0.5 ? 'star' : 'glow') : (o.tex || 'glow')]);
      s.anchor.set(0.5); s.tint = colNum(cols[i % cols.length]); s.blendMode = o.blend || 'add'; fxC.addChild(s);
      fx.push({ s, x: x + (o.jit || 0) * (Math.random() - 0.5), y: y + (o.jit || 0) * (Math.random() - 0.5), vx: Math.cos(a) * v, vy: Math.sin(a) * v * (o.flat || 1) - (o.up || 0),
        g: o.grav || 0, drag: o.drag || 0.97, t: -(o.delay || 0), max: (o.life || 0.6) * (0.6 + Math.random() * 0.6), r: (o.size || 0.06) * (0.6 + Math.random() * 0.8),
        grow: o.grow || 0, rot: (Math.random() - 0.5) * 8, a0: o.alpha || 1 });
    }
  }
  function ring(x, y, col, r1, max, o) { rings.push({ x, y, c: colNum(col), r1, t: -((o && o.delay) || 0), max, w: (o && o.w) || 7, flash: o && o.flash }); }
  function bolt(x, y, col) { bolts.push({ x, y, c: colNum(col || '#fff7b0'), t: 0, max: 0.14, seg: Array.from({ length: 5 }, () => (Math.random() - 0.5) * 0.5) }); }
  function flashAt(x, y, col, r, max, delay) { emit(x, y, { n: 1, col, spd: 0, life: max, size: r * 0.8, tex: 'glow', delay, alpha: 0.55, grow: 1.0 }); }

  api.fuse = (x, y, rar, tier, divine) => {
    if (!api.on) return;
    try {
      const col = divine ? '#fff6c4' : (rar !== 'C' && RAR[rar] ? RAR[rar].c : '#ffd66b'), k = divine ? 2.2 : 1 + 0.2 * ((tier || 2) - 2) + (rar === 'L' || rar === 'S' ? 0.5 : rar === 'E' ? 0.25 : 0);
      flashAt(x, y, col, 0.75 * k, 0.4);
      ring(x, y, col, 1.0 * k, 0.45); if (k > 1.6) ring(x, y, '#ffffff', 1.5 * k, 0.6, { delay: 0.08 });
      emit(x, y, { n: Math.round(14 * k), col: [col, '#ffffff'], spd: 2.4 * k, life: 0.7, size: 0.07, tex: 'mix', grav: 4.5, up: 0.8 });
    } catch (e) { warn('fusão', e); }
  };
  api.boom = (x, y) => {
    if (!api.on) return;
    try {
      flashAt(x, y, '#ff9a3d', 2.6, 0.55, 0.26); flashAt(x, y, '#fff2b0', 1.2, 0.3, 0.26);
      ring(x, y, '#ff7a2a', 1.9, 0.5, { delay: 0.26 });
      emit(x, y, { n: 34, col: ['#ffb45a', '#ff6a2a', '#ffe3a0'], spd: 3.4, life: 0.9, size: 0.08, tex: 'mix', grav: 4.5, up: 1.2, delay: 0.26 });
    } catch (e) { warn('meteoro', e); }
  };
  const hitT = {};
  api.hit = (sch, x, y, big) => {
    if (!api.on) return;
    const P0 = SCHOOL[sch]; if (!P0) return;
    const now = performance.now(); if (now - (hitT[sch] || 0) < 35) return; hitT[sch] = now;
    emit(x, y - 0.1, { n: Math.round(P0.n * (big || 1)), col: P0.col, spd: P0.spd, grav: P0.grav, life: P0.life, size: P0.size * (big || 1), tex: P0.tex, jit: 0.15 });
    if (P0.bolt && Math.random() < 0.35) bolt(x, y, '#fff7b0');
  };
  api.crit = (x, y) => {
    if (!api.on) return;
    flashAt(x, y - 0.2, '#ffffff', 0.55, 0.22);
    emit(x, y - 0.2, { n: 10, col: ['#ffffff', '#fff2b0'], spd: 3.2, life: 0.35, size: 0.06, tex: 'star', flat: 0.7 });
  };
  const REACT = {
    vapor: (x, y) => { emit(x, y, { n: 14, col: ['#ffd9b0', '#cfe0ef', '#ffc890'], spd: 0.9, grav: -1.4, life: 0.9, size: 0.11, tex: 'soft', grow: 1.2, jit: 0.35, alpha: 0.45 }); ring(x, y, '#ffcf86', 1.1, 0.4); },
    praga: (x, y) => { emit(x, y, { n: 18, col: ['#7fd14f', '#4fa82a', '#a6ff5c'], spd: 1.3, grav: 0, life: 1.1, size: 0.1, tex: 'soft', grow: 1.0, flat: 0.6, alpha: 0.5 }); ring(x, y, '#86d957', 1.5, 0.6); },
    estilhacar: (x, y) => { flashAt(x, y, '#9eeeff', 0.9, 0.25); emit(x, y, { n: 20, col: ['#ffffff', '#9eeeff', '#5fc8ff'], spd: 4, grav: 6, life: 0.6, size: 0.07, tex: 'star' }); },
    eclipse: (x, y) => { emit(x, y, { n: 1, col: '#1a0630', spd: 0, life: 0.7, size: 1.1, tex: 'soft', blend: 'normal', grow: 1.5, alpha: 0.85 }); ring(x, y, '#e8a8ff', 1.3, 0.6, { w: 10 }); emit(x, y, { n: 14, col: ['#e8a8ff', '#b46bff'], spd: 2, life: 0.6, size: 0.06, tex: 'star' }); },
    prisao: (x, y) => { ring(x, y, '#b6e3ff', 0.9, 0.5); ring(x, y, '#ffe9a3', 0.6, 0.5, { delay: 0.1 }); emit(x, y, { n: 16, col: ['#b6e3ff', '#ffffff'], spd: 1.6, life: 0.8, size: 0.06, tex: 'star', flat: 0.5, drag: 0.9 }); },
  };
  api.react = (key, x, y) => { if (!api.on) return; try { const f = REACT[key]; if (f) f(x, y); } catch (e) { warn('reação', e); } };
  let vigT = 0, vigMax = 0, vigCol = 0;
  api.bossIn = (x, y) => {
    if (!api.on) return;
    vigT = vigMax = 1.6; vigCol = 0x5a0000;
    ring(x, y, '#ff5a3a', 2.6, 0.7, { w: 10 }); ring(x, y, '#ffd166', 1.8, 0.6, { delay: 0.12 });
    emit(x, y + 0.3, { n: 30, col: ['#cfc7b0', '#8a7a5a'], spd: 2.2, life: 1.1, size: 0.12, tex: 'soft', blend: 'normal', flat: 0.35, grav: 0.5, alpha: 0.7 });
  };
  api.bossOut = (x, y) => {
    if (!api.on) return;
    vigT = vigMax = 1.0; vigCol = 0x000000;
    for (let i = 0; i < 3; i++) emit(x + (Math.random() - 0.5) * 0.6, y + (Math.random() - 0.5) * 0.4, { n: 1, col: i === 1 ? '#fff2b0' : '#ffb84a', spd: 0, life: 0.45, size: 0.7 + i * 0.2, tex: 'glow', delay: i * 0.18, alpha: 0.45, grow: 0.8 });
    ring(x, y, '#ffd166', 3.2, 0.8); ring(x, y, '#ffffff', 2.2, 0.6, { delay: 0.2 });
    emit(x, y, { n: 60, col: ['#ffd166', '#ffffff', '#ff9a3d'], spd: 4.2, life: 1.2, size: 0.08, tex: 'mix', grav: 4, up: 1.5, delay: 0.1 });
  };

  const wrap = (name, after) => {
    const orig = window[name]; if (typeof orig !== 'function' || orig.__gpu) return;
    const w = function () { const r = orig.apply(this, arguments); try { if (api.on) after.apply(null, arguments); } catch (e) { warn('gancho ' + name, e); } return r; };
    w.__gpu = 1; window[name] = w;
  };
  wrap('fxImpact', (sch, x, y, big) => api.hit(sch, x, y, Math.min(2, big || 1)));
  wrap('fxReact', (key, e) => e && api.react(key, e.x, e.y - 0.2));
  wrap('fxSpawn', (key, x, y) => { if (key === 're_critico') api.crit(x, y); });

  function ambSpawn(cfg, init) {
    const s = new PIXI.Sprite(cfg.fog ? texSoft : texGlow); s.anchor.set(0.5); s.blendMode = 'add'; s.tint = colNum(pick(cfg.col)); ambC.addChild(s);
    amb.push({ s, x: Math.random() * W, y: init ? Math.random() * eH : (cfg.vy[0] > 0 ? -10 : cfg.vy[1] < 0 ? eH + 10 : Math.random() * eH), vx: rr(cfg.vx), vy: rr(cfg.vy), r: rr(cfg.size), t: init ? Math.random() * 3 : 0, max: rr(cfg.life), ph: Math.random() * 6.28, cfg });
  }
  function ambReset(th) {
    for (const a of amb) a.s.destroy(); amb.length = 0; curTh = th;
    const cfg = CLIMA[th]; tint.alpha = 0; if (!cfg) return;
    tint.tint = colNum(cfg.tint); tint.alpha = cfg.tintA;
    if (!core.lite) for (let i = 0; i < cfg.n; i++) ambSpawn(cfg, true);
  }
  core.onLite(() => { api.lite = true; ambReset(curTh); });

  let lastWallT = 0, crackSeed = 1, crackLv = -1;
  const crackPaths = [];
  function crackBuild() {
    crackPaths.length = 0; let s = crackSeed; const R = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    for (let i = 0; i < 8; i++) { const pts = [[R(), 0]]; let x = pts[0][0]; for (let k = 1; k <= 4; k++) { x += (R() - 0.5) * 0.06; pts.push([x, k / 4]); } crackPaths.push(pts); }
  }

  api.frame = () => {
    if (!api.on || !core.active) return;
    try {
      if (!G) return;
      core.attachTo('battle');
      core.resize(W, H, dpr);
      tint.width = vig.width = W; tint.height = vig.height = H;

      const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
      core.tickFps(dt, 'gpu-fx');
      api.lite = core.lite;

      if (G.shake > 0 && FXQ.shake > 0) battleRoot.position.set((Math.random() - 0.5) * 8 * FXQ.shake * G.shake / 0.35, (Math.random() - 0.5) * 8 * FXQ.shake * G.shake / 0.35);
      else battleRoot.position.set(0, 0);
      const light = lightTheme(), bm = light ? 'normal' : 'add';

      const ps = G.parts;
      for (let i = 0; i < ps.length; i++) {
        const p = ps[i], s = pool[i] || sprite(), xy = P2(p.x, p.y), pr = p.r * fh * sc(p.y);
        s.texture = p.star ? texStar : texGlow; s.blendMode = bm; s.visible = true;
        s.position.set(xy[0], xy[1]); s.scale.set(pr * (p.star ? 3.6 : 3.4) / 64); s.tint = p.col; s.alpha = 0.85 * Math.max(0, p.t / p.l);
      }
      for (let i = ps.length; i < pool.length; i++) pool[i].visible = false;

      for (let i = fx.length - 1; i >= 0; i--) {
        const q = fx[i]; q.t += dt;
        if (q.t < 0) { q.s.visible = false; continue; }
        if (q.t >= q.max) { q.s.destroy(); fx.splice(i, 1); continue; }
        q.vy += q.g * dt; q.vx *= q.drag; q.vy *= q.drag; q.x += q.vx * dt; q.y += q.vy * dt;
        const k = 1 - q.t / q.max, xy = P2(q.x, q.y); q.s.visible = true; q.s.position.set(xy[0], xy[1]); q.s.rotation += q.rot * dt;
        q.s.scale.set(q.r * fh * sc(q.y) * 5 * (q.grow ? 1 + q.grow * (1 - k) : k) / 64); q.s.alpha = q.a0 * (q.grow ? Math.min(1, k * 1.6) : k);
      }
      gfx.clear();
      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i]; r.t += dt; if (r.t < 0) continue;
        const k = r.t / r.max; if (k >= 1) { rings.splice(i, 1); continue; }
        const e = 1 - Math.pow(1 - k, 3), xy = P2(r.x, r.y), s = sc(r.y), rx = Math.max(1, r.r1 * e * fh * s), ry = rx * 0.55;
        gfx.ellipse(xy[0], xy[1], rx, ry).stroke({ width: Math.max(1, r.w * (1 - k)), color: r.c, alpha: 1 - k });
        gfx.ellipse(xy[0], xy[1], rx * 0.92, ry * 0.92).stroke({ width: Math.max(1, 2.2 * r.w * (1 - k)), color: r.c, alpha: 0.25 * (1 - k) });
      }
      for (let i = bolts.length - 1; i >= 0; i--) {
        const b = bolts[i]; b.t += dt; if (b.t >= b.max) { bolts.splice(i, 1); continue; }
        const a = 1 - b.t / b.max, top = P2(b.x + 0.15, b.y - 1.3), bot = P2(b.x, b.y);
        gfx.moveTo(top[0], top[1]);
        for (let j = 0; j < b.seg.length; j++) { const f = (j + 1) / (b.seg.length + 1); gfx.lineTo(top[0] + (bot[0] - top[0]) * f + b.seg[j] * cw, top[1] + (bot[1] - top[1]) * f); }
        gfx.lineTo(bot[0], bot[1]).stroke({ width: 2.5, color: b.c, alpha: a });
      }

      for (const e of G.enemies) if (e.boss && !e.__gpuIn) { e.__gpuIn = 1; api.bossIn(e.x, Math.max(0.3, e.y)); }
      api._boss = api._boss || new Set();
      for (const e of G.enemies) if (e.boss) api._boss.add(e);
      for (const e of api._boss) if (e.dead) { api._boss.delete(e); if (!G.over || G.lives > 0) api.bossOut(e.x, e.y); } else if (!G.enemies.includes(e)) api._boss.delete(e);
      if (vigT > 0) { vigT -= dt; const k = Math.max(0, vigT / vigMax); vig.tint = vigCol; vig.alpha = 0.75 * Math.sin(Math.min(1, k) * Math.PI); } else vig.alpha = 0;

      const th = G.bgTh || (G.ph && G.ph.th);
      if (th !== curTh) ambReset(th);
      const cfg = CLIMA[th];
      if (cfg && !core.lite) {
        for (let i = amb.length - 1; i >= 0; i--) {
          const a = amb[i]; a.t += dt; a.x += a.vx * dt + (cfg.blink ? Math.sin(now / 900 + a.ph) * 6 * dt : 0); a.y += a.vy * dt;
          const k = a.t / a.max;
          if (k >= 1 || a.x < -30 || a.x > W + 30 || a.y < -30 || a.y > eH + 30) { a.s.destroy(); amb.splice(i, 1); continue; }
          a.s.position.set(a.x, a.y); a.s.scale.set(a.r * (cfg.fog ? 3 : 4) / 64);
          a.s.alpha = Math.sin(k * Math.PI) * (cfg.blink ? 0.45 + 0.55 * Math.abs(Math.sin(now / 400 + a.ph)) : cfg.fog ? 0.35 : 0.8);
        }
        while (amb.length < cfg.n) ambSpawn(cfg, false);
      }

      if (G.seed !== crackSeed) { crackSeed = G.seed || 1; crackBuild(); crackLv = -1; }
      const ml = G.maxLives || 100, dmg = Math.max(0, 1 - G.lives / ml), wy = eH + FROWS * fh, wh2 = Math.max(10, H - wy);
      // com as artes do HUD (render/hud-art.js) a muralha já mostra o dano por trecho: sem rachaduras desenhadas por cima
      const lv = (typeof HUDA !== 'undefined' && HUDA.ok) ? 0 : Math.min(8, Math.floor(dmg * 10));
      if (lv !== crackLv) {
        crackLv = lv; wallG.clear();
        for (let i = 0; i < lv; i++) {
          const pts = crackPaths[i]; wallG.moveTo(pts[0][0] * W, wy + pts[0][1] * wh2 * 0.6);
          for (let k = 1; k < pts.length; k++) wallG.lineTo(pts[k][0] * W, wy + pts[k][1] * wh2 * 0.6);
          wallG.stroke({ width: 2, color: 0x140c08, alpha: 0.75 });
        }
      }
      if (G.wallT > lastWallT + 0.05) {
        const x = Math.random() * (LANES - 1);
        emit(x, EROWS + FROWS - 0.1, { n: 8, col: ['#8a7a5a', '#5a4a3a', '#cfc7b0'], spd: 1.8, grav: 7, up: 1.2, life: 0.6, size: 0.06, tex: 'glow', blend: 'normal', alpha: 0.9 });
      }
      lastWallT = G.wallT || 0;

      core.render(battleRoot, true);
    } catch (e) { core.fail('gpu-fx', 'erro no quadro; voltando ao Canvas 2D', e); }
  };
}

core.onState(active => {
  if (active) setupBattle();
  api.on = !!(active && _built);
  api.lite = core.lite;
  window.__gpuParts = api.on;
});

if (pixiWanted()) {
  ensurePixi().catch(e => core.fail('gpu-fx', 'não iniciou; usando Canvas 2D', e));
}
