// Extrator de vídeo MP4 → tira horizontal PNG em loop contínuo (com crossfade nas pontas)
// Uso: node tools/video-to-fx.mjs <input.mp4> <output.png> [--frames=18] [--mode=black|magenta|green] [--size=144]
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { chromium } from 'playwright';

const args = process.argv.slice(2);
const pos = args.filter(a => !a.startsWith('--'));
const opts = Object.fromEntries(
  args.filter(a => a.startsWith('--')).map(a => {
    const [k, v] = a.slice(2).split('=');
    return [k, v ?? 'true'];
  })
);

if (pos.length < 2) {
  console.error('Uso: node tools/video-to-fx.mjs <input.mp4> <output.png> [--frames=18] [--mode=auto|black|magenta|green] [--size=144]');
  process.exit(1);
}

const inputPath = path.resolve(pos[0]);
const outputPath = path.resolve(pos[1]);
const numFrames = Number(opts.frames || 18);
const mode = opts.mode || 'auto';
const targetSize = Number(opts.size || 144);
const blendFrames = Math.min(4, Math.floor(numFrames / 4));

if (!fs.existsSync(inputPath)) {
  console.error('Arquivo não encontrado:', inputPath);
  process.exit(1);
}

// Mini servidor HTTP local para servir o MP4 sem restrições de CORS/file://
const server = http.createServer((req, res) => {
  if (req.url === '/video.mp4') {
    const stat = fs.statSync(inputPath);
    const range = req.headers.range;
    if (range) {
      const [s, e] = range.replace(/bytes=/, '').split('-');
      const start = parseInt(s, 10);
      const end = e ? parseInt(e, 10) : stat.size - 1;
      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${stat.size}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': end - start + 1,
        'Content-Type': 'video/mp4'
      });
      fs.createReadStream(inputPath, { start, end }).pipe(res);
    } else {
      res.writeHead(200, { 'Content-Length': stat.size, 'Content-Type': 'video/mp4' });
      fs.createReadStream(inputPath).pipe(res);
    }
    return;
  }
  res.writeHead(200, { 'Content-Type': 'text/html' });
  res.end('<!DOCTYPE html><html><body><video id="v" muted playsinline preload="auto" src="/video.mp4"></video></body></html>');
});

await new Promise(r => server.listen(0, '127.0.0.1', r));
const port = server.address().port;

