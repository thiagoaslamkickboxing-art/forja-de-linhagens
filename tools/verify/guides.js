// Teste dos guias do menu, das dicas de batalha e da migração do save v12 — Forja de Linhagens.
// Uso: node tools/verify/guides.js <url> <pasta-saida>   (ex.: http://127.0.0.1:8765/index.html out/guias)
//  1. Migração: save v11 com progresso, conta nova, v12 parcial (não pode repetir nem esconder guia errado, nem perder progresso).
//  2. Guias: em 5 tamanhos de tela, abre cada guia de src/data/guides.js e segue SÓ pelo quadro destacado e pelos botões do balão.
//     Confere quadro na tela, alvo dentro do quadro, balão na tela e sem cobrir o quadro, e P.gd no fim.
//  3. Pular, fila (1 por entrada), bloqueio por painel, "Rever dicas".
//  4. Dicas de batalha: cada condição mostra a faixa certa uma vez; nada em desafio; a partida não muda por causa delas.
// Firebase bloqueado; PW_CHANNEL=msedge usa o Edge instalado. Sai com código 1 se algo falhar.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [, , URL0, OUT] = process.argv;
if (!URL0 || !OUT) { console.error('uso: node tools/verify/guides.js <url> <pasta>'); process.exit(2); }
const SIZES = [[360, 740], [390, 844], [412, 915], [768, 1024], [1280, 800]];
const sleep = ms => new Promise(r => setTimeout(r, ms));
const inside = (a, b, t = 2) => a.left >= b.left - t && a.top >= b.top - t && a.left + a.width <= b.left + b.width + t && a.top + a.height <= b.top + b.height + t;
const overlap = (a, b, t = 2) => !(a.left + a.width <= b.left + t || b.left + b.width <= a.left + t || a.top + a.height <= b.top + t || b.top + b.height <= a.top + t);
let bad = 0;
const ok = (c, m) => { console.log((c ? '  OK    ' : '  FALHA ') + m); if (!c) bad++; return c; };

async function open(browser, w, h, save) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, serviceWorkers: 'block' });
  const page = await ctx.newPage(); page.logs = [];
  await page.route(/gstatic|googleapis|firebase|google-analytics|googletagmanager/, r => r.abort());
  page.on('console', m => { const t = m.text(); if (/Failed to load resource|Service Worker/.test(t)) return; if (m.type() === 'error' || (m.type() === 'warning' && /coach|guia|tutorial|Erro/.test(t))) page.logs.push(`[${m.type()}] ${t}`.slice(0, 250)); });
  page.on('pageerror', e => page.logs.push('[pageerror] ' + String(e).slice(0, 250)));
  await ctx.addInitScript(s => { if (sessionStorage.getItem('__t')) return; sessionStorage.setItem('__t', '1'); localStorage.clear(); localStorage.setItem('forja-intro-seen', '1'); if (s) localStorage.setItem('forja-progresso-v2', JSON.stringify(s)); }, save || null);
  await page.goto(URL0, { waitUntil: 'load' });
  await page.waitForFunction(() => { try { return !!GUIDES.length && !!window.GUIDES_UI; } catch (e) { return false; } });
  return page;
}
const state = page => page.evaluate(() => {
  const R = e => { if (!e || getComputedStyle(e).display === 'none') return null; const r = e.getBoundingClientRect(); return r.width > 0 ? { left: r.left, top: r.top, width: r.width, height: r.height } : null; };
  const co = document.getElementById('coach'), c = guideCur, s = c && c.g.steps[c.i], e = s && guideEl(s.target);
  const vis = x => { const b = co && co.querySelector(x); return !!(b && !b.hidden); };
  return { id: c && c.g.id, i: c ? c.i : -1, n: c ? c.g.steps.length : 0, tap: !!(s && s.tap && !c.fallback), fallback: !!(c && c.fallback), hidden: !!(c && c.hidden), hasTarget: !!(s && s.target),
    on: !!(co && co.classList.contains('on')), ring: co && R(co.querySelector('.coRing')), bub: co && R(co.querySelector('.coBub')), tgt: R(e), next: vis('.coNext'), skip: vis('.coSkip'), vw: innerWidth, vh: innerHeight };
});
// Conta preparada para o guia: tudo já visto, menos ele.
const prep = (page, id) => page.evaluate(id => {
  if (guideCur) guideEnd();
  for (const e of document.querySelectorAll('.sheet.on')) e.classList.remove('on');
  P.tut = 1; P.gd = {}; for (const g of GUIDES) if (g.id !== id) P.gd[g.id] = 1;
  P.st = P.st || {}; P.st.wins = 5; P.xp = 5000; P.coins = 99999; P.gems = 500;
  const first = id === 'g1' || id === 'g2' || id === 'g3' || id === 'g3b' || id === 'g5';
  P.stars = {};
  if (id === 'u1' || id === 'u3') for (let s = 1; s <= 10; s++) P.stars['0-' + s] = 1;
  else if (!first) for (let r = 0; r < 6; r++) for (let s = 1; s <= 10; s++) P.stars[r + '-' + s] = 3;
  if (id === 'u1') { for (const x of BASES) if (REALM_UNLOCK[1].schools.includes(C[x].s)) { P.heroes[x] = { lv: 1, cards: 0 }; break; } }
  curRealm = 0; curHard = false;
  P.altar = []; P.chests.m = 1; grantChest('p');
  const f = FUSED[0]; P.found[f] = 1; P.foundR[f] = { C: 1, R: 1 }; P.bestRar[f] = 'R'; grimMarkSeen(grimKnownKeys());
  ensureArch(); for (const k in P.arch.own) P.arch.own[k].xp = 30;
  document.body.className = 'home'; goHome();
  const g = GUIDES.find(x => x.id === id); let w = false; try { w = !!g.when(); } catch (e) { w = 'erro ' + e; }
  if (g.visit) setTab(g.visit);
  return w;
}, id);

