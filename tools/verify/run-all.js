// Roda todas as checagens contra um servidor já no ar e compara com a linha de base (tools/baseline/out/).
// Uso: node tools/verify/run-all.js <url-do-index> <rótulo>
//   ex.: npm run build && npx vite preview --port 8766   (noutro terminal)
//        node tools/verify/run-all.js http://127.0.0.1:8766/index.html etapa5
// Linha de base: gerada uma vez no código antigo (bot_main_a.json, smoke_main_a/, econ_main.txt).
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path');
const [, , URL0, TAG = 'atual'] = process.argv;
const B = path.join(__dirname, '..', 'baseline', 'out');
const node = (args, env = {}) => { try { return { ok: true, out: execFileSync(process.execPath, args, { env: { ...process.env, ...env }, encoding: 'utf8', maxBuffer: 1 << 28 }) }; } catch (e) { return { ok: false, out: (e.stdout || '') + (e.stderr || '') }; } };
const res = [];
const say = (name, r, extra = '') => { res.push([name, r.ok]); console.log(`\n=== ${name}: ${r.ok ? 'OK' : 'FALHOU'} ${extra}\n${r.out.trim().split('\n').slice(-25).join('\n')}`); };

// 1) bot determinístico
const botOut = path.join(B, `bot_${TAG}.json`);
const bot = node([path.join(__dirname, '..', 'bot', 'bot.js'), path.join(B, 'jobs.json')], { DET: '1', RAW: '1', GAME_URL: URL0 });
fs.writeFileSync(botOut, bot.out);
say('bot (DET, partida a partida)', bot.ok ? node([path.join(__dirname, '..', 'baseline', 'compare-bot.js'), path.join(B, 'bot_main_a.json'), botOut]) : bot);
// 2) econ-sim (não lê o jogo; só confirma que a ferramenta segue igual)
const econ = node([path.join(__dirname, '..', 'econ-sim.js'), '300']);
const econSame = econ.ok && econ.out.replace(/\r/g, '') === fs.readFileSync(path.join(B, 'econ_main.txt'), 'utf8').replace(/^﻿/, '').replace(/\r/g, '');
say('econ-sim', { ok: econSame, out: econSame ? 'saída idêntica à linha de base' : econ.out });
// 3) smoke + snapshot + save
const sDir = path.join(B, `smoke_${TAG}`);
const sm = node([path.join(__dirname, 'smoke.js'), URL0, sDir]);
say('smoke (fluxo completo)', sm);
say('snapshot de dados e save', node([path.join(__dirname, 'compare-report.js'), path.join(B, 'smoke_main_a', 'report.json'), path.join(sDir, 'report.json')]));
// 4) telas: comparadas com a linha de base; o ruído de referência é main_a × main_b
say('screenshots (envelope de ruído de 3 rodadas da base)', node([path.join(__dirname, 'imgdiff.js'), '--envelope', sDir, ...['a', 'b', 'c'].map(x => path.join(B, 'smoke_main_' + x))]));
console.log('\nRESUMO ' + TAG + ': ' + res.map(([n, ok]) => `${ok ? '✔' : '✘'} ${n}`).join(' | '));
process.exitCode = res.every(([, ok]) => ok) ? 0 : 1;
