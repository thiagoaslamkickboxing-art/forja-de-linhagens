/* ================= Passe da Forja (lógica e temporada — Etapa 5) ================= */
function passState() {
  if (!P.cos || typeof P.cos !== "object") P.cos = { back: "padrao", lvlFrame: "padrao", own: [] };
  if (!Array.isArray(P.cos.own)) P.cos.own = [];
  const curS = typeof escSeasonNum === "function" ? escSeasonNum() : 1;
  if (!P.pass || typeof P.pass !== "object") {
    P.pass = { s: curS, xp: 0, day: today(), dayXp: 0, fc: [], pc: [], prem: 0, extra: 0 };
  }
  const p = P.pass;
  p.s = Math.max(1, Math.floor(Number(p.s) || curS));
  p.xp = Math.max(0, Math.floor(Number(p.xp) || 0));
  p.day = Math.max(0, Math.floor(Number(p.day) || today()));
  p.dayXp = Math.max(0, Math.floor(Number(p.dayXp) || 0));
  if (!Array.isArray(p.fc)) p.fc = [];
  if (!Array.isArray(p.pc)) p.pc = [];
  p.prem = p.prem ? 1 : 0;
  p.extra = Math.max(0, Math.min(PASS_EXTRA_MAX, Math.floor(Number(p.extra) || 0)));
  return p;
}

function passTierOf(xp) {
  return Math.min(PASS_TIERS, Math.floor(Math.max(0, xp || 0) / PASS_XP_TIER));
}

function passExtraReached(xp) {
  const over = Math.max(0, (xp || 0) - PASS_TIERS * PASS_XP_TIER);
  return Math.min(PASS_EXTRA_MAX, Math.floor(over / PASS_EXTRA_XP));
}

function _passPickHero(rar, sch) {
  const pool = unlockedBases().filter(id => (!rar || C[id].rar === rar) && (!sch || C[id].s === sch));
  const fallback = pool.length ? pool : unlockedBases();
  if (!fallback.length) return null;
  return fallback[Math.floor(Math.random() * fallback.length)];
}

function _passGrantReward(rew, epicChoiceId) {
  const parts = [];
  if (!rew) return parts;
  if (rew.coins) { P.coins += rew.coins; parts.push("+" + rew.coins + " moedas"); }
  if (rew.gems) { P.gems += rew.gems; parts.push("+" + rew.gems + " gemas"); }
  if (rew.chest) {
    const res = grantChest(rew.chest);
    parts.push(chestToast(rew.chest, res));
  }
  if (rew.weekCards) {
    const ws = typeof weekSchool === "function" ? weekSchool() : null;
    const id = _passPickHero(null, ws);
    if (id) { grantHeroCards(id, rew.weekCards); parts.push("+" + rew.weekCards + "× " + C[id].n); }
  }
  if (rew.cards) {
    const id = _passPickHero(rew.cards.rar, null);
    if (id) { grantHeroCards(id, rew.cards.qty); parts.push("+" + rew.cards.qty + "× " + C[id].n); }
  }
  if (rew.epicPick) {
    const id = (epicChoiceId && C[epicChoiceId] && C[epicChoiceId].rar === "E") ? epicChoiceId : _passPickHero("E", null);
    if (id) { grantHeroCards(id, 2); parts.push("+2× " + C[id].n); }
  }
  if (rew.cos) {
    const [kind, val] = rew.cos.split(":");
    if (!P.cos.own.includes(rew.cos)) P.cos.own.push(rew.cos);
    if (kind === "back") P.cos.back = val;
    if (kind === "lvlFrame") P.cos.lvlFrame = val;
    parts.push(rew.lbl || "Cosmético");
  }
  return parts;
}

// Virada de temporada: entrega tudo que já foi alcançado e não resgatado, uma única vez, e reseta.
function passSeasonTick() {
  const p = passState();
  const curS = typeof escSeasonNum === "function" ? escSeasonNum() : 1;
  if (curS <= p.s) return null;
  const oldS = p.s;
  const lv = passTierOf(p.xp);
  let count = 0;
  for (let i = 1; i <= lv; i++) {
    if (!p.fc.includes(i)) { p.fc.push(i); _passGrantReward(PASS_FREE[i - 1]); count++; }
    if (p.prem && !p.pc.includes(i)) { p.pc.push(i); _passGrantReward(PASS_PREM[i - 1]); count++; }
  }
  const ex = passExtraReached(p.xp);
  while (p.extra < ex) { p.extra++; grantChest("p"); count++; }
  p.s = curS;
  p.xp = 0;
  p.day = today();
  p.dayXp = 0;
  p.fc = [];
  p.pc = [];
  p.prem = 0;
  p.extra = 0;
  persist(true);
  return { s: oldS, count };
}

