// Forja de Linhagens — simulação sem tela (PvP etapa 2a, 06/12/2026).
// Carrega os mesmos arquivos de src/game.order.json num contexto vm do Node, com um DOM "de mentira"
// (qualquer elemento, propriedade ou método existe e não faz nada). Desenho, som e interface viram no-op;
// a lógica da batalha (step, waves, combat, fusion, replay) roda igual ao navegador.
//
// Uso como módulo:  const { loadGame } = require('./headless'); const g = loadGame(); g.replay(rec)
// Uso na linha de comando:  node tools/sim/headless.js <gravacao.json>   → imprime o resultado repetido
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..', '..');

// Objeto "aceita tudo": função chamável, com qualquer propriedade (que também é um stub).
function makeStub(name) {
  const store = Object.create(null);
  const fn = function () { return stub; };
  const stub = new Proxy(fn, {
    get(t, k) {
      if (k in store) return store[k];
      if (k === Symbol.toPrimitive) return () => 0;
      if (k === 'toString' || k === 'valueOf') return () => '';
      if (k === Symbol.iterator) return function* () {};
      if (k === 'then') return undefined; // não parecer Promise
      if (k === 'length') return 0;
      if (k === 'width' || k === 'height' || k === 'clientWidth' || k === 'clientHeight' || k === 'offsetWidth' || k === 'offsetHeight') return 400;
      if (k === 'style' || k === 'classList' || k === 'dataset') return (store[k] = makeStub(name + '.' + String(k)));
      if (k === 'contains' || k === 'hasAttribute' || k === 'matches') return () => false;
      if (k === 'getBoundingClientRect') return () => ({ left: 0, top: 0, right: 400, bottom: 800, width: 400, height: 800, x: 0, y: 0 });
      if (k === 'querySelectorAll' || k === 'getElementsByClassName' || k === 'getElementsByTagName') return () => [];
      if (k === 'children' || k === 'childNodes') return [];
      if (k === 'measureText') return () => ({ width: 10 });
      if (k === 'getImageData' || k === 'createImageData') return () => ({ data: new Uint8ClampedArray(4), width: 1, height: 1 });
      return makeStub(name + '.' + String(k));
    },
    set(t, k, v) { store[k] = v; return true; },
    has() { return true; },
    apply() { return stub; },
    construct() { return makeStub(name + '()'); },
  });
  return stub;
}

function makeContext() {
  const elements = new Map();
  const el = (id) => { if (!elements.has(id)) elements.set(id, makeStub('#' + id)); return elements.get(id); };
  const lsData = new Map();
  const localStorage = {
    getItem: (k) => (lsData.has(k) ? lsData.get(k) : null),
    setItem: (k, v) => { lsData.set(k, String(v)); },
    removeItem: (k) => { lsData.delete(k); },
    clear: () => lsData.clear(),
    key: (i) => [...lsData.keys()][i] || null,
    get length() { return lsData.size; },
  };
  const document = makeStub('document');
  const docOverrides = {
    getElementById: el,
    querySelector: () => makeStub('qs'),
    querySelectorAll: () => [],
    createElement: (t) => makeStub('<' + t + '>'),
    createElementNS: (ns, t) => makeStub('<' + t + '>'),
    createTextNode: () => makeStub('text'),
    addEventListener: () => {}, removeEventListener: () => {},
    body: makeStub('body'), documentElement: makeStub('html'), head: makeStub('head'),
    hidden: false, visibilityState: 'visible', readyState: 'complete', fonts: { ready: Promise.resolve(), load: () => Promise.resolve() },
  };
  const docProxy = new Proxy({}, { get: (t, k) => (k in docOverrides ? docOverrides[k] : document[k]), set: (t, k, v) => { docOverrides[k] = v; return true; } });

  const ctx = {
    console: { log() {}, info() {}, debug() {}, warn: (...a) => ctx.__warns.push(a.join(' ')), error: (...a) => ctx.__warns.push(a.join(' ')) },
    __warns: [],
    document: docProxy,
    localStorage, sessionStorage: localStorage,
    navigator: { userAgent: 'node-headless', language: 'pt-BR', onLine: false, serviceWorker: undefined, vibrate: () => false, maxTouchPoints: 0 },
    location: { href: 'http://headless/index.html', search: '', hash: '', origin: 'http://headless', pathname: '/index.html', reload() {} },
    history: { replaceState() {}, pushState() {} },
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {} }),
    requestAnimationFrame: () => 0, cancelAnimationFrame() {},
    setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {},
    queueMicrotask: () => {},
    fetch: () => Promise.reject(new Error('sem rede')),
    Image: function () { return makeStub('Image'); },
    Audio: function () { return makeStub('Audio'); },
    AudioContext: function () { return makeStub('AudioContext'); },
    OffscreenCanvas: function () { return makeStub('OffscreenCanvas'); },
    ResizeObserver: function () { return { observe() {}, disconnect() {} }; },
    IntersectionObserver: function () { return { observe() {}, disconnect() {} }; },
    MutationObserver: function () { return { observe() {}, disconnect() {} }; },
    CustomEvent: function () { return {}; }, Event: function () { return {}; },
    performance: { now: () => 0 },
    devicePixelRatio: 1, innerWidth: 400, innerHeight: 800, screen: { width: 400, height: 800 },
    addEventListener() {}, removeEventListener() {}, dispatchEvent() {},
    crypto: require('crypto').webcrypto,
    TextEncoder, TextDecoder, URL, URLSearchParams, Blob: function () { return {}; },
    Math, JSON, Date, Promise, Map, Set, WeakMap, WeakSet, Symbol, Array, Object, Number, String, Boolean, RegExp, Error, TypeError, RangeError,
    Uint8Array, Uint8ClampedArray, Uint16Array, Uint32Array, Int32Array, Float32Array, Float64Array, ArrayBuffer, DataView,
    parseInt, parseFloat, isNaN, isFinite, encodeURIComponent, decodeURIComponent, structuredClone,
  };
  ctx.window = ctx; ctx.self = ctx; ctx.globalThis = ctx;
  return ctx;
}

