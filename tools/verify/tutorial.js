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
const DOM_TARGET = { 2: '#bSummon', 4: '#prepStart', 6: '#linBar', 7: '#bSpell' };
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

  // Confere o destaque visível (quadro, balão, alvo do HUD) e grava a captura
  const check = async (s, name, domSel) => {
    await page.screenshot({ path: path.join(dir, name + '.png') });
    const vp = { left: 0, top: 0, width: s.vw, height: s.vh }, errs = [];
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
    if (domSel && s.r1) { const d = await domRect(domSel); if (!d || !inside(d, s.r1)) errs.push('quadro não contém ' + domSel); }
    return errs;
  };
  // Espera o próximo destaque (passo novo) passando pelas telas do Deus (vídeo → "Continuar")
  const waitNext = async (from, ms) => {
    const t0 = Date.now();
    while (Date.now() - t0 < ms) {
      const o = await page.evaluate(() => {
        const vis = s => { const e = document.querySelector(s); return !!(e && e.offsetParent !== null && getComputedStyle(e).opacity !== '0' && getComputedStyle(e).pointerEvents !== 'none'); };
        return { skip: vis('#godVidSkip'), gr: vis('#godReveal.on .grBtn') };
      });
      if (o.skip) await page.click('#godVidSkip').catch(() => {});
      else if (o.gr) await page.click('#godReveal .grBtn').catch(() => {});
      const s = await state();
      if (s.tutEnd) return s;
      if (s.step && s.step !== from && s.on) return s;
      await sleep(250);
    }
    return null;
  };

  let s = await state(), guard = 0;
  while (s && !s.tutEnd && guard++ < 20) {
    await sleep(700); // o quadro desliza até o alvo
    s = await state();
    const id = s.step;
    if (!id) break;
    const errs = await check(s, String(id).padStart(2, '0'), DOM_TARGET[id]);
    let next = null;
    try {
      if (s.next) { await page.click('#coach .coNext'); }
      else if (s.r1 && s.r2) { await drag(s.r1, s.r2); }
      else if (s.r1) {
        const [x, y] = ctr(s.r1); await page.mouse.click(x, y);
        if (id === 7) { // Arquiteto: o balão troca para a mira sobre os inimigos
          await sleep(800);
          const sa = await state();
          errs.push(...(await check(sa, '07b_mira')));
          if (!sa.r1) errs.push('mira sem quadro nos inimigos');
          else { const [ax, ay] = ctr(sa.r1); await page.mouse.click(ax, ay); }
        }
      }
      next = await waitNext(id, id === 4 || id === 7 ? 32000 : id === 8 ? 45000 : 8000);
    } catch (e) { errs.push('ação: ' + String(e).slice(0, 120)); }
    if (!next) errs.push('passo não avançou com a ação nos pontos destacados');
    if (errs.length) fail(id, errs.join('; ')); else { res.steps.push({ step: id, ok: true }); console.log(`  OK    ${w}x${h} passo ${id}`); }
    s = next;
  }
  let ended = !!(s && s.tutEnd);
  await page.screenshot({ path: path.join(dir, '98_fim.png') });
  if (!ended) fail(99, 'não chegou à tela final');
  else {
    // 1ª vez: "Abrir meu baú" abre o Baú de Madeira na hora
    const before = await page.evaluate(() => (P.chests && P.chests.m) || 0);
    await page.click('#tutEndOk');
    await sleep(1800);
    await page.screenshot({ path: path.join(dir, '99_bau.png') });
    const after = await page.evaluate(() => ({ m: (P.chests && P.chests.m) || 0, tut: P.tut, home: document.body.classList.contains('home') }));
    if (!(before >= 1 && after.m === before - 1)) fail(99, `baú não abriu (antes ${before}, depois ${after.m})`);
    if (after.tut !== 1) fail(99, 'P.tut não ficou 1');
    // Fecha a revelação do baú como o jogador faria; em seguida o guia G1 tem de abrir (src/ui/guides.js)
    let g1 = false;
    for (let t = 0; t < 60 && !g1; t++) {
      await page.evaluate(() => { const b = ['#prOv .prOk', '#prOv .prSkip', '#loot.on button'].map(q => document.querySelector(q)).find(e => e && e.offsetParent !== null); if (b) b.click(); });
      await sleep(400);
      g1 = await page.evaluate(() => !!(guideCur && guideCur.g.id === 'g1' && COACH.isOn()));
    }
    await sleep(600); await page.screenshot({ path: path.join(dir, '99c_guia.png') });
    if (!g1) fail(99, 'guia G1 não abriu depois do baú');
  }
  if (logs.length) { res.ok = false; console.log(`  ${logs.length} erro(s) no console em ${w}x${h}`); }
  await ctx.close();
  return res;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  // som sem toque prévio, como no WebView do app (?tutorial=1 abre direto na 1ª fala)
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'], ...(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {}) });
  const report = [];
  for (const [w, h] of SIZES) { console.log(`${w}x${h}`); report.push(await runSize(browser, w, h, report)); }
  await browser.close();
  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2));
  const bad = report.filter(r => !r.ok);
  console.log(bad.length ? `FALHOU em ${bad.map(r => r.size).join(', ')}` : 'TUTORIAL OK em todos os tamanhos');
  process.exit(bad.length ? 1 : 0);
})();
