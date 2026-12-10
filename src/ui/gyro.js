/* ================= giroscópio (Etapa 2) =================
 * Lê DeviceOrientationEvent nos menus e no Grimório, calibra a postura neutra
 * por média móvel lenta (~2 s), suaviza (passa-baixa, ±1) e publica --gx/--gy
 * em :root (máx. 1x por rAF, só quando muda > 0,01) + assinantes JS via gyroSub(fn).
 * Pausa na batalha, com aba oculta, em fx-low, reduced-motion, webdriver ou desligado.
 */
let _gyroOn = false;
let _gyroIosPerm = "unknown"; // "unknown" | "granted" | "denied"
let _gyroBaseB = null, _gyroBaseG = null, _gyroLastT = 0;
let _gyroTgtX = 0, _gyroTgtY = 0;
let _gyroCurX = 0, _gyroCurY = 0;
let _gyroSentX = 0, _gyroSentY = 0;
let _gyroRaf = 0;
const _gyroSubs = new Set();

function _gyroReducedMotion() {
  try { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); }
  catch (e) { return false; }
}

function _gyroSupported() {
  if (typeof window === "undefined" || !("DeviceOrientationEvent" in window)) return false;
  if (navigator && navigator.webdriver) return false;
  return true;
}

function _gyroHasIosGate() {
  return _gyroSupported() && typeof DeviceOrientationEvent.requestPermission === "function";
}

function gyroNeedsIosPerm() {
  if (!_gyroHasIosGate() || _gyroIosPerm === "granted") return false;
  if (_gyroReducedMotion()) return false;
  if (typeof getCfg === "function") {
    const cf = getCfg();
    if (!cf.gyro || cf.fxq === "baixo") return false;
  }
  return true;
}

function _gyroAllowedNow() {
  if (!_gyroSupported()) return false;
  if (document.hidden) return false;
  if (_gyroReducedMotion()) return false;
  const b = document.body;
  if (!b || b.classList.contains("fx-low")) return false;
  // Ativo apenas fora da batalha (home, título ou com Grimório/cardView aberto)
  const inMenu = b.classList.contains("home") || b.classList.contains("title") || b.classList.contains("splash");
  if (!inMenu) return false;
  if (typeof getCfg === "function") {
    const cf = getCfg();
    if (!cf.gyro || cf.fxq === "baixo") return false;
  }
  if (_gyroHasIosGate() && _gyroIosPerm !== "granted") return false;
  return true;
}

// --gx/--gy ficam em :root, e cada mudança recalcula a página inteira. Com uma janela (.sheet) aberta por cima do
// menu, o fundo quase não aparece, mas os painéis com backdrop-filter atrás dela eram redesenhados a cada quadro:
// no Android isso fazia o fundo piscar (ex.: ao evoluir herói). Por isso, com janela aberta, o :root congela;
// os assinantes JS (carta em destaque, cards.js) continuam recebendo o movimento.
let _gyroRootX = 0, _gyroRootY = 0;
function _gyroCovered() {
  try { return !!document.querySelector(".sheet.on"); } catch (e) { return false; }
}
function _gyroPublish(x, y, force) {
  const root = document.documentElement;
  const rootStale = Math.abs(x - _gyroRootX) > 0.01 || Math.abs(y - _gyroRootY) > 0.01;
  if (root && (force || (rootStale && !_gyroCovered()))) {
    _gyroRootX = x;
    _gyroRootY = y;
    root.style.setProperty("--gx", x.toFixed(3));
    root.style.setProperty("--gy", y.toFixed(3));
  }
  if (!force && Math.abs(x - _gyroSentX) <= 0.01 && Math.abs(y - _gyroSentY) <= 0.01) return;
  _gyroSentX = x;
  _gyroSentY = y;
  for (const fn of _gyroSubs) {
    try { fn(x, y); } catch (e) {}
  }
}

function _gyroTick() {
  _gyroRaf = 0;
  if (!_gyroOn) return;
  _gyroCurX += (_gyroTgtX - _gyroCurX) * 0.18;
  _gyroCurY += (_gyroTgtY - _gyroCurY) * 0.18;
  _gyroPublish(_gyroCurX, _gyroCurY, false);
  if (Math.abs(_gyroTgtX - _gyroCurX) > 0.008 || Math.abs(_gyroTgtY - _gyroCurY) > 0.008) {
    _gyroRaf = requestAnimationFrame(_gyroTick);
  }
}

