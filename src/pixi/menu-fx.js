// ================= Efeitos dos menus em GPU (PixiJS / WebGL) — cena 'menu' =================
// Usa a mesma PIXI.Application de src/pixi/pixi-core.js.
// Substitui o Canvas 2D do fundo (stepMenuBg) quando ativo, com brasas, fagulhas, bruma de calor
// por aba, paralaxe do giroscópio (gyroSub), rastro na troca de aba, explosões de recompensa e holo.
import { core, ensurePixi, pixiWanted, pixiWarn } from './pixi-core.js';

const TAB_PAL = {
  F: { glow: '#ff9632', cols: ['#ffd46e', '#ff8e30', '#ff5a1f'], haze: '#c84814' }, // Jogar (forja)
  H: { glow: '#ffb84a', cols: ['#ffe09a', '#ff9e3d', '#d97828'], haze: '#8a3e12' }, // Heróis
  L: { glow: '#ffd65c', cols: ['#fff0a6', '#ffb83d', '#e0485a'], haze: '#7a2820' }, // Loja
  B: { glow: '#66c8ff', cols: ['#d6f4ff', '#66c8ff', '#ffd66b'], haze: '#1a4268' }, // Baús
  D: { glow: '#ff6644', cols: ['#ffaa66', '#ff4d2e', '#ffd46e'], haze: '#681414' }, // Desafios
  M: { glow: '#e8c468', cols: ['#fff2b8', '#e8b852', '#a8d878'], haze: '#5a4414' }, // Missões
  P: { glow: '#ff8a2a', cols: ['#ffd85c', '#ff6a1f', '#e03048'], haze: '#7a1820' }, // Passe da Forja
};

const ISLE_PAL = {
  forest:  { glow: '#9be36a', cols: ['#d9ff7a', '#fff6a0', '#7fd14f'], haze: '#1e4a18' },
  swamp:   { glow: '#66d9a8', cols: ['#a8f0c8', '#5ec89c', '#d8ffe8'], haze: '#103c32' },
  sand:    { glow: '#f0c468', cols: ['#ffe6a8', '#e8b454', '#fff0c8'], haze: '#6a4414' },
  snow:    { glow: '#8fd8ff', cols: ['#ffffff', '#bfefff', '#7fc8ff'], haze: '#1a4268' },
  lava:    { glow: '#ff7a28', cols: ['#ffd46e', '#ff7a28', '#ff3c18'], haze: '#7a1808' },
  abyss:   { glow: '#b46bff', cols: ['#e0b8ff', '#b46bff', '#7a38cc'], haze: '#2c0a52' },
  endless: { glow: '#c87aff', cols: ['#f0c8ff', '#a855ff', '#ff7ae0'], haze: '#360a5e' },
};

const api = {
  on: false,
  tab() {},
  isle() {},
  burst() {},
  claim() {},
  holo() {},
  frame() {},
};
window.MENUFX = api;

let _built = false;
let _curTab = 'F';
let _curIsle = null;
let _gx = 0, _gy = 0;

