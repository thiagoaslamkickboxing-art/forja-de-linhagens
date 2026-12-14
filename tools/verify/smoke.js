// Teste de fumaça + snapshot de dados + screenshots — Forja de Linhagens.
// Uso: node tools/verify/smoke.js <url> <pasta-saida> [--make-fixture]
//  - Firebase bloqueado (não cria usuários anônimos no projeto); entra como convidado offline.
//  - Math.random semeado, relógio congelado e requestAnimationFrame manual: telas e dados reprodutíveis.
//  - Sem --make-fixture, carrega o save de tools/verify/save-fixture.json (criado no código antigo) no localStorage.
// Saída: <pasta>/report.json (erros, etapas, snapshot de dados e do save) e <pasta>/*.png.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [, , URL0, OUT, FLAG] = process.argv;
const MAKE = FLAG === '--make-fixture';
const FIX = path.join(__dirname, 'save-fixture.json');
const NAMES = JSON.parse(fs.readFileSync(path.join(__dirname, 'globals.json'), 'utf8'));
fs.mkdirSync(OUT, { recursive: true });

const INIT = (fixture) => {
  // determinismo
  let s = 12345, clk = 1764400000000, pc = 1000;
  Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const RD = Date;
  class FD extends RD { constructor(...a) { if (a.length) super(...a); else super(clk); } static now() { return clk; } }
  window.Date = FD;
  performance.now = () => pc;
  window.__advance = (ms) => { clk += ms; pc += ms; };
  window.__reseed = (n) => { s = n | 0; }; // timers reais consomem Math.random em quantidade variável: ressemeia antes de cada bloco medido
  const rafQ = [];
  window.requestAnimationFrame = (f) => { rafQ.push(f); return rafQ.length; };
  window.cancelAnimationFrame = () => {};
  window.__frames = (n, ms = 16) => { for (let i = 0; i < n; i++) { window.__advance(ms); const q = rafQ.splice(0); for (const f of q) { try { f(pc); } catch (e) { console.error('raf', e); } } } };
  // timers: setTimeout/setInterval continuam reais (fluxos de login/intro dependem deles)
  try {
    if (fixture) { for (const [k, v] of Object.entries(fixture)) localStorage.setItem(k, v); }
  } catch (e) {}
};

