// Compara as screenshots de duas pastas pixel a pixel (via canvas do navegador).
// Uso: node tools/verify/imgdiff.js <pastaA> <pastaB> [pastaDiff]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [, , A, B, D] = process.argv;
(async () => {
  const browser = await chromium.launch(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {});
  const page = await browser.newPage();
  await page.setContent('<canvas id=c></canvas>');
  if (D) fs.mkdirSync(D, { recursive: true });
  let bad = 0;
  for (const f of fs.readdirSync(A).filter(f => f.endsWith('.png')).sort()) {
    const pb = path.join(B, f);
    if (!fs.existsSync(pb)) { console.log(f.padEnd(22), 'FALTA em B'); bad++; continue; }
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
      const out = mk(), oc = out.getContext('2d'); oc.drawImage(ia, 0, 0); oc.fillStyle = 'rgba(0,0,0,.6)'; oc.fillRect(0, 0, w, h);
      const od = oc.getImageData(0, 0, w, h);
      for (let i = 0; i < pa.data.length; i += 4) {
        if (pa.data[i] !== pb.data[i] || pa.data[i + 1] !== pb.data[i + 1] || pa.data[i + 2] !== pb.data[i + 2] || pa.data[i + 3] !== pb.data[i + 3]) {
          n++; const p = i / 4, x = p % w, y = (p / w) | 0; if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y;
          od.data[i] = 255; od.data[i + 1] = 0; od.data[i + 2] = 255; od.data[i + 3] = 255;
        }
      }
      oc.putImageData(od, 0, 0);
      return { n, total: w * h, box: n ? [x0, y0, x1, y1] : null, diff: wantDiff && n ? out.toDataURL() : null };
    }, [da, db, !!D]);
    if (r.size) { console.log(f.padEnd(22), 'TAMANHO DIFERENTE'); bad++; continue; }
    if (r.n) bad++;
    console.log(f.padEnd(22), r.n ? `${r.n} px diferentes (${(100 * r.n / r.total).toFixed(3)}%) caixa ${r.box}` : 'idêntico');
    if (r.diff) fs.writeFileSync(path.join(D, f), Buffer.from(r.diff.split(',')[1], 'base64'));
  }
  console.log(bad ? `RESULTADO: ${bad} tela(s) diferentes` : 'RESULTADO: todas idênticas');
  await browser.close(); process.exitCode = bad ? 1 : 0;
})();
