// Teste do tutorial em vários tamanhos de tela — Forja de Linhagens.
// Uso: node tools/verify/tutorial.js <url> <pasta-saida>   (ex.: http://127.0.0.1:8765/index.html out/tut)
//  - Abre ?tutorial=1 com save limpo, joga o tutorial inteiro usando SÓ os pontos destacados pelo COACH
//    (toca no centro do quadro; arrasta do quadro 1 ao quadro 2). Se o quadro estiver no lugar errado, o passo não avança.
//  - Em cada passo confere: quadro dentro da tela; balão dentro da tela e sem cobrir o quadro;
//    para alvos do HUD (#bSummon, #prepStart, #linBar, #bSpell), o quadro contém o elemento.
//  - Salva <pasta>/<largura>x<altura>/<passo>.png e <pasta>/report.json. Sai com código 1 se algo falhar.
// Firebase bloqueado; PW_CHANNEL=msedge usa o Edge instalado.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [, , URL0, OUT] = process.argv;
if (!URL0 || !OUT) { console.error('uso: node tools/verify/tutorial.js <url> <pasta>'); process.exit(2); }
const SIZES = [[360, 740], [390, 844], [412, 915], [768, 1024], [1280, 800]];
const DOM_TARGET = { 2: '#bSummon', 4: '#prepStart', 7: '#linBar', 10: '#bSpell' };
const TOL = 2;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const inside = (a, b, t = TOL) => a.left >= b.left - t && a.top >= b.top - t && a.left + a.width <= b.left + b.width + t && a.top + a.height <= b.top + b.height + t;
const overlap = (a, b, t = TOL) => !(a.left + a.width <= b.left + t || b.left + b.width <= a.left + t || a.top + a.height <= b.top + t || b.top + b.height <= a.top + t);
const ctr = r => [r.left + r.width / 2, r.top + r.height / 2];

