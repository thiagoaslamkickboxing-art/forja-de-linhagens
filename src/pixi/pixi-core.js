// ================= Núcleo compartilhado PixiJS / WebGL (Etapa 3) =================
// Mantém UMA única PIXI.Application para batalha (gpu-fx.js) e menus (menu-fx.js),
// alternando o canvas entre #stage (batalha) e #menuBg (menus).
// Desliga em "Efeitos: Baixo" (em tempo real, sem recarregar), ?pixi=0, reduced-motion ou webdriver.

const KEY = 'forja-gpu';
try {
  const q = new URLSearchParams(location.search).get('pixi');
  if (q === '1') localStorage.setItem(KEY, '1');
  if (q === '0') localStorage.setItem(KEY, '0');
} catch (e) {}

let _warned = false;
export function pixiWarn(tag, msg, e) {
  if (!_warned) {
    _warned = true;
    console.warn('[' + tag + '] ' + msg, e || '');
  }
}

export function pixiReducedMotion() {
  try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  catch (e) { return false; }
}

export function pixiWanted() {
  try {
    if (document.body && document.body.classList.contains('fx-low')) return false;
    if (pixiReducedMotion()) return false;
    const v = localStorage.getItem(KEY);
    if (v === '1') return true;
    if (v === '0') return false;
    return !navigator.webdriver;
  } catch (e) { return false; }
}

const _stateSubs = new Set();
const _liteSubs = new Set();
let _initProm = null;

export const core = {
  PIXI: null,
  app: null,
  canvas: null,
  TEX: null,
  battleRoot: null,
  menuRoot: null,
  bloomRT: null,
  bloomS: null,
  active: false,
  failed: false,
  lite: false,
  mode: 'none', // 'none' | 'battle' | 'menu'
  lw: 0, lh: 0, ld: 0,
  fpsN: 0, fpsT: 0, fpsDone: false,

  colNum(c) {
    try { return new this.PIXI.Color(c).toNumber(); }
    catch (e) { return 0xffffff; }
  },

  onState(fn) {
    _stateSubs.add(fn);
    return () => _stateSubs.delete(fn);
  },

  onLite(fn) {
    _liteSubs.add(fn);
    return () => _liteSubs.delete(fn);
  },

  setLite(tag, fps) {
    if (this.lite) return;
    this.lite = true;
    if (this.bloomS) this.bloomS.visible = false;
    for (const fn of _liteSubs) { try { fn(); } catch (e) {} }
    if (fps) console.info('[' + tag + '] modo leve: ' + Math.round(fps) + ' fps');
  },

  tickFps(dt, tag) {
    if (this.fpsDone || !(dt > 0)) return;
    this.fpsN++;
    this.fpsT += dt;
    if (this.fpsT > 4) {
      this.fpsDone = true;
      const fps = this.fpsN / this.fpsT;
      if (fps < 45) this.setLite(tag, fps);
    }
  },

  resize(w, h, res) {
    if (!this.app) return;
    const nw = Math.max(2, Math.round(w)), nh = Math.max(2, Math.round(h)), nr = res || 1;
    if (nw === this.lw && nh === this.lh && nr === this.ld) return;
    this.lw = nw; this.lh = nh; this.ld = nr;
    this.app.renderer.resolution = nr;
    this.app.renderer.resize(nw, nh);
    if (this.bloomRT) this.bloomRT.resize(nw, nh);
  },

  attachTo(mode) {
    if (!this.canvas || !this.app) return;
    if (mode === 'none') {
      this.mode = 'none';
      this.canvas.style.display = 'none';
      if (this.battleRoot) this.battleRoot.visible = false;
      if (this.menuRoot) this.menuRoot.visible = false;
      return;
    }
    if (mode === 'battle') {
      const stage = document.getElementById('stage');
      if (stage && this.canvas.parentNode !== stage) {
        this.canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:block';
        stage.appendChild(this.canvas);
      }
      this.canvas.style.display = '';
      if (this.battleRoot) this.battleRoot.visible = true;
      if (this.menuRoot) this.menuRoot.visible = false;
      this.mode = 'battle';
    } else if (mode === 'menu') {
      const mbg = document.getElementById('menuBg');
      const mfx = document.getElementById('menuBgFx');
      if (mbg && this.canvas.parentNode !== mbg) {
        this.canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:block;z-index:0';
        if (mfx && mfx.parentNode === mbg) mfx.after(this.canvas);
        else mbg.appendChild(this.canvas);
      }
      this.canvas.style.display = '';
      if (this.battleRoot) this.battleRoot.visible = false;
      if (this.menuRoot) this.menuRoot.visible = true;
      this.mode = 'menu';
    }
  },

  render(sceneRoot, useBloom) {
    if (!this.app) return;
    if (useBloom && !this.lite && this.bloomRT && this.bloomS) {
      this.bloomS.visible = false;
      this.app.renderer.render({ container: sceneRoot, target: this.bloomRT, clear: true });
      this.bloomS.visible = true;
    } else if (this.bloomS) {
      this.bloomS.visible = false;
    }
    this.app.render();
  },

  fail(tag, msg, e) {
    this.failed = true;
    this.active = false;
    window.__gpuParts = false;
    window.__gpuMenu = false;
    this.attachTo('none');
    for (const fn of _stateSubs) { try { fn(false); } catch (err) {} }
    pixiWarn(tag, msg, e);
  },

  sync() {
    if (this.failed) return;
    const want = pixiWanted() && !document.hidden;
    if (!want) {
      if (this.active || this.mode !== 'none') {
        this.active = false;
        window.__gpuParts = false;
        window.__gpuMenu = false;
        this.attachTo('none');
        for (const fn of _stateSubs) { try { fn(false); } catch (e) {} }
      }
      return;
    }
    if (this.app) {
      if (!this.active) {
        this.active = true;
        for (const fn of _stateSubs) { try { fn(true); } catch (e) {} }
      }
      return;
    }
    ensurePixi().catch(e => this.fail('pixi-core', 'não iniciou; usando Canvas 2D', e));
  },
};

