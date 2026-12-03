/* ================= Passe da Forja (interface — Etapa 5) ================= */
function _passRewIcon(rew) {
  if (!rew) return uiIcoEl("ico_moeda", "pasRewIco");
  if (rew.cos === "back:t1") return uiIcoEl("pas_verso_t1", "pasRewIco pasCosIco");
  if (rew.cos === "lvlFrame:t1") return uiIcoEl("frm_nivel_t1", "pasRewIco pasCosIco");
  if (rew.chest) return drawChest(rew.chest, 34);
  if (rew.gems) return uiIcoEl("ico_gema", "pasRewIco");
  if (rew.epicPick || (rew.cards && rew.cards.rar === "E")) return uiIcoEl("ico_rar_E", "pasRewIco");
  if (rew.cards && rew.cards.rar === "R") return uiIcoEl("ico_rar_R", "pasRewIco");
  if (rew.weekCards) {
    const ws = typeof weekSchool === "function" ? weekSchool() : "F";
    return uiIcoEl("ico_sch_" + (ws || "F"), "pasRewIco");
  }
  return uiIcoEl("ico_moeda", "pasRewIco");
}

function _passClaimBurst(el, isPrem) {
  try {
    if (!el || !el.getBoundingClientRect) return;
    const r = el.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    const col = isPrem ? "#ffb83d" : "#ffd66b";
    if (window.MENUFX && window.MENUFX.on) window.MENUFX.claim(x, y, col);
    else if (typeof burst === "function") burst(x, y, { n: 20, col: [col, "#fff2b0"], star: true });
  } catch (e) {}
}

function _passPickEpicPrompt(onPick) {
  const epics = unlockedBases().filter(id => C[id].rar === "E");
  if (!epics.length) { onPick(null); return; }
  const names = epics.map((id, i) => (i + 1) + ". " + C[id].n).join("\n");
  const ans = prompt("Escolha seu herói Épico (digite o número):\n" + names, "1");
  if (ans === null) return;
  const idx = Math.max(0, Math.min(epics.length - 1, (parseInt(ans, 10) || 1) - 1));
  onPick(epics[idx]);
}

