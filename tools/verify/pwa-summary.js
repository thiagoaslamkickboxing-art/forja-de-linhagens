// Resume saídas do pwa.js. Uso: node tools/verify/pwa-summary.js a.json [b.json ...]
const fs = require('fs');
for (const f of process.argv.slice(2)) {
  const o = JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, ''));
  console.log(`== ${o.tag}: SW antes=${o.swBefore} · controla a página=${o.controlled} · jogo carregado=${o.hasGame}`);
  console.log('   scripts:', o.gameScript.join(' '));
  for (const [k, v] of Object.entries(o.caches)) console.log(`   cache ${k}: ${v.length} itens`, v.filter(x => /assets\/|index\.html|\.js$|\/$/.test(x)).join(' '));
  console.log('   instalabilidade:', JSON.stringify(o.installErrors), '· erros do manifest:', JSON.stringify(o.manifestErrors), '·', o.icons.join(' '));
  console.log('   offline:', JSON.stringify(o.offline), o.offlineReloadErr || '', '· erros de página:', JSON.stringify(o.pageErrors));
}