(async () => {
  const fixture = MAKE ? { 'forja-intro-seen': '1' } : JSON.parse(fs.readFileSync(FIX, 'utf8'));
  const browser = await chromium.launch(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {});
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 1, serviceWorkers: 'block' });
  const page = await ctx.newPage();
  await page.route(/gstatic|googleapis|firebase|google-analytics|googletagmanager/, r => r.abort());
  const logs = [];
  page.on('console', m => { if (/Failed to load resource: net::ERR_FAILED|Service Worker registration blocked/.test(m.text())) return; if (m.type() === 'error' || m.type() === 'warning') logs.push(`[${m.type()}] ${m.text()}`.slice(0, 300)); });
  page.on('pageerror', e => logs.push('[pageerror] ' + String(e).slice(0, 300)));
  const noise = [];
  page.on('requestfailed', r => { const u = r.url(); if (/gstatic|googleapis|firebase|google/.test(u)) return; if (/\?v=[0-9a-f]{8}$|\.(m4a|mp4)(\?|$)/.test(u)) { noise.push(u); return; } /* downloads de pacote interrompidos e streaming de mídia cancelado pelo navegador */ logs.push('[reqfail] ' + u); });
  await ctx.addInitScript(INIT, fixture);
  const steps = [];
  const shot = async (name) => { await settle(); await page.screenshot({ path: path.join(OUT, name + '.png'), animations: 'disabled', caret: 'hide' }); };
  const step = async (name, fn) => {
    const before = logs.length; let ok = true, err = null;
    try { await fn(); } catch (e) { ok = false; err = String(e).slice(0, 300); }
    steps.push({ name, ok, err, newLogs: logs.slice(before) });
    console.log((ok ? 'OK   ' : 'FALHA') + ' ' + name + (err ? ' — ' + err : '') + (logs.length > before ? ` (${logs.length - before} log)` : ''));
  };
  // estabiliza a tela antes da foto: rede ociosa, fontes prontas, imagens decodificadas, toasts fechados, rolagens no topo
  const settle = async () => {
    await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; setTimeout(r, 3000); })));
      { const e = document.getElementById('tmDlSuggest'); if (e) e.innerHTML = e.innerHTML.replace(/\d[\d.,]*\s*MB/g, '## MB'); } // tamanho do pacote varia com o cache
      // "Recursos offline" em Configurações: versão do asset-manifest, MB baixados e % dependem do build e do cache
      { const e = document.getElementById('cfg'); if (e) { const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) n.nodeValue = n.nodeValue.replace(/v?\d{4}\.\d{2}\.\d{2}-[0-9a-f]{6}/g, 'v#').replace(/\d[\d.,]*\s*(MB|GB|KB|%)/g, '## $1'); } }
      // partículas do fundo do menu (brasas e vaga-lumes) dependem de quantos timers reais rodaram
      try { (0, eval)('mEmbers.length=0;mFlies.length=0'); } catch (e) {}
      for (const id of ['toast', 'hToast']) { const e = document.getElementById(id); if (e) e.classList.remove('on', 'show'); }
      window.scrollTo(0, 0); for (const e of document.querySelectorAll('*')) if (e.scrollTop) e.scrollTop = 0;
      window.__reseed(777); window.__frames(3);
    });
    await page.waitForTimeout(400);
  };
  const visible = sel => page.locator(sel).isVisible().catch(() => false);
  const frames = n => page.evaluate(n => window.__frames(n), n);
  const closeOv = () => page.evaluate(() => { const open = []; for (const id of ['loot', 'over', 'pre', 'hero', 'grim', 'cfg', 'acct', 'schUnlock', 'godReveal', 'codes', 'credits', 'dlModal']) { const e = document.getElementById(id); if (e && e.classList.contains('on')) { open.push(id); e.classList.remove('on'); } } return open; });

  await step('abrir o jogo', async () => {
    await page.goto(URL0 + (URL0.includes('?') ? '&' : '?') + 'smoke=1', { waitUntil: 'load' });
    await page.waitForTimeout(300); await frames(5); await shot('01_splash');
  });
  // snapshot de dados logo após carregar (antes de qualquer interação)
  const snapshot = await page.evaluate((names) => {
    const seen = new WeakSet();
    const rep = (k, v) => {
      if (typeof v === 'function') return 'fn:' + String(v);
      if (v && typeof v === 'object') { if (v instanceof Node) return '[node]'; if (v instanceof HTMLImageElement) return '[img]'; if (seen.has(v)) return '[ref]'; seen.add(v); if (v instanceof Set) return { __set: [...v] }; if (v instanceof Map) return { __map: [...v] }; }
      return v;
    };
    const out = {};
    for (const n of names) { try { const v = (0, eval)(n); out[n] = JSON.stringify(v, rep); } catch (e) { out[n] = '!' + e.name; } }
    return out;
  }, NAMES);

  await step('splash → intro → título', async () => {
    await page.click('#splashScr');
    for (let i = 0; i < 80; i++) {
      await page.waitForTimeout(150); await frames(2);
      if (await visible('#introVidSkip')) await page.click('#introVidSkip').catch(() => {});
      if (await visible('#essLoadSkip')) await page.click('#essLoadSkip').catch(() => {});
      if (await visible('#bLoginGuest')) { await shot('02_login'); await page.click('#bLoginGuest'); }
      if (await visible('#gcKeep')) await page.click('#gcKeep');
      if (await visible('#tmPlay')) break;
    }
    if (!(await visible('#tmPlay'))) throw new Error('menu título não apareceu');
    await frames(3); await shot('03_titulo');
  });
  if (MAKE) await page.evaluate(() => { P.tut = 1; });
  await step('Jogar → hub', async () => {
    await page.click('#tmPlay'); await page.waitForTimeout(200); await frames(5);
    if (await visible('#tutSkip')) throw new Error('caiu no tutorial');
    if (!(await page.evaluate(() => document.body.classList.contains('home')))) throw new Error('hub não abriu');
    await shot('04_hub');
  });
  await step('fase 1-1: invocar, fundir e vencer', async () => {
    const r = await page.evaluate(() => {
      window.__reseed(1); startPhase({ r: 1, s: 1, hard: false });
      const real = () => G.units.filter(u => !u.minion);
      let fused = 0, summoned = 0, t = 0;
      const tryFuse = () => { const us = real().filter(u => C[u.cls].tier < 5); for (let i = 0; i < us.length; i++) for (let j = i + 1; j < us.length; j++) { const a = us[i], b = us[j]; if (C[a.cls].tier !== C[b.cls].tier) continue; const f = fusionOf(a, b); if (f.err) continue; fuse(a, b); fused++; return true; } return false; };
      while (!G.over && t < 900) {
        while (G.gold >= cost() && freeCells().length) { summon(); summoned++; }
        if (freeCells().length === 0 || real().length > 8) tryFuse();
        if (!G.inWave && G.nextT > 0.5) G.nextT = 0.5;
        if (G.inWave && G.mana >= 100 && G.enemies.length) cast(G.enemies[0].x, G.enemies[0].y);
        G.lives = G.maxLives; // smoke: garante a vitória; o que se testa é o fluxo até finish(true)
        step(0.05); t += 0.05;
      }
      return { over: G.over, won: G.lives > 0, wave: G.wave, summoned, fused };
    });
    await frames(3); await shot('05_fim_fase');
    if (!r.over || !r.won || !r.summoned || !r.fused) throw new Error('fase: ' + JSON.stringify(r));
    steps.push({ name: 'fase-resultado', ok: true, info: r });
    await page.evaluate(() => { const b = [...document.querySelectorAll('#over button, #over .btn')].find(x => x.offsetParent); if (b) b.click(); else goHome(); });
    await page.waitForTimeout(200); await frames(5);
    if (!(await page.evaluate(() => document.body.classList.contains('home')))) await page.evaluate(() => goHome());
  });
  await step('altar e abertura de baú', async () => {
    const o = await closeOv(); if (o.length) steps.push({ name: 'overlays fechados antes do altar', ok: true, info: o });
    await page.evaluate(() => { setTab('F'); grantChest('p'); altarSpeedup(99999); renderAltar(); });
    await frames(3); await shot('06_altar');
    await page.evaluate(() => { const el = [...document.querySelectorAll('#altar *')].find(e => e.onclick && e.offsetParent); if (el) el.click(); });
    await page.waitForTimeout(200); await frames(3);
    await page.evaluate(() => { if (!document.querySelector('#loot.on,#prOv')) { P.chests.m = (P.chests.m || 0) + 1; openChest('m'); } });
    await page.waitForTimeout(400); await frames(3);
    if (await visible('#prOv')) {
      // abertura nova (ui/pack-reveal.js): baú → moedas → pacotinho → cartas; toca para abrir, depois "Pular" e "Continuar"
      await shot('07_bau');
      await page.evaluate(() => $('prOv').click()); await page.waitForTimeout(1800); await shot('07b_pacote');
      await page.evaluate(() => { const s = document.querySelector('#prOv .prSkip'); if (s && !s.hidden) s.click(); });
      await page.waitForTimeout(600); await shot('07c_resumo');
      await page.evaluate(() => { const b = document.querySelector('#prOv .prOk'); if (b) b.click(); });
      await page.waitForTimeout(400);
      if (await page.evaluate(() => !!document.getElementById('prOv'))) throw new Error('revelação do baú não fechou');
    } else {
      if (!(await visible('#loot'))) throw new Error('baú não abriu (#loot / #prOv)');
      await shot('07_bau'); await page.click('#lootOk').catch(() => page.evaluate(() => $('loot').classList.remove('on')));
    }
  });
  await step('Grimório', async () => {
    const o = await closeOv(); if (o.length) steps.push({ name: 'overlays fechados antes do Grimório', ok: true, info: o });
    await page.evaluate(() => setTab('H')); await frames(2);
    await page.evaluate(() => document.getElementById('hGrim').click()); await page.waitForTimeout(150); await frames(3);
    // cartas novas: primeiro vem o pacotinho (ui/grim-reveal.js); abre, vira tudo e segue para o Grimório
    if (await visible('#prOv')) { // fusões novas: pacotinho (ui/pack-reveal.js) → Pular → "Abrir o Grimório"
      await shot('08a_pacotinho');
      await page.evaluate(() => $('prOv').click()); await page.waitForTimeout(1200);
      await page.evaluate(() => { const s = document.querySelector('#prOv .prSkip'); if (s && !s.hidden) s.click(); });
      await page.waitForTimeout(600); await shot('08b_pacotinho_aberto');
      await page.evaluate(() => { const b = document.querySelector('#prOv .prOk'); if (b) b.click(); });
      await page.waitForTimeout(500); await frames(3);
    } else if (await visible('#grimPack')) {
      await shot('08a_pacotinho');
      await page.evaluate(() => document.querySelector('#grimPack .gpkPack').click()); await page.waitForTimeout(900);
      await page.evaluate(() => { const b = [...document.querySelectorAll('#grimPack button')].find(x => x.textContent === 'Revelar tudo' && !x.hidden); if (b) b.click(); });
      await page.waitForTimeout(2500); await shot('08b_pacotinho_aberto');
      await page.evaluate(() => { const b = [...document.querySelectorAll('#grimPack button')].find(x => !x.hidden && /Abrir o Grimório|Pular/.test(x.textContent)); if (b) b.click(); });
      await page.waitForTimeout(400); await frames(3);
    }
    if (!(await visible('#grim'))) throw new Error('grimório não abriu');
    await shot('08_grimorio'); await page.click('#bClose');
  });
  await step('Configurações', async () => {
    await closeOv();
    await page.evaluate(() => document.getElementById('hCfg').click()); await page.waitForTimeout(150); await frames(2);
    if (!(await visible('#cfg'))) throw new Error('config não abriu');
    await shot('09_config'); await page.click('#cfgClose');
  });
  await step('abas do hub', async () => {
    await page.evaluate(() => { setTab('F'); if (typeof cidCenterOn === 'function') cidCenterOn(CID_B.forja.x, true); });
    await frames(2);
    await page.click('#cidB_forja'); await page.waitForTimeout(150); await frames(2);
    if (!(await visible('#cidModal'))) throw new Error('painel da Forja não abriu');
    await page.click('#cidMClose'); await page.waitForTimeout(100);
    for (const t of ['D', 'B', 'L', 'M', 'F']) { await page.evaluate(t => setTab(t), t); await frames(2); await shot('10_aba_' + t); }
  });
  await step('Escalada', async () => {
    const r = await page.evaluate(() => { window.__reseed(2); escState(); startPhase({ mode: 'esc' }); for (let i = 0; i < 200; i++) step(0.05); try { draw(); } catch (e) { return 'draw:' + e; } return G && G.ph && G.ph.mode; });
    await frames(2); await shot('11_escalada');
    if (r !== 'esc') throw new Error('escalada: ' + r);
    await page.evaluate(() => goHome()); await frames(2);
  });
  const saveAfter = await page.evaluate(() => { try { save(); } catch (e) {} const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/^forja-(progresso|save-meta|intro|logged)|^backup_save$/.test(k)) o[k] = localStorage.getItem(k); } return o; });
  if (MAKE) { fs.writeFileSync(FIX, JSON.stringify(saveAfter, null, 1)); console.log('fixture salvo em', FIX); }
  await step('tutorial (?tutorial=1)', async () => {
    const p2 = await ctx.newPage(); p2.on('pageerror', e => logs.push('[pageerror tut] ' + String(e).slice(0, 300)));
    p2.on('console', m => { if (m.type() === 'error') logs.push('[error tut] ' + m.text().slice(0, 300)); });
    await p2.goto(URL0 + (URL0.includes('?') ? '&' : '?') + 'tutorial=1', { waitUntil: 'load' });
    await p2.waitForTimeout(500); await p2.evaluate(() => window.__frames(20));
    const ok = await p2.evaluate(() => !!(window.TUT && window.TUT.isActive && window.TUT.isActive()));
    await p2.screenshot({ path: path.join(OUT, '12_tutorial.png').replace(/\\/g, '/'), animations: 'disabled' });
    await p2.close(); if (!ok) throw new Error('tutorial não ativou');
  });
  const report = { url: URL0, steps, logs, snapshot, save: MAKE ? null : saveAfter };
  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 1));
  const fails = steps.filter(s => !s.ok).length;
  console.log(`\n${steps.length} etapas, ${fails} falha(s), ${logs.length} log(s) de erro/aviso`);
  for (const l of logs) console.log('  ' + l);
  await browser.close();
  process.exitCode = fails ? 1 : 0;
})();
