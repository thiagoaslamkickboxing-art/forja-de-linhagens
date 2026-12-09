// Bot headless de batalha — Forja de Linhagens (Fase A da Escalada).
// Carrega o index.html real num Chromium headless, desliga desenho/UI e roda step(dt) em laço,
// com um jogador automático simples. Uso: node bot.js <config.json>  → imprime JSON de resultados.
const { chromium } = require('playwright');
const fs = require('fs');
const URL = process.env.GAME_URL || 'http://127.0.0.1:8765/index.html';

// Código injetado na página: define window.__runGame(cfg)
const PAGE_SIM = () => {
  const noop = () => {};
  window.__setup = () => {
    // desliga desenho, UI, som e efeitos visuais
    for (const f of ['draw', 'tick', 'ui', 'toast', 'hToast', 'sfx', 'buildBg', 'resize', 'placeTip', 'renderHome', 'persist', 'save', 'saveP', 'fxSpawn'])
      try { if (typeof window[f] === 'function' || eval('typeof ' + f) === 'function') eval(f + '=noop'); } catch (e) {}
    try { eval('puff=function(){}'); } catch (e) {}
    try { eval('track=function(){}'); } catch (e) {}
  };
  window.__runGame = (cfg) => {
    if (window.__detSeed) window.__detSeed(cfg.seed == null ? 1 : cfg.seed); // DET=1: Math.random/relógios reprodutíveis
    if (cfg.pre) eval(cfg.pre); // ajuste de tabela só neste job (ex.: "RAR_LV_OFF.L=0"), para comparar variantes no mesmo build
    // ---- perfil do jogador ----
    P.heroes = {}; for (const id of cfg.owned) P.heroes[id] = { lv: cfg.lv, cards: 0 };
    if (cfg.heroes) for (const id in cfg.heroes) P.heroes[id] = { lv: cfg.heroes[id], cards: 0 }; // níveis reais de um save
    let dk=cfg.deck; if(dk==='auto'){ P.decks=[{name:"A",cards:[]},{name:"B",cards:[]},{name:"C",cards:[]}];P.activeDeck=0;P.deck=[]; try{buildAutoDeck('strong')}catch(e){} syncActiveDeck(); dk=P.decks[0].cards.length?P.decks[0].cards:P.deck; }
    P.deck = dk.slice(); P.decks=[{name:"A",cards:dk.slice()},{name:"B",cards:[]},{name:"C",cards:[]}]; P.activeDeck=0; P.xp = need(cfg.plvl);
if (cfg.arch) P.arch = { sel: cfg.arch, own: { [cfg.arch]: { lv: cfg.archLv || 1, xp: 0 } } }; // Arquiteto do job (padrão: Fogo nível 1)
    // Coleção (Maestria, 07/12/2026): col = fração das versões C/R/E/L/S de cada fundido já descobertas (0..1); godsFound = os 8 Deuses descobertos.
    // Sem col, o Grimório fica vazio (bônus de coleção = 1). As versões vão da Comum para cima.
    P.foundR = {}; P.found = {}; const colF = Math.max(0, Math.min(1, +cfg.col || 0));
    if (colF > 0) for (const id of FUSED) { const k = Math.round(colF * 5); if (!k) continue; P.foundR[id] = {}; for (const r of RAR_ORD.slice(0, k)) P.foundR[id][r] = 1; P.found[id] = 1; }
    if (cfg.godsFound) for (const g of GODS) P.found[g] = 1;
    eval('areGodsUnlocked=function(){return ' + (!!cfg.gods) + '}');
    let res = null;
    eval('finish=function(w){G.over=true;window.__res={won:w,wave:G.wave,lives:G.lives,max:G.maxLives,flyLost:G.flyWallLost||0}}');
    if (cfg.escPts == null) eval('finishChallenge=finish');
    window.__res = null;
    if (cfg.escPts != null) { escState(); P.esc.pts = cfg.escPts; P.esc.season = escSeason(); startPhase({ mode: 'esc' }); } else if (cfg.endless) startPhase({ endless: true }); else startPhase({ r: cfg.r, s: cfg.s || 5, hard: false });
    if (cfg.seed != null) { G.seed = cfg.seed; if (typeof rndSeed === 'function') rndSeed(G.seed); } // ondas e sorteio da partida usam a mesma semente
    if (cfg.post) eval(cfg.post); // ajuste depois de montar a fase (ex.: tabuleiro fixo do benchmark de nível 4)
    if (cfg.esc) { // fase da Escalada montada por cima de uma fase de campanha
      const e = cfg.esc, rm = REALM_MULT[cfg.r];
      G.ph.waves = e.waves; G.ph.type = 'boss'; G.ph.bossHpMult = 1.65; G.ph.bossDpsMult = 1.45;
      G.ph.hpFactor = e.mult / rm.hp; G.ph.factor = e.mult * Math.pow(rm.d, -1 / 0.85); // vida efetiva = mult; dano efetivo = mult^0.85 (mesma relação da campanha)
      G.ph.affix = null; G.ph.chal = null;
      for (const ai of e.aff || []) { const a = AFF[ai % AFF.length]; G.aff.push(a.n); if (a.hp) G.affHp *= a.hp; if (a.d) G.affD *= a.d; if (a.s) G.affS *= a.s; if (a.fly) G.affFly += a.fly; if (a.shield) G.affSh += a.shield; }
      G.ph.waves = e.waves;
    }
    G.next = genWave(G.wave);
    // ---- jogador automático ----
    const DT = 0.05, MAXT = 3600; let t = 0, think = 0;
    const real = () => G.units.filter(u => !u.minion);
    // policy "good" (jogador competente): funde sempre que houver par, do nível mais alto para o mais baixo,
    // preferindo pares de mesma raridade alta; não funde Deus (nível 5) se os Deuses estiverem bloqueados.
    const orderFuse = (a, b) => {
      if (typeof fusionFamily !== 'function' || C[a.cls].tier >= 4) return [a, b];
      const rest = real().filter(u => u !== a && u !== b);
      const diN = rest.filter(u => FAMILY[u.cls] === 'di').length, frN = rest.filter(u => FAMILY[u.cls] === 'fr').length;
      const want = diN < LANES ? 'di' : (frN < LANES ? 'fr' : null);
      return (want && fusionFamily(a, b) !== want && fusionFamily(b, a) === want) ? [b, a] : [a, b];
    };
    const tryFuseGood = () => {
      // só funde com a grade cheia ou acima de `keep` heróis, e nunca abaixo de 1 herói por coluna
      for (let guard = 0; guard < 30; guard++) {
        if (!(freeCells().length === 0 || real().length > (cfg.keep || 8)) || real().length <= LANES + 1) return;
        const us = real().filter(u => C[u.cls].tier < 5);
        let best = null, bs = -1;
        for (let i = 0; i < us.length; i++) for (let j = i + 1; j < us.length; j++) {
          const a = us[i], b = us[j]; if (C[a.cls].tier !== C[b.cls].tier) continue;
          const f = fusionOf(a, b); if (f.err) continue;
          const s = C[a.cls].tier * 100 + (RAR_V[a.rar] || 0) + (RAR_V[b.rar] || 0);
          if (s > bs) { bs = s; best = [a, b]; }
        }
        if (!best) return;
        const [fa, fb] = orderFuse(best[0], best[1]);
        fuse(fa, fb);
      }
    };
    const tryFuse = () => {
      if (cfg.policy === 'good') return tryFuseGood();
      let did = true, guard = 0;
      while (did && guard++ < 20 && (freeCells().length === 0 || real().length > (cfg.keep||12))) {
        did = false;
        const us = real().filter(u => C[u.cls].tier < 5).sort((a, b) => C[a.cls].tier - C[b.cls].tier);
        outer: for (let i = 0; i < us.length; i++) for (let j = i + 1; j < us.length; j++) {
          const a = us[i], b = us[j]; if (C[a.cls].tier !== C[b.cls].tier) continue;
          const f = fusionOf(a, b); if (f.err) continue;
          const [fa, fb] = orderFuse(a, b);
          fuse(fa, fb); did = true; break outer;
        }
      }
    };
    const arrange = () => { // preparação: frente (r=0) cheia nas 5 colunas; vanguardas e mais vida na frente
      const us = real().slice().sort((a, b) => ((C[b.cls].role === 'V') - (C[a.cls].role === 'V')) || (b.mhp - a.mhp));
      const mins = G.units.filter(u => u.minion);
      const cells = []; for (let r = 0; r < FROWS; r++) for (let c = 0; c < LANES; c++) if (!(G.blocked && G.blocked.has(c))) cells.push([c, r]);
      // lacaios ficam onde estão se não atrapalharem; heróis ocupam as casas na ordem
      for (const m of mins) { vanishMinion(m); } G.units = G.units.filter(u => !u.minion);
      us.forEach((u, i) => { if (cells[i]) place(u, cells[i][0], cells[i][1]); });
      recalc();
    };
    while (!G.over && t < MAXT) {
      think -= DT;
      if (think <= 0) {
        think = 0.25;
        tryFuse();
        while (G.gold >= cost() && freeCells().length) { summon(); tryFuse(); }
        if (!G.inWave) arrange();
        if (G.inWave && G.enemies.length) {
          if (typeof archCast === 'function' ? (!G.noArch && G.mana >= 100) : (!G.noMeteor && G.mana >= 100)) { // Arquiteto: os de alvo no inimigo com mais vizinhos
            const A = typeof ARCH !== 'undefined' && G.arch ? ARCH[G.arch.k] : null;
            if (A && !A.aim) { if (G.arch.k !== 'L' || real().some(u => u.down || u.hp < u.mhp * 0.5)) archCast(0, 0); }
            else {
              let best = null, bn = -1;
              for (const e of G.enemies) { const n = G.enemies.filter(o => Math.hypot(o.x - e.x, o.y - e.y) <= 1.4).length + (e.boss ? 2 : 0); if (n > bn) { bn = n; best = e; } }
              if (best) cast(best.x, best.y);
            }
          }
          if (typeof order === 'function') { // build antigo (antes dos Arquitetos): mantém as ordens para o antes/depois
            if (G.cdG <= 0) order('g'); if (G.cdR <= 0) order('r');
            if (G.cdH <= 0 && real().some(u => u.down || u.hp < u.mhp * 0.5)) order('h');
          }
        }
      }
      step(DT); t += DT; if(cfg.trace && Math.abs(t%10)<DT/2){ (window.__tr=window.__tr||[]).push([Math.round(t),G.wave,G.inWave?1:0,Math.floor(G.gold),real().length,G.enemies.length,Math.round(G.lives),G.enemies.filter(e=>e.boss).map(e=>Math.round(e.hp)).join('/')].join(',')) }
    }
    if(cfg.trace){window.__trOut=window.__tr;window.__tr=[]}
    const r = window.__res || { won: false, wave: G.wave, lives: G.lives, max: G.maxLives, flyLost: G.flyWallLost || 0, timeout: true };
    const totLost = Math.max(0, (r.max || 0) - (r.lives || 0));
    r.flyLost = +(r.flyLost || 0).toFixed(3);
    r.flyShare = totLost > 0 ? +(r.flyLost / totLost).toFixed(4) : 0;
    r.deck=P.deck.join(' '); if(cfg.trace) r.trace=window.__trOut; r.tier = Math.max(0, ...real().map(u => C[u.cls].tier)); r.god = real().some(u => C[u.cls].tier === 5);
    r.fp = [Math.round(G.gold), G.summons, Math.round(G.lives * 100), G.units.map(u => u.cls + ':' + u.rar + ':' + u.col + ':' + u.r + ':' + Math.round(u.hp)).join(',')].join('|'); // impressão digital do fim da partida
    r.reactN = G.reactN ? { ...G.reactN } : {};
    r.maxStunRun = +(G.maxStunRun || 0).toFixed(3);

    return r;
  };
};