function _gyroHandle(e) {
  if (!_gyroOn || e.beta == null || e.gamma == null) return;
  const now = performance.now();
  let b = Number(e.beta), g = Number(e.gamma);
  if (!isFinite(b) || !isFinite(g)) return;
  // Ajusta eixos se o aparelho estiver em paisagem
  const ang = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
  if (ang === 90) { const t = b; b = -g; g = t; }
  else if (ang === -90 || ang === 270) { const t = b; b = g; g = -t; }

  if (_gyroBaseB === null) {
    _gyroBaseB = b;
    _gyroBaseG = g;
    _gyroLastT = now;
    if (document.body) document.body.classList.add("gyro-on");
    return;
  }
  const dt = Math.max(0.01, Math.min(0.25, (now - _gyroLastT) / 1000));
  _gyroLastT = now;
  // Calibração contínua lenta (~2 s) para a postura natural virar o neutro
  const a = 1 - Math.exp(-dt / 2.0);
  _gyroBaseB += (b - _gyroBaseB) * a;
  _gyroBaseG += (g - _gyroBaseG) * a;

  _gyroTgtX = Math.max(-1, Math.min(1, (g - _gyroBaseG) / 28));
  _gyroTgtY = Math.max(-1, Math.min(1, (b - _gyroBaseB) / 28));
  if (!_gyroRaf) _gyroRaf = requestAnimationFrame(_gyroTick);
}

function gyroStart() {
  if (_gyroOn || !_gyroAllowedNow()) return false;
  _gyroOn = true;
  _gyroBaseB = null;
  _gyroBaseG = null;
  _gyroLastT = 0;
  window.addEventListener("deviceorientation", _gyroHandle, { passive: true });
  return true;
}

function gyroStop() {
  const wasOn = _gyroOn || _gyroRaf || _gyroSentX !== 0 || _gyroSentY !== 0;
  if (_gyroOn) {
    _gyroOn = false;
    window.removeEventListener("deviceorientation", _gyroHandle);
  }
  if (_gyroRaf) {
    cancelAnimationFrame(_gyroRaf);
    _gyroRaf = 0;
  }
  _gyroBaseB = null;
  _gyroBaseG = null;
  _gyroTgtX = 0;
  _gyroTgtY = 0;
  _gyroCurX = 0;
  _gyroCurY = 0;
  if (document.body && document.body.classList.contains("gyro-on")) {
    document.body.classList.remove("gyro-on");
  }
  if (wasOn) _gyroPublish(0, 0, true);
}

function gyroSync() {
  if (_gyroAllowedNow()) gyroStart();
  else gyroStop();
}

function gyroRequestPerm() {
  if (!_gyroHasIosGate()) {
    gyroSync();
    return Promise.resolve(_gyroOn);
  }
  try {
    return DeviceOrientationEvent.requestPermission().then(res => {
      _gyroIosPerm = (res === "granted") ? "granted" : "denied";
      if (_gyroIosPerm === "granted") gyroSync();
      return _gyroIosPerm === "granted";
    }).catch(() => {
      _gyroIosPerm = "denied";
      return false;
    });
  } catch (e) {
    return Promise.resolve(false);
  }
}

function gyroSub(fn) {
  if (typeof fn !== "function") return () => {};
  _gyroSubs.add(fn);
  return () => { _gyroSubs.delete(fn); };
}

function gyroVal() {
  return { x: _gyroSentX, y: _gyroSentY };
}

// Inicializa --gx/--gy em 0 e observa visibilidade/troca menu↔batalha
(function initGyro() {
  const root = document.documentElement;
  if (root) {
    root.style.setProperty("--gx", "0");
    root.style.setProperty("--gy", "0");
  }
  document.addEventListener("visibilitychange", gyroSync);
  if (typeof MutationObserver !== "undefined" && document.body) {
    new MutationObserver(gyroSync).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  }
})();
