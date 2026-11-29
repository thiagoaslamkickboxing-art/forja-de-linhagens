// Compara screenshots pixel a pixel (canvas do navegador).
// Uso 1: node tools/verify/imgdiff.js <pastaA> <pastaB> [pastaDiff]            → diferença exata
// Uso 2: node tools/verify/imgdiff.js --envelope <pastaNova> <base1> <base2> [base3...]
//   Duas rodadas do MESMO código já diferem em alguns pixels (timers reais do menu, toasts, partículas).
//   O modo envelope mede esse ruído entre as rodadas de base e aprova a tela nova se a menor diferença
//   dela para qualquer base não passar de max(3 × ruído base×base, ruído + 300 px).
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');

async function diffDirs(page, A, B, D) {
  const out = {};
  if (D) fs.mkdirSync(D, { recursive: true });
  for (const f of fs.readdirSync(A).filter(f => f.endsWith('.png')).sort()) {
    const pb = path.join(B, f);
    if (!fs.existsSync(pb)) { out[f] = { missing: true }; continue; }
    const da = 'data:image/png;base64,' + fs.readFileSync(path.join(A, f)).toString('base64');
    const db = 'data:image/png;base64,' + fs.readFileSync(pb).toString('base64');
    const r = await page.evaluate(async ([da, db, wantDiff]) => {
      const load = s => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = s; });
      const [ia, ib] = await Promise.all([load(da), load(db)]);
      if (ia.width !== ib.width || ia.height !== ib.height) return { size: true };
      const w = ia.width, h = ia.height, mk = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
      const ca = mk(), cb = mk(); ca.getContext('2d').drawImage(ia, 0, 0); cb.getContext('2d').drawImage(ib, 0, 0);
      const pa = ca.getContext('2d').getImageData(0, 0, w, h), pb = cb.getContext('2d').getImageData(0, 0, w, h);
      let n = 0, x0 = w, y0 = h, x1 = -1, y1 = -1;
      const o = mk(), oc = o.getContext('2d'); oc.drawImage(ia, 0, 0); oc.fillStyle = 'rgba(0,0,0,.6)'; oc.fillRect(0, 0, w, h);
      const od = oc.getImageData(0, 0, w, h);
      for (let i = 0; i < pa.data.length; i += 4) {
        if (pa.data[i] !== pb.data[i] || pa.data[i + 1] !== pb.data[i + 1] || pa.data[i + 2] !== pb.data[i + 2] || pa.data[i + 3] !== pb.data[i + 3]) {
          n++; const p = i / 4, x = p % w, y = (p / w) | 0; if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y;
          od.data[i] = 255; od.data[i + 1] = 0; od.data[i + 2] = 255; od.data[i + 3] = 255;
        }
      }
      oc.putImageData(od, 0, 0);
      return { n, total: w * h, box: n ? [x0, y0, x1, y1] : null, diff: wantDiff && n ? o.toDataURL() : null };
    }, [da, db, !!D]);
    if (r.diff) fs.writeFileSync(path.join(D, f), Buffer.from(r.diff.split(',')[1], 'base64'));
    delete r.diff; out[f] = r;
  }
  return out;
}

(async () => {
  const args = process.argv.slice(2);
  const browser = await chromium.launch(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {});
  const page = await browser.newPage(); await page.setContent('<canvas></canvas>');
  let bad = 0;
  if (args[0] === '--envelope') {
    const [NEW, ...BASES] = args.slice(1);
    const noise = {}, best = {};
    for (let i = 0; i < BASES.length; i++) for (let j = i + 1; j < BASES.length; j++) {
      const d = await diffDirs(page, BASES[i], BASES[j]);
      for (const [f, r] of Object.entries(d)) noise[f] = Math.max(noise[f] || 0, r.n || 0);
    }
    for (const b of BASES) {
      const d = await diffDirs(page, b, NEW);
      for (const [f, r] of Object.entries(d)) best[f] = Math.min(best[f] == null ? Infinity : best[f], r.missing || r.size ? Infinity : r.n);
    }
    for (const f of Object.keys(best).sort()) {
      const lim = Math.max(3 * noise[f], noise[f] + 300), ok = best[f] <= lim; // partículas/brasas animadas variam; regressão real de layout/CSS muda milhares de px
      if (!ok) bad++;
      console.log(f.padEnd(22), `${ok ? 'ok   ' : 'FORA '} menor diferença p/ a base: ${best[f]} px · ruído base×base: ${noise[f]} px`);
    }
    console.log(bad ? `RESULTADO: ${bad} tela(s) fora do ruído` : 'RESULTADO: todas as telas dentro do ruído das rodadas de base');
  } else {
    const [A, B, D] = args;
    const d = await diffDirs(page, A, B, D);
    for (const [f, r] of Object.entries(d)) {
      if (r.missing) { console.log(f.padEnd(22), 'FALTA em B'); bad++; continue; }
      if (r.size) { console.log(f.padEnd(22), 'TAMANHO DIFERENTE'); bad++; continue; }
      if (r.n) bad++;
      console.log(f.padEnd(22), r.n ? `${r.n} px diferentes (${(100 * r.n / r.total).toFixed(3)}%) caixa ${r.box}` : 'idêntico');
    }
    console.log(bad ? `RESULTADO: ${bad} tela(s) diferentes` : 'RESULTADO: todas idênticas');
  }
  await browser.close(); process.exitCode = bad ? 1 : 0;
})();