(async () => {
  const cfg = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  // PW_CHANNEL=msedge|chrome usa o navegador instalado (sem baixar o Chromium do Playwright)
  const browser = await chromium.launch(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {});
  const page = await browser.newPage();
  await page.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  // DET=1: troca Math.random por mulberry32 e congela Date.now/performance.now (avançam 1 ms por chamada),
  // ressemeados no início de cada __runGame. Sem DET o comportamento é o de sempre.
  if (process.env.DET === '1') await page.addInitScript(() => {
    let s = 1, clk = 1.7e12, pc = 1000;
    const rnd = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    Math.random = rnd;
    Date.now = () => (clk += 1);
    performance.now = () => (pc += 1);
    window.__detSeed = (seed) => { s = seed | 0; clk = 1.7e12; pc = 1000; };
  });
  await page.route(/gstatic|googleapis|firebase/, r => r.abort());
  const errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.goto(URL); await page.waitForTimeout(500);
  await page.evaluate(`(${PAGE_SIM.toString()})(); __setup();`);
  const out = [];
  for (const job of cfg.jobs) {
    const rs = [];
    for (let i = 0; i < job.n; i++) {
      try { rs.push(await page.evaluate(c => __runGame(c), { ...job, seed: (job.seed0 || 1000) + i })); }
      catch (e) { rs.push({ err: String(e).slice(0, 200) }); }
    }
    const ok = rs.filter(r => !r.err), w = ok.filter(r => r.won).length;
    const totLost = ok.reduce((a, r) => a + Math.max(0, (r.max || 0) - (r.lives || 0)), 0);
    const totFly = ok.reduce((a, r) => a + (r.flyLost || 0), 0);
    out.push({ id: job.id, n: ok.length, err: rs.length - ok.length, win: ok.length ? w / ok.length : null,
      avgWave: ok.reduce((a, r) => a + r.wave, 0) / (ok.length || 1), wallLeft: ok.filter(r => r.won).reduce((a, r) => a + r.lives / r.max, 0) / (w || 1),
      flyLost: totFly / (ok.length || 1), flyShare: totLost > 0 ? totFly / totLost : 0,
      god: ok.filter(r => r.god).length, traces: job.trace? ok.map(r=>({won:r.won,wave:r.wave,tr:r.trace})):undefined, deck: (ok[0]||{}).deck, maxTier: ok.reduce((a,r)=>a+r.tier,0)/(ok.length||1), firstErr: (rs.find(r => r.err) || {}).err, runs: process.env.RAW === '1' ? rs : undefined });
  }
  console.log(JSON.stringify({ out, pageErrors: errs.slice(0, 5) }));
  await browser.close();
})();