function passAddXp(n, fonte) {
  const amt = Math.max(0, Math.floor(Number(n) || 0));
  if (!amt) return 0;
  passSeasonTick();
  const p = passState();
  let add = amt;
  if (fonte === "match") {
    const d = today();
    if (p.day !== d) { p.day = d; p.dayXp = 0; }
    const left = Math.max(0, PASS_DAY_CAP - p.dayXp);
    add = Math.min(amt, left);
    p.dayXp += add;
  }
  if (add > 0) {
    p.xp += add;
    persist();
  }
  return add;
}

// Texto curto para a tela de fim de partida: o XP do jogador e o do Passe são separados
function passXpNote(add) {
  if (typeof PASS_XP === "undefined") return "";
  if (add > 0) return " +" + add + " XP do Passe.";
  return " Passe: teto diário de XP de partidas atingido.";
}

function passClaim(trilha, lv, epicChoiceId) {
  passSeasonTick();
  const p = passState();
  if (trilha === "extra") {
    const ex = passExtraReached(p.xp);
    if (p.extra >= ex) return { ok: false, msg: "Nenhum Baú extra disponível." };
    p.extra++;
    const res = grantChest("p");
    persist();
    return { ok: true, msg: "Bônus pós-30: " + chestToast("p", res) };
  }
  const tier = passTierOf(p.xp);
  if (lv < 1 || lv > PASS_TIERS || lv > tier) return { ok: false, msg: "Nível ainda bloqueado." };
  if (trilha === "f") {
    if (p.fc.includes(lv)) return { ok: false, msg: "Já resgatado." };
    p.fc.push(lv);
    const parts = _passGrantReward(PASS_FREE[lv - 1]);
    persist();
    return { ok: true, msg: "Nível " + lv + " (Grátis): " + parts.join(" · ") };
  }
  if (trilha === "p") {
    if (!p.prem) return { ok: false, msg: "Ative a Trilha da Forja para resgatar." };
    if (p.pc.includes(lv)) return { ok: false, msg: "Já resgatado." };
    p.pc.push(lv);
    const parts = _passGrantReward(PASS_PREM[lv - 1], epicChoiceId);
    persist();
    return { ok: true, msg: "Nível " + lv + " (Forja): " + parts.join(" · ") };
  }
  return { ok: false, msg: "Trilha inválida." };
}

function passClaimAll() {
  passSeasonTick();
  const p = passState();
  const tier = passTierOf(p.xp);
  let count = 0;
  for (let i = 1; i <= tier; i++) {
    if (!p.fc.includes(i)) { p.fc.push(i); _passGrantReward(PASS_FREE[i - 1]); count++; }
    if (p.prem && !p.pc.includes(i)) { p.pc.push(i); _passGrantReward(PASS_PREM[i - 1]); count++; }
  }
  const ex = passExtraReached(p.xp);
  while (p.extra < ex) { p.extra++; grantChest("p"); count++; }
  if (count > 0) persist();
  return count;
}

function passBuy() {
  passSeasonTick();
  const p = passState();
  if (p.prem) return { ok: false, msg: "Trilha da Forja já está ativa." };
  if (P.gems < PASS_PRICE) return { ok: false, msg: "Faltam " + (PASS_PRICE - P.gems) + " gemas." };
  P.gems -= PASS_PRICE;
  p.prem = 1;
  persist(true);
  return { ok: true, msg: "Passe da Forja ativado! Resgate as recompensas douradas." };
}

function passReadyCount() {
  const p = passState();
  const tier = passTierOf(p.xp);
  let n = 0;
  for (let i = 1; i <= tier; i++) {
    if (!p.fc.includes(i)) n++;
    if (p.prem && !p.pc.includes(i)) n++;
  }
  n += Math.max(0, passExtraReached(p.xp) - p.extra);
  return n;
}