async function runSize(browser, w, h, report) {
  const dir = path.join(OUT, w + 'x' + h); fs.mkdirSync(dir, { recursive: true });
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, serviceWorkers: 'block', hasTouch: false });
  const page = await ctx.newPage();
  await page.route(/gstatic|googleapis|firebase|google-analytics|googletagmanager/, r => r.abort());
  const logs = [];
  page.on('console', m => { const t = m.text(); if (/Failed to load resource|Service Worker/.test(t)) return; if (m.type() === 'error' || (m.type() === 'warning' && /coach|tutorial|Erro/.test(t))) logs.push(`[${m.type()}] ${t}`.slice(0, 300)); });
  page.on('pageerror', e => logs.push('[pageerror] ' + String(e).slice(0, 300)));
  await ctx.addInitScript(() => { try { localStorage.clear(); localStorage.setItem('forja-intro-seen', '1'); } catch (e) {} });
  const sep = URL0.includes('?') ? '&' : '?';
  await page.goto(URL0 + sep + 'tutorial=1', { waitUntil: 'load' });
  const res = { size: w + 'x' + h, steps: [], ok: true, logs };
  const fail = (step, msg) => { res.ok = false; res.steps.push({ step, ok: false, msg }); console.log(`  FALHA ${w}x${h} passo ${step}: ${msg}`); };
  try { await page.waitForFunction(() => window.TUT && window.TUT.isActive() && document.querySelector('#coach.on'), null, { timeout: 30000 }); }
  catch (e) { fail(0, 'tutorial não abriu'); await ctx.close(); return res; }

  const state = () => page.evaluate(() => {
    const R = e => { if (!e || getComputedStyle(e).display === 'none') return null; const r = e.getBoundingClientRect(); return r.width > 0 ? { left: r.left, top: r.top, width: r.width, height: r.height } : null; };
    const co = document.getElementById('coach');
    const next = co && co.querySelector('.coNext');
    return {
      step: window.TUT && window.TUT.isActive() ? window.TUT.currentStep() : 0,
      on: !!(co && co.classList.contains('on')),
      r1: co ? R(co.querySelector('.coRing')) : null, r2: co ? R(co.querySelector('.coRing.two')) : null,
      bub: co ? R(co.querySelector('.coBub')) : null,
      next: !!(next && !next.hidden), vw: innerWidth, vh: innerHeight,
      tutEnd: !!document.querySelector('#tutEnd.on')
    };
  });
  const domRect = sel => page.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { left: r.left, top: r.top, width: r.width, height: r.height }; }, sel);
  const waitStepChange = async (from, ms) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const s = await state(); if (s.step !== from || s.tutEnd) return s; await sleep(150); } return null; };
  const drag = async (a, b) => {
    const [ax, ay] = ctr(a), [bx, by] = ctr(b);
    await page.mouse.move(ax, ay); await page.mouse.down();
    for (let i = 1; i <= 12; i++) { await page.mouse.move(ax + (bx - ax) * i / 12, ay + (by - ay) * i / 12); await sleep(16); }
    await page.mouse.up();
  };

  let guard = 0;
  while (guard++ < 30) {
    await sleep(700); // o quadro desliza até o alvo
    const s = await state();
    if (s.tutEnd || !s.step) break;
    const id = s.step;
    await page.screenshot({ path: path.join(dir, String(id).padStart(2, '0') + '.png') });
    const vp = { left: 0, top: 0, width: s.vw, height: s.vh };
    const errs = [];
    if (!s.on) errs.push('destaque desligado');
    if (!s.r1) errs.push('sem quadro');
    if (s.r1 && !inside(s.r1, vp, 8)) errs.push('quadro fora da tela');
    if (s.r2 && !inside(s.r2, vp, 8)) errs.push('quadro 2 fora da tela');
    if (!s.bub) errs.push('sem balão');
    else {
      if (!inside(s.bub, vp)) errs.push('balão fora da tela');
      if (s.r1 && overlap(s.bub, s.r1)) errs.push('balão cobre o quadro');
      if (s.r2 && overlap(s.bub, s.r2)) errs.push('balão cobre o quadro 2');
    }
    if (DOM_TARGET[id] && s.r1) { const d = await domRect(DOM_TARGET[id]); if (!d || !inside(d, s.r1)) errs.push('quadro não contém ' + DOM_TARGET[id]); }
    // ação do passo, só nos pontos destacados
    let moved = null;
    try {
      if (s.next) { await page.click('#coach .coNext'); moved = await waitStepChange(id, 4000); }
      else if (s.r1 && s.r2) { await drag(s.r1, s.r2); moved = await waitStepChange(id, id === 11 ? 2500 : 6000); if (!moved && id === 11) { await sleep(700); const s2 = await state(); if (s2.r1 && s2.r2) { await drag(s2.r1, s2.r2); moved = await waitStepChange(id, 6000); } } }
      else if (s.r1) {
        const [x, y] = ctr(s.r1); await page.mouse.click(x, y);
        if (id === 10) { await sleep(300); const cv = await domRect('#cv'); await page.mouse.click(cv.left + cv.width / 2, cv.top + cv.height * 0.3); }
        moved = await waitStepChange(id, id === 4 ? 30000 : 6000);
      }
    } catch (e) { errs.push('ação: ' + String(e).slice(0, 120)); }
    if (!moved) errs.push('passo não avançou com a ação nos pontos destacados');
    if (errs.length) fail(id, errs.join('; ')); else { res.steps.push({ step: id, ok: true }); console.log(`  OK    ${w}x${h} passo ${id}`); }
    if (!moved) break;
    if (id === 12) break; // a fusão divina abre vídeo e tela do Deus
  }
  // fim: vídeo do Deus → tela do Deus → "Sua jornada começa"
  const t0 = Date.now(); let ended = false;
  while (Date.now() - t0 < 40000) {
    const st = await page.evaluate(() => {
      const vis = s => { const e = document.querySelector(s); return !!(e && e.offsetParent !== null && getComputedStyle(e).opacity !== '0' && getComputedStyle(e).pointerEvents !== 'none'); };
      return { skip: vis('#godVidSkip'), gr: vis('#godReveal.on .grBtn'), end: !!document.querySelector('#tutEnd.on') };
    });
    if (st.end) { ended = true; break; }
    if (st.skip) await page.click('#godVidSkip').catch(() => {});
    else if (st.gr) await page.click('#godReveal .grBtn').catch(() => {});
    await sleep(400);
  }
  await page.screenshot({ path: path.join(dir, '99_fim.png') });
  if (!ended) fail(99, 'não chegou à tela final');
  if (logs.length) { res.ok = false; console.log(`  ${logs.length} erro(s) no console em ${w}x${h}`); }
  await ctx.close();
  return res;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {});
  const report = [];
  for (const [w, h] of SIZES) { console.log(`${w}x${h}`); report.push(await runSize(browser, w, h, report)); }
  await browser.close();
  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2));
  const bad = report.filter(r => !r.ok);
  console.log(bad.length ? `FALHOU em ${bad.map(r => r.size).join(', ')}` : 'TUTORIAL OK em todos os tamanhos');
  process.exit(bad.length ? 1 : 0);
})();
