// Plugin do Vite: "scripts clássicos concatenados".
//
// O jogo depende de ~450 globais compartilhadas entre sistemas (P, G, tabelas, funções que o bot troca via eval).
// Por isso o código NÃO vira ES modules: cada bundle é a concatenação, na ordem de src/<nome>.order.json,
// de arquivos .js comuns, servida como UM <script> clássico — exatamente a mesma semântica do <script>
// único que existia no index.html (mesmo hoisting, mesmo "use strict", mesmas globais).
//
// No index.html:   <script src="/@forja/game.js"></script>
//  - dev:   o middleware serve a concatenação com source map embutido (erros apontam src/battle/x.js:linha)
//           e recarrega a página quando um arquivo da lista muda.
//  - build: emite dist/assets/<nome>-<hash>.js e troca a tag no HTML.
// O mesmo vale para o módulo do Firebase (type="module"): só importa URLs do gstatic, então é publicado como está.
// Também, no dev, /service-worker.js vira um SW que se desinstala (senão o cache do SW serviria código velho).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import MagicString, { Bundle } from 'magic-string';

export default function forjaClassic({ bundles }) {
  let root = process.cwd(), base = './', isBuild = false;
  const fileListCache = {};
  const readList = (name) => {
    const listFile = path.join(root, bundles[name]);
    const list = JSON.parse(fs.readFileSync(listFile, 'utf8'));
    fileListCache[name] = list.map(f => path.join(root, f));
    return list;
  };
  const concat = (name, withMap) => {
    const list = readList(name);
    const b = new Bundle({ separator: '' });
    for (const rel of list) {
      const code = fs.readFileSync(path.join(root, rel), 'utf8');
      b.addSource({ filename: rel.replace(/\\/g, '/'), content: new MagicString(code) });
    }
    let code = b.toString();
    if (withMap) {
      const map = b.generateMap({ includeContent: true, hires: false, file: `${name}.js` });
      map.sources = map.sources.map(s => '/' + s.replace(/^(\.\.\/)+/, ''));
      code += `\n//# sourceMappingURL=data:application/json;base64,${Buffer.from(JSON.stringify(map)).toString('base64')}\n`;
    }
    return code;
  };
  // aceita <script src=...> (clássico) e <script type="module" src=...> (o módulo do Firebase, publicado sem transformação)
  const tagRe = (name) => new RegExp(`<script( type="module")? src="/@forja/${name}\\.js"></script>`);
  const tagType = {};
  const emitted = {};

  return {
    name: 'forja-classic',
    enforce: 'post', // generateBundle depois que o Vite gerou o index.html
    configResolved(c) { root = c.root; base = c.base; isBuild = c.command === 'build'; },

    // ---------- dev ----------
    configureServer(server) {
      for (const n of Object.keys(bundles)) readList(n);
      server.middlewares.use((req, res, next) => {
        const url = (req.url || '').split('?')[0];
        const m = /^\/@forja\/([\w-]+)\.js$/.exec(url);
        if (m && bundles[m[1]]) {
          try {
            res.setHeader('Content-Type', 'text/javascript; charset=utf-8');
            res.setHeader('Cache-Control', 'no-store');
            res.end(concat(m[1], true));
          } catch (e) { res.statusCode = 500; res.end(`console.error(${JSON.stringify('[forja-classic] ' + e.message)})`); }
          return;
        }
        if (url === '/service-worker.js') { // SW "suicida" no dev: limpa caches e se desregistra
          res.setHeader('Content-Type', 'text/javascript; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store');
          res.end(`self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.map(k=>caches.delete(k)))).then(()=>self.registration.unregister())));`);
          return;
        }
        next();
      });
      const reload = (file) => {
        const f = path.resolve(file);
        const listFiles = Object.values(bundles).map(b => path.join(root, b));
        if (listFiles.includes(f)) { for (const n of Object.keys(bundles)) readList(n); server.ws.send({ type: 'full-reload' }); return; }
        if (Object.values(fileListCache).some(l => l.includes(f))) server.ws.send({ type: 'full-reload' });
      };
      server.watcher.on('change', reload);
      server.watcher.on('add', reload);
    },

    // ---------- build ----------
    buildStart() {
      if (!isBuild) return;
      for (const n of Object.keys(bundles)) {
        const code = concat(n, false);
        const hash = crypto.createHash('sha256').update(code).digest('hex').slice(0, 8);
        const fileName = `assets/${n}-${hash}.js`;
        this.emitFile({ type: 'asset', fileName, source: code });
        emitted[n] = fileName;
        for (const f of fileListCache[n]) this.addWatchFile(f);
      }
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        if (!isBuild) return html;
        for (const n of Object.keys(bundles)) {
          if (!tagRe(n).test(html)) throw new Error(`[forja-classic] index.html não tem <script src="/@forja/${n}.js"></script>`);
          tagType[n] = (html.match(tagRe(n)) || [])[1] || '';
          html = html.replace(tagRe(n), `<!--forja-classic:${n}-->`);
        }
        return html;
      },
    },
    // depois do processamento do Vite, devolve as tags apontando para os arquivos com hash
    generateBundle(_, bundle) {
      const h = bundle['index.html'];
      if (!h) return;
      let html = String(h.source);
      for (const [n, file] of Object.entries(emitted)) {
        const src = (base === './' ? './' : base) + file;
        html = html.replace(`<!--forja-classic:${n}-->`, `<script${tagType[n] || ''} src="${src}"></script>`);
      }
      h.source = html;
    },
  };
}