function loadGame() {
  const list = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'game.order.json'), 'utf8'));
  const code = list.map((rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8')).join('');
  const ctx = makeContext();
  vm.createContext(ctx);
  // Antes do jogo: sem música/tutorial/abertura automáticos.
  try { vm.runInContext(code, ctx, { filename: 'game.js' }); }
  catch (e) { throw new Error('Falha ao carregar o jogo sem tela: ' + (e && e.stack || e)); }
  const run = (src) => vm.runInContext(src, ctx);
  // Interface e efeitos viram no-op (a lógica não depende deles).
  run(`for (const f of ['draw','tick','ui','toast','hToast','sfx','buildBg','resize','placeTip','renderHome','persist','save','saveP','fxSpawn','fxClear','loadRealmEnemies','showLoot','duckMusic','stopMenuMusic','goHome','renderShop'])
         try { if (eval('typeof ' + f) === 'function') eval(f + '=function(){}'); } catch (e) {}`);

  // Repete uma gravação (G.rec do navegador) e devolve o resumo do fim. maxSteps evita laço infinito.
  function replay(rec, opts = {}) {
    const maxSteps = opts.untilStep || opts.maxSteps || 60 * 60 * 90; // 90 min de jogo a 60 passos/s (untilStep: para no passo N)
    ctx.__rec = rec; ctx.__trace = null;
    return run(`(() => {
      const rec = __rec;
      if (!rec || rec.v !== REC_V) throw new Error('versão de gravação incompatível: ' + (rec && rec.v) + ' (esperado ' + REC_V + ')');
      // contexto do jogador no início da partida
      const p = rec.ctx && rec.ctx.p; if (p) { for (const k of Object.keys(P)) delete P[k]; Object.assign(P, JSON.parse(JSON.stringify(p))); }
      const ws = rec.ctx ? rec.ctx.ws : null; weekSchool = function () { return ws; };
      try { if (typeof weekSchoolReset === 'function') weekSchoolReset(); } catch (e) {}
      const spec = Object.assign({}, rec.spec, { seed: rec.seed });
      startPhase(spec);
      if (!G) throw new Error('startPhase não criou a partida');
      if (G.seed !== rec.seed) throw new Error('semente diferente: ' + G.seed + ' x ' + rec.seed);
      const acts = rec.a.slice().sort((x, y) => x.s - y.s); let i = 0, guard = 0;
      while (!G.over && G.stepN < ${maxSteps}) {
        while (i < acts.length && acts[i].s <= G.stepN) { actRun(acts[i]); i++; if (!G || G.over) break; }
        if (!G || G.over) break;
        step(STEP_DT);
        if (${opts.trace ? 1 : 0} && G.stepN % ${opts.traceEvery || 60} === 0) (__trace || (__trace = [])).push(recCheck());
        if (++guard > ${maxSteps} + 10) break;
      }
      const r = recResult(); r.over = !!(G && G.over); r.actsUsed = i; r.actsTotal = acts.length;
      if (__trace) r.trace = __trace;
      return JSON.parse(JSON.stringify(r));
    })()`);
  }
  return { ctx, run, replay };
}

module.exports = { loadGame };

if (require.main === module) {
  const file = process.argv[2];
  if (!file) { console.error('uso: node tools/sim/headless.js <gravacao.json>'); process.exit(1); }
  const rec = JSON.parse(fs.readFileSync(file, 'utf8'));
  const t0 = process.hrtime.bigint(), c0 = process.cpuUsage();
  const g = loadGame();
  const t1 = process.hrtime.bigint();
  const res = g.replay(rec.rec || rec);
  const t2 = process.hrtime.bigint(), c1 = process.cpuUsage(c0);
  console.log(JSON.stringify({ result: res, claimed: rec.result || null, match: rec.result ? (({ over, actsUsed, actsTotal, ...rr }) => JSON.stringify(rec.result) === JSON.stringify(rr))(res) : null, // over/acts* não entram no resumo gravado
    ms: { load: Number(t1 - t0) / 1e6, replay: Number(t2 - t1) / 1e6, cpu: (c1.user + c1.system) / 1000 } }, null, 1));
}