export function ensurePixi() {
  if (core.failed) return Promise.reject(new Error('pixi failed'));
  if (core.app) return Promise.resolve(core);
  if (_initProm) return _initProm;

  _initProm = (async () => {
    const PIXI = await import(/* @vite-ignore */ new URL('vendor/pixi.min.mjs', document.baseURI).href);
    const app = new PIXI.Application();
    await app.init({ backgroundAlpha: 0, antialias: false, autoStart: false, preference: 'webgl', powerPreference: 'low-power', width: 2, height: 2, resolution: 1 });

    const cvG = app.canvas;
    cvG.id = 'gpuFx';
    cvG.setAttribute('aria-hidden', 'true');
    cvG.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:none';
    cvG.addEventListener('webglcontextlost', e => { e.preventDefault(); core.fail('pixi-core', 'contexto WebGL perdido; voltando ao Canvas 2D'); });

    const mk = (sz, paint) => {
      const c = document.createElement('canvas');
      c.width = c.height = sz;
      paint(c.getContext('2d'), sz);
      return PIXI.Texture.from(c);
    };
    const texGlow = mk(64, (c, s) => {
      const g = c.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.18, 'rgba(255,255,255,.9)');
      g.addColorStop(0.42, 'rgba(255,255,255,.28)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g; c.fillRect(0, 0, s, s);
    });
    const texSoft = mk(64, (c, s) => {
      const g = c.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
      g.addColorStop(0, 'rgba(255,255,255,.55)');
      g.addColorStop(0.6, 'rgba(255,255,255,.18)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g; c.fillRect(0, 0, s, s);
    });
    const texStar = mk(64, (c, s) => {
      const m = s / 2, g = c.createRadialGradient(m, m, 0, m, m, m);
      g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g; c.fillRect(0, 0, s, s);
      c.fillStyle = '#fff'; c.beginPath();
      c.moveTo(m, 2); c.lineTo(m + 5, m - 5); c.lineTo(s - 2, m); c.lineTo(m + 5, m + 5);
      c.lineTo(m, s - 2); c.lineTo(m - 5, m + 5); c.lineTo(2, m); c.lineTo(m - 5, m - 5);
      c.closePath(); c.fill();
    });
    const texVig = mk(256, (c, s) => {
      const g = c.createRadialGradient(s / 2, s / 2, s * 0.28, s / 2, s / 2, s * 0.72);
      g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,1)');
      c.fillStyle = g; c.fillRect(0, 0, s, s);
    });

    const battleRoot = new PIXI.Container();
    const menuRoot = new PIXI.Container();
    battleRoot.visible = false;
    menuRoot.visible = false;
    app.stage.addChild(battleRoot, menuRoot);

    let bloomRT = null, bloomS = null;
    try {
      bloomRT = PIXI.RenderTexture.create({ width: 2, height: 2, resolution: 0.5 });
      bloomS = new PIXI.Sprite(bloomRT);
      bloomS.blendMode = 'add';
      bloomS.alpha = 0.55;
      bloomS.filters = [new PIXI.BlurFilter({ strength: 10, quality: 3 })];
      app.stage.addChild(bloomS);
    } catch (e) {
      bloomRT = null; bloomS = null;
      pixiWarn('pixi-core', 'bloom indisponível', e);
    }

    core.PIXI = PIXI;
    core.app = app;
    core.canvas = cvG;
    core.TEX = { glow: texGlow, soft: texSoft, star: texStar, vig: texVig };
    core.battleRoot = battleRoot;
    core.menuRoot = menuRoot;
    core.bloomRT = bloomRT;
    core.bloomS = bloomS;

    const want = pixiWanted() && !document.hidden;
    core.active = want;
    for (const fn of _stateSubs) { try { fn(want); } catch (e) {} }
    console.info('[pixi-core] camada WebGL compartilhada pronta (PixiJS ' + PIXI.VERSION + ')');
    return core;
  })();

  return _initProm;
}

document.addEventListener('visibilitychange', () => core.sync());
window.PIXICORE = { sync: () => core.sync() };
