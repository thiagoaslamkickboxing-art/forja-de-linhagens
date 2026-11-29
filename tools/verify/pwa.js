// Teste do PWA com service worker de verdade (perfil persistente do navegador).
// Uso: node tools/verify/pwa.js <url> <pasta-perfil> [rótulo]
//  1. abre a URL com o SW liberado e espera ele controlar a página;
//  2. lista caches e confere CACHE_VERSION / CORE_ASSETS;
//  3. instalabilidade (CDP Page.getInstallabilityErrors) e manifest/ícones;
//  4. fica offline, recarrega e confere que o jogo abre (splash + script do jogo carregado).
// Rodar duas vezes com o mesmo perfil e a mesma origem, trocando o servidor (antigo → novo), testa a atualização.
const { chromium } = require('playwright');
const [, , URL0, PROFILE, TAG = ''] = process.argv;
(async () => {
  const ctx = await chromium.launchPersistentContext(PROFILE, { channel: process.env.PW_CHANNEL || undefined, viewport: { width: 412, height: 915 } });
  const page = ctx.pages()[0] || await ctx.newPage();
  await page.route(/gstatic|googleapis|firebase|google-analytics|googletagmanager/, r => r.abort());
  const errs = [];
  page.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  const out = { tag: TAG };
  await page.goto(URL0, { waitUntil: 'load' });
  await page.waitForTimeout(500);
  out.swBefore = await page.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); return r && r.active ? r.active.scriptURL : null; });
  // garante SW novo ativo e controlando
  await page.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); if (r) await r.update().catch(() => {}); });
  await page.waitForTimeout(1500);
  await page.reload({ waitUntil: 'load' }); await page.waitForTimeout(1500);
  out.controlled = await page.evaluate(() => !!navigator.serviceWorker.controller);
  out.caches = await page.evaluate(async () => { const o = {}; for (const k of await caches.keys()) { const c = await caches.open(k); o[k] = (await c.keys()).map(r => new URL(r.url).pathname); } return o; });
  out.gameScript = await page.evaluate(() => [...document.scripts].map(s => s.src.split('/').pop()).filter(Boolean));
  out.hasGame = await page.evaluate(() => typeof startPhase === 'function' && typeof P === 'object');
  // instalabilidade
  try {
    const cdp = await ctx.newCDPSession(page);
    const r = await cdp.send('Page.getInstallabilityErrors');
    out.installErrors = r.installabilityErrors.map(e => e.errorId);
    const m = await cdp.send('Page.getAppManifest');
    out.manifestErrors = (m.errors || []).map(e => e.message);
    out.manifestUrl = m.url;
  } catch (e) { out.installErrors = ['(CDP indisponível) ' + e.message]; }
  out.icons = await page.evaluate(async () => { const r = []; for (const p of ['img/icon-192.png', 'img/icon-512.png', 'img/icon-512-maskable.png']) { const x = await fetch(p); r.push(p + ':' + x.status); } return r; });
  // offline
  await ctx.setOffline(true);
  await page.reload({ waitUntil: 'load' }).catch(e => { out.offlineReloadErr = String(e).slice(0, 120); });
  await page.waitForTimeout(1500);
  out.offline = await page.evaluate(() => ({ splash: document.body.classList.contains('splash'), game: typeof startPhase === 'function', title: document.title })).catch(e => ({ err: String(e).slice(0, 120) }));
  await ctx.setOffline(false);
  out.pageErrors = errs;
  console.log(JSON.stringify(out, null, 1));
  await ctx.close();
})();
