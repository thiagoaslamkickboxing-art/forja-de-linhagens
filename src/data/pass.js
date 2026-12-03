/* ================= Passe da Forja (dados e recompensas — Etapa 5) =================
 * Temporada de 4 semanas (mesmo relógio da Escalada), 30 níveis, trilha Grátis e trilha Forja (500 gemas).
 * Devolve 300 gemas (60%) + baús + cartas + cosméticos exclusivos (verso e moldura de nível).
 */
const PASS_TIERS = 30;
const PASS_XP_TIER = 250;
const PASS_PRICE = 500;
const PASS_DAY_CAP = 600;
const PASS_EXTRA_XP = 500;
const PASS_EXTRA_MAX = 10;
const PASS_XP = { win: 40, loss: 15, escWin: 50, daily: 30, dailyBonus: 50, weekly: 120 };

// Trilha Grátis (30 níveis): moedas 200..600, Prata (5/15/25), Ouro (30), 10 gemas (10/20), cartas Escola da Semana (8/18/28)
const PASS_FREE = Array.from({ length: PASS_TIERS }, (_, idx) => {
  const lv = idx + 1;
  const coins = Math.round((200 + (lv - 1) * (400 / 29)) / 10) * 10;
  if (lv === 30) return { lv, coins: 600, chest: "o", lbl: "Baú de Ouro + 600" };
  if (lv === 5 || lv === 15 || lv === 25) return { lv, coins, chest: "p", lbl: "Baú de Prata" };
  if (lv === 10 || lv === 20) return { lv, coins, gems: 10, lbl: "10 gemas + " + coins };
  if (lv === 8 || lv === 18 || lv === 28) return { lv, coins, weekCards: 4, lbl: "4× Escola da Semana" };
  return { lv, coins, lbl: coins + " moedas" };
});

// Trilha Forja (paga, 500 gemas): 300 gemas (12×25), Ouro (10/20), Lendário + Moldura T1 (30), Épico à escolha (15), Verso T1 (1), cartas nos demais
const PASS_GEM_LVLS = new Set([3, 5, 8, 11, 13, 16, 18, 21, 23, 25, 27, 29]);
const PASS_PREM = Array.from({ length: PASS_TIERS }, (_, idx) => {
  const lv = idx + 1;
  if (lv === 1) return { lv, cos: "back:t1", lbl: "Verso da Forja T1" };
  if (lv === 10 || lv === 20) return { lv, chest: "o", lbl: "Baú de Ouro" };
  if (lv === 15) return { lv, epicPick: 1, lbl: "Épico à escolha" };
  if (lv === 30) return { lv, chest: "l", cos: "lvlFrame:t1", lbl: "Lendário + Moldura T1" };
  if (PASS_GEM_LVLS.has(lv)) return { lv, gems: 25, lbl: "25 gemas" };
  if (lv % 4 === 0) return { lv, cards: { rar: "E", qty: 2 }, lbl: "2× Carta Épica" };
  return { lv, cards: { rar: "R", qty: 4 }, lbl: "4× Carta Rara" };
});
