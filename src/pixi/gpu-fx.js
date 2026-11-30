// ================= Efeitos da batalha em GPU (PixiJS / WebGL) — Etapa 3, BETA =================
// Primeira etapa da troca do desenho da batalha: uma camada WebGL transparente por cima do canvas do campo
// (#cv). Ela desenha as partículas do jogo (G.parts) com brilho aditivo e efeitos extras de fusão e meteoro.
// O resto do campo continua no Canvas 2D (render/draw.js).
//
// DESLIGADA por padrão. Ligar: abrir o jogo com ?pixi=1 (fica salvo neste aparelho). Desligar: ?pixi=0.
// Também fica desligada com "Efeitos: Baixo". Se o WebGL falhar, avisa uma vez no console e o jogo segue
// com as partículas do Canvas 2D, como sempre.
//
// Este arquivo é um ES module (Vite). O jogo é um <script> clássico: as globais dele (G, W, H, dpr, fh, P2, sc,
// TH, RAR, FXQ) são lidas por nome. O PixiJS vem de public/vendor/pixi.min.mjs e só é baixado quando ligado
// (fica fora do pré-cache do service worker; sem rede, a camada simplesmente não liga).
// Nada aqui muda P, G ou o combate: só lê G para desenhar.

const KEY = 'forja-gpu';
try {
  const q = new URLSearchParams(location.search).get('pixi');
  if (q === '1') localStorage.setItem(KEY, '1');
  if (q === '0') localStorage.removeItem(KEY);
} catch (e) {}

let warned = false;
const warn = (msg, e) => { if (!warned) { warned = true; console.warn('[gpu-fx] ' + msg, e || ''); } };

// API mínima usada pelo jogo. Enquanto o Pixi carrega (ou se falhar), as chamadas não fazem nada.
const api = { on: false, frame() {}, fuse() {}, boom() {} };
window.GPUFX = api;

function wanted() {
  try { return localStorage.getItem(KEY) === '1' && !document.body.classList.contains('fx-low'); } catch (e) { return false; }
}

if (wanted()) init().catch(e => { window.__gpuParts = false; warn('não iniciou; usando Canvas 2D', e); });