const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${port}/`);

  const result = await page.evaluate(async ({ numFrames, mode, targetSize, blendFrames }) => {
    const v = document.getElementById('v');
    await new Promise((resolve, reject) => {
      if (v.readyState >= 1) return resolve();
      v.onloadedmetadata = resolve;
      v.onerror = () => reject(new Error('Falha ao carregar vídeo'));
    });

    const dur = v.duration;
    const vw = v.videoWidth, vh = v.videoHeight;

    // Captura numFrames + blendFrames no miolo estável (12%..90% da duração)
    const totalCap = numFrames + blendFrames;
    const tStart = dur * 0.12;
    const tEnd = dur * 0.90;
    const span = Math.max(0.4, tEnd - tStart);

    const cap = document.createElement('canvas');
    cap.width = vw; cap.height = vh;
    const cg = cap.getContext('2d', { willReadFrequently: true });

    const rawFrames = [];
    for (let i = 0; i < totalCap; i++) {
      const t = tStart + (i / totalCap) * span;
      await new Promise(resolve => {
        const done = () => { v.removeEventListener('seeked', done); resolve(); };
        v.addEventListener('seeked', done);
        v.currentTime = Math.min(dur - 0.02, Math.max(0, t));
      });
      cg.drawImage(v, 0, 0, vw, vh);
      rawFrames.push(cg.getImageData(0, 0, vw, vh));
    }

    // Detecta modo do fundo automaticamente pela mediana de 12 pontos (evita faísca no canto enganar o preto)
    let detected = mode;
    if (detected === 'auto') {
      const d = rawFrames[0].data;
      const pts = [
        [2,2],[vw-3,2],[2,vh-3],[vw-3,vh-3],
        [vw>>1,2],[vw>>1,vh-3],[2,vh>>1],[vw-3,vh>>1],
        [vw>>1,vh>>1],[vw>>2,vh>>2],[(vw*3)>>2,vh>>2],[vw>>2,(vh*3)>>2]
      ];
      let darkCnt = 0, greenCnt = 0, magCnt = 0;
      for (const [px, py] of pts) {
        const idx = (py * vw + px) * 4;
        const r = d[idx], g = d[idx + 1], b = d[idx + 2];
        if (Math.max(r, g, b) < 40) darkCnt++;
        else if (g - Math.max(r, b) > 50) greenCnt++;
        else if (Math.min(r, b) - g > 50) magCnt++;
      }
      if (darkCnt >= greenCnt && darkCnt >= magCnt) detected = 'black';
      else if (greenCnt >= magCnt) detected = 'green';
      else detected = 'magenta';
    }

    // Limpa cada quadro conforme o modo e calcula bounding box global (estável)
    let minX = vw, minY = vh, maxX = 0, maxY = 0;
    const cleaned = rawFrames.map(imgData => {
      const d = new Uint8ClampedArray(imgData.data);
      for (let y = 0; y < vh; y++) {
        for (let x = 0; x < vw; x++) {
          const i = (y * vw + x) * 4;
          let r = d[i], g = d[i + 1], b = d[i + 2], a = 255;
          if (detected === 'black') {
            const mx = Math.max(r, g, b);
            // Remove ruído de compressão H.264 no preto (luminância < 14 vira preto puro)
            if (mx < 14) { r = 0; g = 0; b = 0; }
            else if (mx < 32) {
              const k = (mx - 14) / 18;
              r = Math.round(r * k); g = Math.round(g * k); b = Math.round(b * k);
            }
            if (mx > 28) {
              if (x < minX) minX = x; if (x > maxX) maxX = x;
              if (y < minY) minY = y; if (y > maxY) maxY = y;
            }
          } else if (detected === 'green') {
            const rb = r > b ? r : b, exc = g - rb;
            if (exc > 40 && g > 90) {
              const t = Math.min(1, Math.max(0, (exc - 40) / 65));
              a = Math.round((1 - t) * 255);
              if (a > 0 && a < 255) g = Math.min(g, rb);
            } else if (exc > 14 && g > 80) {
              const sp = Math.min(1, (exc - 14) / 40);
              g = Math.round(g - (g - rb) * sp * 0.78);
            }
            if (a > 24) {
              if (x < minX) minX = x; if (x > maxX) maxX = x;
              if (y < minY) minY = y; if (y > maxY) maxY = y;
            }
          } else {
            const rb = r < b ? r : b, mag = rb - g, diff = Math.abs(r - b);
            if (mag > 42 && diff < 95 && rb > 95) {
              const t = Math.min(1, Math.max(0, (mag - 42) / 65));
              a = Math.round((1 - t) * 255);
              if (a > 0 && a < 255) {
                const avg = Math.min(rb, Math.max(g, 40));
                r = Math.min(r, Math.round(r * (1 - t * 0.65) + avg * (t * 0.65)));
                b = Math.min(b, Math.round(b * (1 - t * 0.65) + avg * (t * 0.65)));
              }
            } else if (mag > 16 && diff < 72 && b > 90 && r > 90) {
              const sp = Math.min(1, (mag - 16) / 45);
              b = Math.round(b - (b - g) * sp * 0.68);
              r = Math.round(r - (r - g) * sp * 0.25);
            }
            if (a > 24) {
              if (x < minX) minX = x; if (x > maxX) maxX = x;
              if (y < minY) minY = y; if (y > maxY) maxY = y;
            }
          }
          d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = a;
        }
      }
      return new ImageData(d, vw, vh);
    });

    if (maxX <= minX || maxY <= minY) { minX = 0; minY = 0; maxX = vw - 1; maxY = vh - 1; }
    // Pequena folga de 4px no bounding box global
    minX = Math.max(0, minX - 4); minY = Math.max(0, minY - 4);
    maxX = Math.min(vw - 1, maxX + 4); maxY = Math.min(vh - 1, maxY + 4);
    const bw = maxX - minX + 1, bh = maxY - minY + 1;

    // Crossfade dos últimos blendFrames sobre os primeiros blendFrames para loop perfeito
    for (let k = 0; k < blendFrames; k++) {
      const wTail = (k + 1) / (blendFrames + 1); // 0..1
      const wHead = 1 - wTail;
      const head = cleaned[k].data;
      const tail = cleaned[numFrames + k].data;
      for (let i = 0; i < head.length; i++) {
        head[i] = Math.round(head[i] * wTail + tail[i] * wHead);
      }
    }

    // Dimensão final de cada quadro da tira (enquadramento proporcional ao herói + máscara elíptica nas bordas)
    const sc = targetSize / Math.max(bw, bh);
    const fw = Math.max(16, Math.round(bw * sc));
    const fh = Math.max(16, Math.round(bh * sc));

    const strip = document.createElement('canvas');
    strip.width = fw * numFrames;
    strip.height = fh;
    const sg = strip.getContext('2d');
    sg.imageSmoothingEnabled = true;
    sg.imageSmoothingQuality = 'high';

    const tmp = document.createElement('canvas');
    tmp.width = vw; tmp.height = vh;
    const tg = tmp.getContext('2d');

    const fcan = document.createElement('canvas');
    fcan.width = fw; fcan.height = fh;
    const fg = fcan.getContext('2d', { willReadFrequently: true });

    for (let i = 0; i < numFrames; i++) {
      tg.clearRect(0, 0, vw, vh);
      tg.putImageData(cleaned[i], 0, 0);

      fg.clearRect(0, 0, fw, fh);
      fg.drawImage(tmp, minX, minY, bw, bh, 0, 0, fw, fh);

      // Máscara elíptica suave nas bordas (elimina 100% qualquer margem reta/quadrada do vídeo!)
      const fd = fg.getImageData(0, 0, fw, fh);
      const p = fd.data;
      const cx = (fw - 1) * 0.5, cy = (fh - 1) * 0.5;
      const rx = Math.max(1, fw * 0.49), ry = Math.max(1, fh * 0.49);
      for (let y = 0; y < fh; y++) {
        const dy = (y - cy) / ry;
        const dy2 = dy * dy;
        for (let x = 0; x < fw; x++) {
          const dx = (x - cx) / rx;
          const dist = Math.sqrt(dx * dx + dy2);
          if (dist > 0.62) {
            const k = dist >= 1 ? 0 : Math.pow(1 - (dist - 0.62) / 0.38, 1.8);
            const idx = (y * fw + x) * 4;
            if (detected === 'black') {
              p[idx] = Math.round(p[idx] * k);
              p[idx + 1] = Math.round(p[idx + 1] * k);
              p[idx + 2] = Math.round(p[idx + 2] * k);
            } else {
              p[idx + 3] = Math.round(p[idx + 3] * k);
            }
          }
        }
      }
      fg.putImageData(fd, 0, 0);
      sg.drawImage(fcan, i * fw, 0);
    }

    return {
      dataUrl: strip.toDataURL('image/png'),
      detected, dur, vw, vh, bw, bh, fw, fh, numFrames
    };
  }, { numFrames, mode, targetSize, blendFrames });

  const b64 = result.dataUrl.replace(/^data:image\/png;base64,/, '');
  fs.writeFileSync(outputPath, Buffer.from(b64, 'base64'));
  console.log(JSON.stringify({
    saved: outputPath,
    bytes: fs.statSync(outputPath).size,
    detectedBg: result.detected,
    durationSec: Number(result.dur.toFixed(2)),
    videoRes: `${result.vw}x${result.vh}`,
    frameRes: `${result.fw}x${result.fh}`,
    frames: result.numFrames
  }));
} finally {
  await browser.close();
  server.close();
}