function setupMenu() {
  if (_built || !core.app) return;
  _built = true;
  const { PIXI, TEX, menuRoot } = core;
  const { glow: texGlow, soft: texSoft, star: texStar } = TEX;

  const hazeC = new PIXI.Container();
  const flyC = new PIXI.Container();
  const emberC = new PIXI.Container();
  const burstC = new PIXI.Container();
  const gfx = new PIXI.Graphics(); gfx.blendMode = 'add';
  menuRoot.addChild(hazeC, flyC, emberC, burstC, gfx);

  // Brilho pulsante da forja + bruma de calor
  const forgeS = new PIXI.Sprite(texGlow);
  forgeS.anchor.set(0.5); forgeS.blendMode = 'add';
  const hazeS = new PIXI.Sprite(texSoft);
  hazeS.anchor.set(0.5); hazeS.blendMode = 'add';
  hazeC.addChild(hazeS, forgeS);

  const embers = [], flies = [], sparks = [], rings = [], holos = [];
  let tAcc = 0, mw = 0, mh = 0;
  const colNum = c => core.colNum(c);
  const pal = () => (_curTab === 'F' && _curIsle && ISLE_PAL[_curIsle]) ? ISLE_PAL[_curIsle] : (TAB_PAL[_curTab] || TAB_PAL.F);
  const maxEmbers = () => core.lite ? 14 : 34;
  const maxFlies = () => core.lite ? 8 : 18;

  function forgeXY(w, h) {
    const iw = 1080, ih = 1920, sc2 = Math.max(w / iw, h / ih);
    const dw = iw * sc2, dh = ih * sc2;
    return [(w - dw) / 2 + dw * 0.415, (h - dh) / 2 + dh * 0.515, Math.min(dw, dh)];
  }

  function spawnEmber(init) {
    const w = mw || window.innerWidth || 390, h = mh || window.innerHeight || 844;
    const [fx, fy, sc2] = forgeXY(w, h);
    const sp = Math.max(20, sc2 * 0.055);
    const p = pal(), col = p.cols[Math.floor(Math.random() * p.cols.length)];
    const s = new PIXI.Sprite(Math.random() < 0.28 ? texStar : texGlow);
    s.anchor.set(0.5); s.blendMode = 'add'; s.tint = colNum(col);
    emberC.addChild(s);
    return {
      s,
      x: fx + (Math.random() - 0.5) * sp * 2.2,
      y: init ? fy - Math.random() * h * 0.55 : fy + (Math.random() - 0.5) * 16,
      vx: (Math.random() - 0.5) * 18,
      vy: -(24 + Math.random() * 44),
      life: init ? Math.random() * 3.2 : 2.0 + Math.random() * 2.5,
      max: 4.2,
      r: 2.0 + Math.random() * 3.4,
      ph: Math.random() * 6.283,
    };
  }

  function spawnFly() {
    const w = mw || window.innerWidth || 390, h = mh || window.innerHeight || 844;
    const side = Math.random();
    let x, y;
    if (side < 0.38) { x = Math.random() * w * 0.28; y = h * (0.14 + Math.random() * 0.78); }
    else if (side < 0.76) { x = w * (0.72 + Math.random() * 0.28); y = h * (0.14 + Math.random() * 0.78); }
    else { x = w * (0.1 + Math.random() * 0.8); y = h * (0.72 + Math.random() * 0.24); }
    const s = new PIXI.Sprite(texGlow);
    s.anchor.set(0.5); s.blendMode = 'add'; s.tint = 0xe6f89a;
    flyC.addChild(s);
    return { s, x, y, vx: (Math.random() - 0.5) * 10, vy: (Math.random() - 0.5) * 8, r: 2.2 + Math.random() * 2.8, ph: Math.random() * 6.283, sp: 1.2 + Math.random() * 1.8 };
  }

  function emitSparks(x, y, cols, n, opts) {
    const o = opts || {};
    const cnt = Math.round(n * (core.lite ? 0.5 : 1));
    for (let i = 0; i < cnt && sparks.length < 180; i++) {
      const a = o.ang != null ? o.ang + (Math.random() - 0.5) * (o.spread || 1.2) : Math.random() * 6.283;
      const spd = (o.spd || 140) * (0.4 + Math.random() * 0.8);
      const s = new PIXI.Sprite(Math.random() < 0.55 ? texStar : texGlow);
      s.anchor.set(0.5); s.blendMode = 'add'; s.tint = colNum(cols[i % cols.length]);
      burstC.addChild(s);
      sparks.push({
        s,
        x: x + (Math.random() - 0.5) * (o.jit || 12),
        y: y + (Math.random() - 0.5) * (o.jit || 12),
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - (o.up || 0),
        g: o.grav != null ? o.grav : 220,
        t: 0,
        max: (o.life || 0.75) * (0.65 + Math.random() * 0.55),
        r: (o.size || 8) * (0.6 + Math.random() * 0.7),
        rot: (Math.random() - 0.5) * 7,
      });
    }
  }

  function syncAmbientCount() {
    while (embers.length < maxEmbers()) embers.push(spawnEmber(true));
    while (embers.length > maxEmbers()) { const e = embers.pop(); e.s.destroy(); }
    while (flies.length < maxFlies()) flies.push(spawnFly());
    while (flies.length > maxFlies()) { const f = flies.pop(); f.s.destroy(); }
  }
  syncAmbientCount();
  core.onLite(syncAmbientCount);

  if (typeof window.gyroSub === 'function') {
    window.gyroSub((gx, gy) => { _gx = gx; _gy = gy; });
  }

  // ---------- API pública window.MENUFX ----------
  api.tab = (t) => {
    _curTab = t || 'F';
    if (!api.on || !core.active) return;
    const p = pal();
    for (const e of embers) e.s.tint = colNum(p.cols[Math.floor(Math.random() * p.cols.length)]);
    const w = mw || window.innerWidth || 390, h = mh || window.innerHeight || 844;
    const y = h - 78;
    for (let i = 0; i < 6; i++) {
      emitSparks(w * (0.12 + 0.76 * (i / 5)), y, p.cols, 3, { spd: 95, up: 65, grav: 110, life: 0.55, size: 7, jit: 16 });
    }
  };

  api.isle = (theme) => {
    _curIsle = theme || null;
    if (!api.on || !core.active || _curTab !== 'F') return;
    const p = pal();
    for (const e of embers) e.s.tint = colNum(p.cols[Math.floor(Math.random() * p.cols.length)]);
  };

  api.burst = (x, y, cor) => {
    if (!api.on || !core.active) return;
    const cols = cor ? [cor, '#ffffff', '#ffd86b'] : pal().cols;
    emitSparks(x, y, cols, 22, { spd: 180, up: 40, grav: 240, life: 0.8, size: 10 });
    rings.push({ x, y, c: colNum(cor || pal().glow), r1: 72, t: 0, max: 0.48, w: 4 });
  };

  api.claim = (x, y, cor) => {
    if (!api.on || !core.active) return;
    const cols = cor ? [cor, '#fff2b0', '#ffd24a'] : ['#fff2b0', '#ffd24a', '#ff8c2a'];
    emitSparks(x, y, cols, 28, { ang: -Math.PI / 2, spread: 1.5, spd: 210, up: 50, grav: 280, life: 0.9, size: 11, jit: 18 });
    rings.push({ x, y, c: colNum(cor || '#ffd24a'), r1: 88, t: 0, max: 0.52, w: 5 });
  };

  api.holo = (x, y, w, h, cor) => {
    if (!api.on || !core.active) return;
    const s = new PIXI.Sprite(texSoft);
    s.anchor.set(0.5); s.blendMode = 'add'; s.tint = colNum(cor || '#ffd66b');
    burstC.addChild(s);
    holos.push({ s, x, y, w: w || 180, h: h || 48, t: 0, max: 1.2 });
  };

  api.frame = (dt) => {
    if (!api.on || !core.active) return;
    try {
      const b = document.body;
      const inMenu = b && (b.classList.contains('home') || b.classList.contains('title') || b.classList.contains('splash'));
      if (!inMenu) {
        if (core.mode === 'menu') core.attachTo('none');
        return;
      }
      const w = window.innerWidth || 390, h = window.innerHeight || 844;
      const res = Math.min(2, window.devicePixelRatio || 1);
      mw = w; mh = h;
      core.attachTo('menu');
      core.resize(w, h, res);
      core.tickFps(dt, 'menu-fx');

      tAcc += dt;
      const p = pal();
      const [fx, fy, sc2] = forgeXY(w, h);
      const pulse = 0.72 + 0.2 * Math.sin(tAcc * 2.1) + 0.08 * Math.sin(tAcc * 5.7);

      // Paralaxe suave seguindo giroscópio
      hazeC.position.set(_gx * -12, _gy * -9);
      emberC.position.set(_gx * -18, _gy * -12);
      flyC.position.set(_gx * -8, _gy * -6);

      const tabBgOn = !!(document.getElementById('menuTabBg') && document.getElementById('menuTabBg').classList.contains('on'));
      const rad = Math.max(90, sc2 * 0.24) * (0.94 + 0.08 * pulse);
      forgeS.position.set(fx, fy);
      forgeS.scale.set((rad * 2) / 64);
      forgeS.tint = colNum(p.glow);
      forgeS.alpha = (tabBgOn ? 0.22 : 0.44) * pulse;

      hazeS.position.set(w * 0.5, h * 0.72);
      hazeS.scale.set((w * 1.1) / 64, (h * 0.45) / 64);
      hazeS.tint = colNum(p.haze);
      hazeS.alpha = 0.24 + 0.06 * Math.sin(tAcc * 1.4);

      for (let i = 0; i < embers.length; i++) {
        const e = embers[i];
        e.life -= dt;
        if (e.life <= 0 || e.y < -24) {
          e.s.destroy();
          embers[i] = spawnEmber(false);
          continue;
        }
        e.x += (e.vx + Math.sin(tAcc * 2.4 + e.ph) * 14) * dt;
        e.y += e.vy * dt;
        const al = Math.min(1, e.life / 0.9, Math.max(0, (e.max - e.life) / 0.35)) * (tabBgOn ? 0.65 : 0.92);
        e.s.position.set(e.x, e.y);
        e.s.scale.set((e.r * 5.2) / 64);
        e.s.alpha = al;
      }

      for (let i = 0; i < flies.length; i++) {
        const f = flies[i];
        f.x += (f.vx + Math.sin(tAcc * 0.9 + f.ph) * 7) * dt;
        f.y += (f.vy + Math.cos(tAcc * 0.7 + f.ph) * 6) * dt;
        if (f.x < -16) f.x = w + 14; else if (f.x > w + 16) f.x = -14;
        if (f.y < h * 0.08) f.y = h * 0.92; else if (f.y > h * 0.96) f.y = h * 0.14;
        f.s.position.set(f.x, f.y);
        f.s.scale.set((f.r * 6.0) / 64);
        f.s.alpha = (0.20 + 0.55 * (0.5 + 0.5 * Math.sin(tAcc * f.sp + f.ph))) * (tabBgOn ? 0.55 : 0.9);
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const q = sparks[i];
        q.t += dt;
        if (q.t >= q.max) { q.s.destroy(); sparks.splice(i, 1); continue; }
        q.vy += q.g * dt;
        q.vx *= 0.96; q.vy *= 0.96;
        q.x += q.vx * dt; q.y += q.vy * dt;
        const k = 1 - q.t / q.max;
        q.s.position.set(q.x, q.y);
        q.s.rotation += q.rot * dt;
        q.s.scale.set((q.r * 4.5 * k) / 64);
        q.s.alpha = k;
      }

      for (let i = holos.length - 1; i >= 0; i--) {
        const hl = holos[i];
        hl.t += dt;
        if (hl.t >= hl.max) { hl.s.destroy(); holos.splice(i, 1); continue; }
        const k = hl.t / hl.max;
        hl.s.position.set(hl.x + (k - 0.5) * hl.w + _gx * 16, hl.y + _gy * 8);
        hl.s.scale.set((hl.w * 0.5) / 64, (hl.h * 1.4) / 64);
        hl.s.alpha = Math.sin(k * Math.PI) * 0.55;
      }

      gfx.clear();
      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i];
        r.t += dt;
        const k = r.t / r.max;
        if (k >= 1) { rings.splice(i, 1); continue; }
        const e = 1 - Math.pow(1 - k, 3);
        gfx.circle(r.x, r.y, Math.max(2, r.r1 * e)).stroke({ width: Math.max(1, r.w * (1 - k)), color: r.c, alpha: 1 - k });
      }

      core.render(menuRoot, !core.lite);
    } catch (e) {
      core.fail('menu-fx', 'erro no menu; voltando ao Canvas 2D', e);
    }
  };
}

function setMenuCanvasFallback(gpuActive) {
  const mfx = document.getElementById('menuBgFx');
  if (mfx) mfx.style.opacity = gpuActive ? '0' : '';
}

core.onState(active => {
  if (active) setupMenu();
  api.on = !!(active && _built);
  window.__gpuMenu = api.on;
  setMenuCanvasFallback(api.on);
});

if (pixiWanted()) {
  ensurePixi().catch(e => pixiWarn('menu-fx', 'não iniciou; usando Canvas 2D', e));
}
