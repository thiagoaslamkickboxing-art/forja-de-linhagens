// Confere que dist/index.html é o index.html da main com SÓ estas trocas:
//   <script src="audio-manager.js|tutorial.js|asset-manager.js|firebase-cloud.js"> → mesmos arquivos com hash em assets/
//   <link css/fonts.css> + <style>…</style> + <link css/theme.css>          → um <link> para assets/index-<hash>.css
//   <script>…jogo…</script>                                                 → <script src="./assets/game-<hash>.js">
// Uso: node tools/verify/check-html.js [ref=3227267]
const fs = require('fs'), path = require('path');
const { execFileSync } = require('child_process');
const root = path.join(__dirname, '..', '..');
// referência: último commit antes da modularização (o index.html com o <script> embutido)
const REF = process.argv[2] || '3227267';
const gitExe = (() => { for (const g of ['git', path.join(process.env.LOCALAPPDATA || '', 'GitHubDesktop', 'app-3.7.1', 'resources', 'app', 'git', 'cmd', 'git.exe')]) { try { execFileSync(g, ['--version'], { stdio: 'ignore' }); return g; } catch (e) {} } throw new Error('git não encontrado'); })();
// O index.html da main começa com BOM; o novo não tem. Sem efeito: <meta charset="utf-8"> é a 1ª tag do <head>.
let exp = execFileSync(gitExe, ['show', `${REF}:index.html`], { cwd: root, encoding: 'utf8', maxBuffer: 1 << 28 });
if (exp.charCodeAt(0) === 0xFEFF) exp = exp.slice(1);
const dist = fs.readFileSync(path.join(root, 'dist', 'index.html'), 'utf8');
const pick = re => { const m = dist.match(re); if (!m) throw new Error('não achei no dist: ' + re); return m[0]; };
const rep = (a, b) => { if (!exp.includes(a)) throw new Error('não achei na main: ' + a.slice(0, 80)); exp = exp.replace(a, b); };
rep('<script src="audio-manager.js"></script>', pick(/<script src="\.\/assets\/audio-[0-9a-f]{8}\.js"><\/script>/));
rep('<script src="tutorial.js"></script>', pick(/<script src="\.\/assets\/tutorial-[0-9a-f]{8}\.js"><\/script>/));
rep('<script src="asset-manager.js"></script>', pick(/<script src="\.\/assets\/assets-[0-9a-f]{8}\.js"><\/script>/));
rep('<script type="module" src="firebase-cloud.js"></script>', pick(/<script type="module" src="\.\/assets\/firebase-[0-9a-f]{8}\.js"><\/script>/));
const s0 = exp.indexOf('<link rel="stylesheet" href="css/fonts.css">'), s1 = exp.indexOf('<link rel="stylesheet" href="css/theme.css">\n') + '<link rel="stylesheet" href="css/theme.css">\n'.length;
exp = exp.slice(0, s0) + pick(/ *<link rel="stylesheet" crossorigin href="\.\/assets\/index-[\w-]{8}\.css">\n/) + exp.slice(s1);
const j0 = exp.lastIndexOf('<script>\n'), j1 = exp.lastIndexOf('</script>') + 9;
exp = exp.slice(0, j0) + pick(/<script src="\.\/assets\/game-[0-9a-f]{8}\.js"><\/script>/) + exp.slice(j1);
if (exp === dist) { console.log('HTML OK: dist/index.html = index.html da ' + REF + ' com apenas as trocas de <script>/<link> esperadas'); process.exit(0); }
let i = 0; while (exp[i] === dist[i]) i++;
console.log('HTML DIFERENTE na posição', i, '\nesperado:', JSON.stringify(exp.slice(i - 60, i + 120)), '\ndist:    ', JSON.stringify(dist.slice(i - 60, i + 120)));
process.exit(1);