async function runGuide(page, id, dir) {
  const w = await prep(page, id);
  if (w !== true) return ['condição when() = ' + w];
  for (let t = 0; t < 30 && !(await state(page)).on; t++) await sleep(150);
  let s = await state(page); const errs = [];
  if (s.id !== id) return ['guia não abriu (apareceu: ' + s.id + ')'];
  for (let guard = 0; s.id === id && guard < 14; guard++) {
    await sleep(750); s = await state(page); if (s.id !== id) break;
    const tag = 'passo ' + (s.i + 1), vp = { left: 0, top: 0, width: s.vw, height: s.vh };
    await page.screenshot({ path: path.join(dir, id + '_' + (s.i + 1) + '.png') });
    if (s.fallback) errs.push(tag + ': alvo sumiu (caiu no botão)');
    if (!s.hasTarget || !s.tgt) errs.push(tag + ': alvo não encontrado');
    else if (!s.ring) errs.push(tag + ': sem quadro');
    else {
      if (s.tap && !inside(s.ring, vp, 10)) errs.push(tag + ': quadro fora da tela');
      if (!overlap(s.ring, vp)) errs.push(tag + ': quadro invisível');
      if (!inside(s.tgt, s.ring)) errs.push(tag + ': quadro não contém o alvo');
      const cover = s.ring.height < s.vh * 0.45 && s.bub && overlap(s.bub, s.ring); if (cover) errs.push(tag + ': balão cobre o quadro');
    }
    if (!s.bub || !inside(s.bub, vp)) errs.push(tag + ': balão fora da tela');
    const i0 = s.i;
    if (s.tap) await page.mouse.click(s.ring.left + s.ring.width / 2, s.ring.top + s.ring.height / 2);
    else await page.click('#coach .coNext');
    for (let t = 0; t < 25; t++) { await sleep(120); s = await state(page); if (s.id !== id || s.i !== i0) break; }
    if (s.id === id && s.i === i0) { errs.push(tag + ': não avançou'); break; }
  }
  const end = await page.evaluate(id => ({ gd: P.gd[id], ls: JSON.parse(localStorage.getItem('forja-progresso-v2') || '{}').gd, on: COACH.isOn(), battle: !!G }), id);
  if (end.gd !== 1 || !end.ls || end.ls[id] !== 1) errs.push('visto não foi gravado');
  if (end.on) errs.push('destaque ficou ligado no fim');
  if (id === 'g1' && !end.battle) errs.push('Jogar não abriu a fase');
  return errs;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {});
  console.log('Migração do save');
  {
    // save v11: gerado pelo próprio jogo, sem o campo novo
    let p = await open(browser, 390, 844);
    const base = await p.evaluate(() => JSON.parse(JSON.stringify(P)));
    const all = await p.evaluate(() => ({ g: GUIDES.map(g => g.id), old: GUIDES.filter(g => g.old).map(g => g.id), t: BATTLE_TIPS.map(t => t.id), gd: P.gd, v: SAVE_VER }));
    ok(all.v === 13 && Object.keys(all.gd).length === 0, 'conta nova: v13 e nenhum guia visto');
    await p.context().close();
    const v11 = JSON.parse(JSON.stringify(base)); delete v11.gd; v11.v = 11; v11.tut = 1; v11.xp = 900; v11.coins = 1234; v11.gems = 77; v11.st = Object.assign({}, v11.st, { wins: 12 });
    for (let s = 1; s <= 10; s++) v11.stars['0-' + s] = 2;
    p = await open(browser, 390, 844, v11);
    const m = await p.evaluate(() => ({ gd: P.gd, xp: P.xp, coins: P.coins, gems: P.gems, wins: P.st.wins, stars: Object.keys(P.stars).length, heroes: Object.keys(P.heroes).length, lv: lvlOfXp(P.xp) }));
    ok(m.xp === 900 && m.coins === 1234 && m.gems >= 77 && m.wins === 12 && m.stars === 10 && m.heroes >= Object.keys(v11.heroes).length, 'v11 com progresso: nada se perdeu');
    ok(all.g.filter(x => !all.old.includes(x)).every(x => m.gd[x]) && all.t.every(x => m.gd[x]), 'v11: guias básicos e dicas de batalha já vistos');
    ok(m.gd.u1 && m.gd.u3 && !m.gd.u4 && !m.gd.u5 && !m.gd.u6 && !m.gd.u7, 'v11 com o Reino 1 vencido: U1/U3 vistos; U4 a U7 ainda vão aparecer');
    await p.evaluate(() => persist()); await p.reload({ waitUntil: 'load' }); await sleep(400);
    ok(await p.evaluate(a => JSON.stringify(P.gd) === a, JSON.stringify(m.gd)), 'recarregar não muda a lista');
    const un = await p.evaluate(() => { P.gd = { g1: 1 }; mergeP({ v: 12, gd: { g2: 1, '<x>': 1 }, xp: 900 }); return P.gd; });
    ok(JSON.stringify(un) === '{"g1":1,"g2":1}', 'mescla de dois aparelhos = união, sem ids estranhos');
    await p.context().close();
  }
  for (const [w, h] of SIZES) {
    console.log(`Guias ${w}x${h}`);
    const dir = path.join(OUT, w + 'x' + h); fs.mkdirSync(dir, { recursive: true });
    let page = await open(browser, w, h);
    const ids = await page.evaluate(() => GUIDES.map(g => g.id));
    for (const id of ids) {
      let e; try { e = await runGuide(page, id, dir); } catch (x) { e = [String(x).slice(0, 160)]; }
      ok(!e.length, id + (e.length ? ': ' + e.join('; ') : ''));
      if (id === 'g1') { const l = page.logs; await page.context().close(); page = await open(browser, w, h); page.logs.push(...l); } // saiu para a batalha
    }
    ok(!page.logs.length, 'console limpo' + (page.logs.length ? ': ' + [...new Set(page.logs)].slice(0, 4).join(' | ') : ''));
    await page.context().close();
  }
  console.log('Fila e controles');
  {
    const page = await open(browser, 390, 844);
    await page.evaluate(() => { P.tut = 1; P.st.wins = 3; P.gd = {}; goHome(); openCfg(); }); await sleep(1300);
    ok(!(await state(page)).id, 'não abre por cima de um painel');
    await page.evaluate(() => $('cfg').classList.remove('on')); await sleep(1300);
    ok((await state(page)).id === 'g1', 'abre quando o painel fecha');
    // toque fora do alvo não chega ao jogo
    await page.click('#coach .coNext'); await sleep(700);
    const t0 = await page.evaluate(() => $('home').dataset.tab); const r = await page.evaluate(() => { const b = document.querySelector('.tabs button[data-t="M"]').getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; });
    await page.mouse.click(r[0], r[1]); await sleep(300);
    ok(await page.evaluate(t => $('home').dataset.tab === t, t0), 'toque fora do alvo não abre outra aba');
    await page.click('#coach .coSkip'); await sleep(1500);
    let s = await state(page);
    ok(!s.id && await page.evaluate(() => P.gd.g1 === 1 && !COACH.isOn()), 'Pular encerra, marca como visto e não emenda outro');
    await page.evaluate(() => goHome()); await sleep(1400); s = await state(page);
    ok(s.id && s.id !== 'g1', 'próxima entrada mostra o próximo (' + s.id + ')');
    await page.evaluate(() => { guideSkip(); $('cfgReplayTips').click(); }); await sleep(1500);
    ok((await state(page)).id === 'g1', '"Rever dicas" recomeça a fila');
    await page.context().close();
  }
  console.log('Dicas de batalha');
  {
    const page = await open(browser, 390, 844), dir = path.join(OUT, 'dicas'); fs.mkdirSync(dir, { recursive: true });
    await page.evaluate(() => { P.tut = 1; for (const g of GUIDES) P.gd[g.id] = 1; });
    const mocks = {
      b_chefe: 'G.inWave=true;spawn("boss",2,2)', b_voador: 'G.inWave=true;spawn("f",2,2)', b_reacoes: 'G.reactN={vapor:1}',
      b_auras: 'G.traps.push({owner:G.units[0],cls:G.units[0].cls,sch:"F",kind:"mina",col:2,y:3,rad:1,dmg:1,ab:{},pop:1})', b_cedo: 'G.inWave=false;G.wave=2;G.nextT=20' };
    for (const [id, js] of Object.entries(mocks)) {
      const r = await page.evaluate(([id, js]) => { for (const t of BATTLE_TIPS) P.gd[t.id] = 1; delete P.gd[id]; battleTipHide(); guideTipAt = 0; startPhase({ r: 1, s: 1 }); G.nextT = 5; (0, eval)(js); battleTipTick(); const b = $('bTip'), q = b && b.getBoundingClientRect(); return { on: !!(b && b.classList.contains('on')), t: b && b.innerText, gd: P.gd[id], left: q && q.left, right: q && q.right, vw: innerWidth }; }, [id, js]);
      await sleep(400); await page.screenshot({ path: path.join(dir, id + '.png') });
      ok(r.on && r.gd === 1 && r.left >= 0 && r.right <= r.vw, id + ' → ' + String(r.t).replace(/\n/g, ': '));
    }
    ok(await page.evaluate(() => { battleTipHide(); guideTipAt = 0; battleTipTick(); return !$('bTip').classList.contains('on'); }), 'não repete');
    ok(await page.evaluate(() => { P.gd = {}; guideTipAt = 0; startPhase({ mode: 'daily' }); G.reactN = { vapor: 1 }; battleTipTick(); return !$('bTip').classList.contains('on'); }), 'nada em desafio');
    ok(await page.evaluate(() => { startPhase({ r: 1, s: 1 }); G.reactN = { vapor: 1 }; guideTipAt = 0; P.gd = {}; const a = JSON.stringify(recResult()), n = G.rec.a.length, r = rndState(); battleTipTick(); return $('bTip').classList.contains('on') && a === JSON.stringify(recResult()) && n === G.rec.a.length && r === rndState(); function rndState() { return G.stepN + '|' + G.gold + '|' + G.enemies.length; } }), 'a dica não altera a partida nem a gravação');
    ok(!page.logs.length, 'console limpo' + (page.logs.length ? ': ' + [...new Set(page.logs)].slice(0, 4).join(' | ') : ''));
    await page.context().close();
  }
  await browser.close();
  console.log(bad ? `FALHOU: ${bad} item(ns)` : 'GUIAS OK');
  process.exit(bad ? 1 : 0);
})();