async function init() {
  const PIXI = await import(/* @vite-ignore */ new URL('vendor/pixi.min.mjs', document.baseURI).href);
  const app = new PIXI.Application();
  await app.init({ backgroundAlpha: 0, antialias: false, autoStart: false, preference: 'webgl', powerPreference: 'low-power', width: 2, height: 2, resolution: 1 });
  const stage = document.getElementById('stage'), cvG = app.canvas;
  cvG.id = 'gpuFx'; cvG.setAttribute('aria-hidden', 'true');
  cvG.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:block';
  stage.appendChild(cvG);
  cvG.addEventListener('webglcontextlost', e => { e.preventDefault(); window.__gpuParts = false; api.on = false; cvG.style.display = 'none'; warn('contexto WebGL perdido; voltando ao Canvas 2D'); });

  // ---------- texturas geradas (sem arquivo) ----------
  const mk = (sz, paint) => { const c = document.createElement('canvas'); c.width = c.height = sz; paint(c.getContext('2d'), sz); return PIXI.Texture.from(c); };
  const texGlow = mk(64, (c, s) => { const g = c.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.18, 'rgba(255,255,255,.9)'); g.addColorStop(0.42, 'rgba(255,255,255,.28)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, s, s); });
  const texStar = mk(64, (c, s) => {
    const m = s / 2, g = c.createRadialGradient(m, m, 0, m, m, m); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, s, s);
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(m, 2); c.lineTo(m + 5, m - 5); c.lineTo(s - 2, m); c.lineTo(m + 5, m + 5); c.lineTo(m, s - 2); c.lineTo(m - 5, m + 5); c.lineTo(2, m); c.lineTo(m - 5, m - 5); c.closePath(); c.fill();
  });

  const root = new PIXI.Container(), partsC = new PIXI.Container(), fxC = new PIXI.Container();
  root.addChild(partsC, fxC); app.stage.addChild(root);
  const pool = [];
  const sprite = () => { const s = new PIXI.Sprite(texGlow); s.anchor.set(0.5); partsC.addChild(s); pool.push(s); return s; };
  // efeitos extras: anéis (Graphics) e faíscas próprias (sprites), em coordenadas do jogo
  const rings = [], sparks = [], flashes = [];
  let last = performance.now(), lw = 0, lh = 0, ld = 0;

  const colNum = c => { try { return new PIXI.Color(c).toNumber(); } catch (e) { return 0xffffff; } };
  const blendFor = () => { try { const th = TH[G.bgTh || G.ph.th]; return th && th.light ? 'normal' : 'add'; } catch (e) { return 'add'; } };

  function addSparks(x, y, n, col, spd, life, size) {
    const c = colNum(col);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.283, v = spd * (0.35 + Math.random() * 0.75);
      const s = new PIXI.Sprite(Math.random() < 0.45 ? texStar : texGlow); s.anchor.set(0.5); s.tint = c; s.blendMode = 'add'; fxC.addChild(s);
      sparks.push({ s, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - spd * 0.35, t: 0, max: life * (0.6 + Math.random() * 0.6), r: size * (0.6 + Math.random() * 0.8), rot: (Math.random() - 0.5) * 8 });
    }
  }
  function addRing(x, y, col, r1, max, delay) {
    const g = new PIXI.Graphics(); g.blendMode = 'add'; fxC.addChild(g);
    rings.push({ g, x, y, c: colNum(col), r1, t: -(delay || 0), max });
  }
  function addFlash(x, y, col, r, max, delay) {
    const s = new PIXI.Sprite(texGlow); s.anchor.set(0.5); s.tint = colNum(col); s.blendMode = 'add'; s.alpha = 0; fxC.addChild(s);
    flashes.push({ s, x, y, r, t: -(delay || 0), max });
  }

  api.fuse = (x, y, rar, tier, divine) => {
    try {
      // Comum usa dourado (o cinza do Comum vira branco estourado em modo aditivo)
      const col = divine ? '#fff6c4' : (rar !== 'C' && RAR[rar] ? RAR[rar].c : '#ffd66b'), k = divine ? 2.2 : 1 + 0.2 * ((tier || 2) - 2) + (rar === 'L' || rar === 'S' ? 0.5 : rar === 'E' ? 0.25 : 0);
      addFlash(x, y, col, 0.75 * k, 0.4);
      addRing(x, y, col, 1.0 * k, 0.45); if (k > 1.6) addRing(x, y, '#ffffff', 1.5 * k, 0.6, 0.08);
      addSparks(x, y, Math.round(14 * k), col, 2.4 * k, 0.7, 0.07);
    } catch (e) { warn('fusão', e); }
  };
  api.boom = (x, y) => {
    try {
      addFlash(x, y, '#ff9a3d', 2.6, 0.55, 0.26); addFlash(x, y, '#fff2b0', 1.2, 0.3, 0.26);
      addRing(x, y, '#ff7a2a', 1.9, 0.5, 0.26);
      setTimeout(() => addSparks(x, y, 34, '#ffb45a', 3.4, 0.9, 0.08), 260);
    } catch (e) { warn('meteoro', e); }
  };

  api.frame = () => {
    try {
      if (!G) { cvG.style.display = 'none'; return; }
      cvG.style.display = '';
      if (W !== lw || H !== lh || dpr !== ld) { lw = W; lh = H; ld = dpr; app.renderer.resolution = dpr; app.renderer.resize(W, H); }
      const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
      // tremida de tela igual à do Canvas 2D
      if (G.shake > 0 && FXQ.shake > 0) root.position.set((Math.random() - 0.5) * 8 * FXQ.shake * G.shake / 0.35, (Math.random() - 0.5) * 8 * FXQ.shake * G.shake / 0.35); else root.position.set(0, 0);
      // partículas do jogo (substituem o laço de partículas do draw.js enquanto __gpuParts = true)
      const ps = G.parts, bm = blendFor();
      for (let i = 0; i < ps.length; i++) {
        const p = ps[i], s = pool[i] || sprite(), xy = P2(p.x, p.y), pr = p.r * fh * sc(p.y);
        s.texture = p.star ? texStar : texGlow; s.blendMode = bm; s.visible = true;
        s.position.set(xy[0], xy[1]); s.scale.set(pr * (p.star ? 3.6 : 3.4) / 64); s.tint = p.col; s.alpha = 0.85 * Math.max(0, p.t / p.l);
      }
      for (let i = ps.length; i < pool.length; i++) pool[i].visible = false;
      // anéis
      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i]; r.t += dt; r.g.clear();
        if (r.t < 0) continue;
        const k = r.t / r.max; if (k >= 1) { r.g.destroy(); rings.splice(i, 1); continue; }
        const e = 1 - Math.pow(1 - k, 3), xy = P2(r.x, r.y), s = sc(r.y), rx = Math.max(1, r.r1 * e * fh * s), ry = rx * 0.55;
        r.g.ellipse(xy[0], xy[1], rx, ry).stroke({ width: Math.max(1, 7 * (1 - k)), color: r.c, alpha: 1 - k });
        r.g.ellipse(xy[0], xy[1], rx * 0.92, ry * 0.92).stroke({ width: Math.max(1, 16 * (1 - k)), color: r.c, alpha: 0.25 * (1 - k) });
      }
      // clarões
      for (let i = flashes.length - 1; i >= 0; i--) {
        const f = flashes[i]; f.t += dt; if (f.t < 0) continue;
        const k = f.t / f.max; if (k >= 1) { f.s.destroy(); flashes.splice(i, 1); continue; }
        const xy = P2(f.x, f.y); f.s.position.set(xy[0], xy[1]); f.s.scale.set(f.r * fh * sc(f.y) * (0.6 + 0.6 * k) * 2 / 64); f.s.alpha = 0.65 * (k < 0.2 ? k / 0.2 : 1 - (k - 0.2) / 0.8);
      }
      // faíscas extras (unidades do jogo: casas/s, com gravidade)
      for (let i = sparks.length - 1; i >= 0; i--) {
        const q = sparks[i]; q.t += dt; if (q.t >= q.max) { q.s.destroy(); sparks.splice(i, 1); continue; }
        q.vy += 4.5 * dt; q.vx *= 0.97; q.x += q.vx * dt; q.y += q.vy * dt;
        const xy = P2(q.x, q.y), k = 1 - q.t / q.max; q.s.position.set(xy[0], xy[1]); q.s.rotation += q.rot * dt;
        q.s.scale.set(q.r * fh * sc(q.y) * 5 * k / 64); q.s.alpha = k;
      }
      app.render();
    } catch (e) { window.__gpuParts = false; api.on = false; cvG.style.display = 'none'; api.frame = () => {}; warn('erro no quadro; voltando ao Canvas 2D', e); }
  };
  api.on = true; window.__gpuParts = true;
  // selo discreto para saber que a camada está ligada (some em 4 s)
  const tag = document.createElement('div'); tag.textContent = 'GPU'; tag.style.cssText = 'position:absolute;right:6px;bottom:4px;font:700 10px sans-serif;color:#9fd3ff;opacity:.7;pointer-events:none;transition:opacity 1s';
  stage.appendChild(tag); setTimeout(() => { tag.style.opacity = '0'; }, 4000);
  console.info('[gpu-fx] camada WebGL ligada (PixiJS ' + PIXI.VERSION + ')');
}
