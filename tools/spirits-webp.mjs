// Gera/atualiza os WebP dos spirits ao lado dos PNG em public/img (ver build/spirits-webp.mjs).
// Uso: npm run webp            (só o que faltar ou mudou)
//      npm run webp -- --all   (refaz todos)
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { syncSpirits } from '../build/spirits-webp.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const force = process.argv.includes('--all');
const mb = b => (b / 1048576).toFixed(1) + ' MB';
const r = await syncSpirits(root, { force, log: n => process.stdout.write('.') });
console.log(`\n[spirits-webp] ${r.total} spirits: ${r.made} convertidos, ${r.kept} já em dia · PNG ${mb(r.pngBytes)} → WebP ${mb(r.webpBytes)}`);