function renderPass() {
  const tickRes = passSeasonTick();
  if (tickRes && tickRes.count > 0) {
    hToast("Temporada " + tickRes.s + " encerrada: " + tickRes.count + " recompensas entregues!");
  }
  const p = passState();
  const readyN = passReadyCount();
  const tpN = $("tpN");
  if (tpN) tpN.textContent = readyN || "";

  const host = $("tabP");
  if (!host) return;
  host.textContent = "";

  const tier = passTierOf(p.xp);
  const inTierXp = tier >= PASS_TIERS ? PASS_XP_TIER : (p.xp % PASS_XP_TIER);
  const pct = Math.min(100, Math.round((inTierXp / PASS_XP_TIER) * 100));
  const leftMs = typeof escSeasonLeftMs === "function" ? escSeasonLeftMs() : 0;
  const dd = Math.floor(leftMs / 864e5), hh = Math.floor((leftMs % 864e5) / 36e5);

  // 1. Cabeçalho com arte da temporada, barra de XP e botão Ativar Forja
  const head = document.createElement("div");
  head.className = "pasHead painel" + (p.prem ? " isPrem" : "");
  const hTop = document.createElement("div");
  hTop.className = "pasHeadTop";
  const hTit = document.createElement("div");
  hTit.className = "pasHeadTit";
  const h2 = document.createElement("h2");
  h2.append(uiIcoEl("nav_passe", "pasTitIco"), " Passe da Forja");
  const sub = document.createElement("div");
  sub.className = "pasSub";
  sub.textContent = "Temporada " + p.s + " · termina em " + dd + "d " + hh + "h";
  hTit.append(h2, sub);

  const lvBadge = document.createElement("div");
  lvBadge.className = "pasLvBadge";
  lvBadge.innerHTML = "<small>Nível</small><b class='num'>" + tier + "/" + PASS_TIERS + "</b>";
  hTop.append(hTit, lvBadge);

  const xpWrap = document.createElement("div");
  xpWrap.className = "pasXpWrap";
  const pb = document.createElement("div");
  pb.className = "pb pasXpBar";
  const fill = document.createElement("i");
  fill.style.width = pct + "%";
  pb.appendChild(fill);
  const xpTxt = document.createElement("div");
  xpTxt.className = "pasXpTxt";
  const dayCapLeft = p.day === today() ? Math.max(0, PASS_DAY_CAP - p.dayXp) : PASS_DAY_CAP;
  xpTxt.textContent = (tier >= PASS_TIERS
    ? "Nível máximo! Extras pós-30: " + passExtraReached(p.xp) + "/" + PASS_EXTRA_MAX + " Baús de Prata"
    : inTierXp + "/" + PASS_XP_TIER + " XP para o nível " + (tier + 1)) + " · Partidas hoje: " + (PASS_DAY_CAP - dayCapLeft) + "/" + PASS_DAY_CAP + " XP";
  xpWrap.append(pb, xpTxt);

  const acts = document.createElement("div");
  acts.className = "pasActs";
  if (!p.prem) {
    const buy = document.createElement("button");
    buy.type = "button";
    buy.className = "btn go pasBuyBtn";
    buy.append(uiIcoEl("pas_selo", "pasSeloIco"), " Ativar Forja · " + PASS_PRICE + " ", uiIcoEl("ico_gema", "pasGemIco"));
    buy.onclick = () => {
      if (P.gems < PASS_PRICE) { sfx("no"); hToast("Faltam " + (PASS_PRICE - P.gems) + " gemas para ativar o Passe da Forja."); return; }
      if (!confirm("Ativar a Trilha da Forja da Temporada " + p.s + " por " + PASS_PRICE + " gemas?\nDevolve 300 gemas ao longo dos 30 níveis + baús, cartas e cosméticos exclusivos.")) return;
      const r = passBuy();
      if (r.ok) { sfx("win"); _passClaimBurst(buy, true); hToast(r.msg); renderHome(); }
      else { sfx("no"); hToast(r.msg); }
    };
    acts.appendChild(buy);
  } else {
    const activeBadge = document.createElement("div");
    activeBadge.className = "pasPremTag";
    activeBadge.append(uiIcoEl("pas_selo", "pasSeloIco"), " Trilha da Forja Ativa");
    acts.appendChild(activeBadge);
  }
  if (readyN > 0) {
    const allB = document.createElement("button");
    allB.type = "button";
    allB.className = "btn go pasAllBtn";
    allB.textContent = "Resgatar tudo (" + readyN + ")";
    allB.onclick = () => {
      const n = passClaimAll();
      if (n > 0) { sfx("win"); _passClaimBurst(allB, true); hToast(n + " recompensa(s) resgatada(s)!"); renderHome(); }
    };
    acts.appendChild(allB);
  }

  head.append(hTop, xpWrap, acts);
  host.appendChild(head);

  // 2. Vitrine dos cosméticos exclusivos da temporada (reage ao giroscópio --gx/--gy)
  const vit = document.createElement("div");
  vit.className = "pasVitrine";
  const v1 = document.createElement("div");
  v1.className = "pasVitItem";
  v1.append(uiIcoEl("pas_verso_t1", "pasVitArt"), Object.assign(document.createElement("div"), { className: "pasVitLbl", innerHTML: "<b>Verso T1</b><small>Nível 1 · Forja</small>" }));
  const v2 = document.createElement("div");
  v2.className = "pasVitItem";
  v2.append(uiIcoEl("frm_nivel_t1", "pasVitArt"), Object.assign(document.createElement("div"), { className: "pasVitLbl", innerHTML: "<b>Moldura T1</b><small>Nível 30 · Forja</small>" }));
  vit.append(v1, v2);
  host.appendChild(vit);

  // 3. Cabeçalho das colunas da trilha
  const cols = document.createElement("div");
  cols.className = "pasCols";
  cols.innerHTML = "<span class='cFree'>Grátis</span><span class='cMid'>Nível</span><span class='cPrem'>Forja</span>";
  host.appendChild(cols);

  // 4. Trilha vertical rolável (30 níveis + corrente central)
  const track = document.createElement("div");
  track.className = "pasTrack";
  for (let lv = 1; lv <= PASS_TIERS; lv++) {
    const reached = lv <= tier;
    const fRew = PASS_FREE[lv - 1], pRew = PASS_PREM[lv - 1];
    const fDone = p.fc.includes(lv), pDone = p.pc.includes(lv);
    const fReady = reached && !fDone;
    const pReady = reached && !!p.prem && !pDone;

    const row = document.createElement("div");
    row.className = "pasRow" + (reached ? " reached" : "");

    const mkCell = (trilha, rew, isPrem, done, ready) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pasCell " + (isPrem ? "prem" : "free") + (done ? " done" : ready ? " ready" : " lock");
      btn.disabled = !ready;
      btn.setAttribute("aria-label", "Nível " + lv + " " + (isPrem ? "Forja" : "Grátis") + ": " + rew.lbl + (done ? " (resgatado)" : ready ? " (disponível)" : " (bloqueado)"));
      const ico = document.createElement("div");
      ico.className = "pasCellIco";
      ico.appendChild(_passRewIcon(rew));
      const lbl = document.createElement("div");
      lbl.className = "pasCellLbl";
      lbl.textContent = rew.lbl;
      const st = document.createElement("span");
      st.className = "pasCellSt";
      if (done) st.appendChild(uiIcoEl("pas_check", "pasStIco"));
      else if (!ready) st.appendChild(uiIcoEl("pas_cadeado", "pasStIco"));
      else st.textContent = "Resgatar";
      btn.append(ico, lbl, st);
      btn.onclick = () => {
        if (!ready) return;
        const doClaim = (epicId) => {
          const r = passClaim(trilha, lv, epicId);
          if (r.ok) { sfx(isPrem ? "gem" : "discover"); _passClaimBurst(btn, isPrem); hToast(r.msg); renderHome(); }
        };
        if (rew.epicPick) _passPickEpicPrompt(doClaim);
        else doClaim(null);
      };
      return btn;
    };

    const nodeWrap = document.createElement("div");
    nodeWrap.className = "pasNodeWrap" + (reached ? " on" : "");
    const node = document.createElement("div");
    node.className = "pasNode" + (reached ? " on" : "");
    node.textContent = String(lv);
    nodeWrap.appendChild(node);

    row.append(
      mkCell("f", fRew, false, fDone, fReady),
      nodeWrap,
      mkCell("p", pRew, true, pDone, pReady)
    );
    track.appendChild(row);
  }

  // Bônus pós-30 (Baú de Prata a cada 500 XP, até 10)
  const exReached = passExtraReached(p.xp);
  const exReady = exReached > p.extra;
  const exRow = document.createElement("div");
  exRow.className = "pasExtra painel";
  const exTx = document.createElement("div");
  exTx.innerHTML = "<b>Bônus Pós-30</b><small>1 Baú de Prata a cada " + PASS_EXTRA_XP + " XP (" + p.extra + "/" + PASS_EXTRA_MAX + " resgatados)</small>";
  const exBtn = document.createElement("button");
  exBtn.type = "button";
  exBtn.className = "btn go";
  exBtn.disabled = !exReady;
  exBtn.textContent = exReady ? ("Resgatar Prata (" + (exReached - p.extra) + ")") : (p.extra >= PASS_EXTRA_MAX ? "Máximo" : "Bloqueado");
  exBtn.onclick = () => {
    const r = passClaim("extra");
    if (r.ok) { sfx("discover"); _passClaimBurst(exBtn, false); hToast(r.msg); renderHome(); }
  };
  exRow.append(exTx, exBtn);
  track.appendChild(exRow);

  host.appendChild(track);
}
