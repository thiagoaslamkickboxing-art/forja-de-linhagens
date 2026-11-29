// Regressão: o teste de Deus (código de dev / ?god=) não pode registrar o Deus nem liberar o Panteão.
// Uso: node tools/verify/test-god-lock.js <url>
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {});
  const p = await b.newPage();
  await p.route(/gstatic|googleapis|firebase/, r => r.abort());
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(process.argv[2]); await p.waitForTimeout(800);
  const r = await p.evaluate(async () => {
    const before = { gods: areGodsUnlocked(), found: GODS.filter(id => P.found[id]) };
    window.testGod('solD', true);
    await new Promise(res => setTimeout(res, 300));
    const fused = G && G.units.some(u => C[u.cls].tier === 5);
    return { before, fused, after: { gods: areGodsUnlocked(), found: GODS.filter(id => P.found[id]) } };
  });
  console.log(JSON.stringify(r), errs.length ? errs : '');
  const ok = r.fused && !r.before.gods && !r.after.gods && r.after.found.length === 0;
  console.log(ok ? 'OK: Deus formado no teste, Panteão continua bloqueado e nada foi registrado' : 'FALHOU');
  await b.close(); process.exitCode = ok ? 0 : 1;
})();
