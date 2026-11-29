// Prova que a divisão do código não mudou NADA: a concatenação dos arquivos de src/<bundle>.order.json
// tem de ser byte a byte igual à de uma versão de referência (src/ da ref, ou, em refs antigas, o <script>
// do index.html e os .js soltos). Padrão: HEAD (o último commit), ou seja, prova que as mudanças
// ainda não commitadas são refatoração pura. Com 3227267 compara com o código de antes da modularização.
// Uso: node tools/verify/check-split.js [ref-git=HEAD]
const fs = require('fs'), path = require('path');
const { execFileSync } = require('child_process');
const root = path.join(__dirname, '..', '..');
const REF = process.argv[2] || 'HEAD';
const gitExe = (() => {
  for (const g of ['git', path.join(process.env.LOCALAPPDATA || '', 'GitHubDesktop', 'app-3.7.1', 'resources', 'app', 'git', 'cmd', 'git.exe')]) {
    try { execFileSync(g, ['--version'], { stdio: 'ignore' }); return g; } catch (e) {}
  }
  throw new Error('git não encontrado');
})();
const show = p => execFileSync(gitExe, ['show', `${REF}:${p}`], { cwd: root, encoding: 'utf8', maxBuffer: 1 << 28 });
const tryShow = p => { try { return execFileSync(gitExe, ['show', `${REF}:${p}`], { cwd: root, encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { return null; } };
let ORIG;
if (tryShow('src/game.order.json')) { // ref já modularizada: concatena os arquivos da própria ref
  const cat = n => JSON.parse(show(`src/${n}.order.json`)).map(show).join('');
  ORIG = { game: cat('game'), audio: cat('audio'), tutorial: cat('tutorial'), assets: cat('assets'), firebase: cat('firebase') };
} else { // ref antiga: <script> embutido no index.html + arquivos soltos na raiz
  const html = show('index.html');
  ORIG = {
    game: html.slice(html.lastIndexOf('<script>\n') + 9, html.lastIndexOf('</script>')),
    audio: show('audio-manager.js'), tutorial: show('tutorial.js'), assets: show('asset-manager.js'), firebase: show('firebase-cloud.js'),
  };
}
let bad = 0;
for (const name of Object.keys(ORIG)) {
  const of = path.join(root, 'src', `${name}.order.json`);
  if (!fs.existsSync(of)) { console.log(`${name}: (sem ${path.relative(root, of)}, ainda não dividido)`); continue; }
  const list = JSON.parse(fs.readFileSync(of, 'utf8'));
  const parts = list.map(f => fs.readFileSync(path.join(root, f), 'utf8'));
  const cat = parts.join('');
  const o = ORIG[name];
  if (cat === o) {
    console.log(`${name}: IDÊNTICO byte a byte ao original de ${REF} (${list.length} arquivos, ${Buffer.byteLength(cat)} bytes)`);
    for (let i = 0; i < list.length; i++) console.log(`   ${String(parts[i].split('\n').length - 1).padStart(5)} linhas  ${list[i]}`);
    // o arquivo publicado (dist/assets/<nome>-<hash>.js) tem de ser exatamente essa concatenação
    const dd = path.join(root, 'dist', 'assets');
    const built = fs.existsSync(dd) ? fs.readdirSync(dd).filter(f => new RegExp(`^${name}-[0-9a-f]{8}\\.js$`).test(f)) : [];
    if (built.length === 1) {
      const same = fs.readFileSync(path.join(dd, built[0]), 'utf8') === o;
      if (!same) bad++;
      console.log(`   dist/assets/${built[0]}: ${same ? 'IDÊNTICO ao original' : 'DIFERENTE do original!'}`);
    } else if (built.length > 1) { bad++; console.log('   mais de um', name, 'em dist/assets:', built); }
  } else {
    bad++;
    let i = 0; while (i < o.length && cat[i] === o[i]) i++;
    const line = o.slice(0, i).split('\n').length;
    console.log(`${name}: DIFERENTE a partir do caractere ${i} (linha ${line} do original)\n  original: ${JSON.stringify(o.slice(i, i + 120))}\n  novo:     ${JSON.stringify(cat.slice(i, i + 120))}`);
  }
}
process.exitCode = bad ? 1 : 0;
