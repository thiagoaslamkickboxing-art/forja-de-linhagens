/* ================= Maestria: poder vem da coleção (docs/PLANO_MAESTRIA.md, 07/12/2026) =================
   O nível do jogador não dá mais dano nem vida (dmgBonus = 0); dá recompensa (PLV_REWARD) e libera fusões (FUSE_LV).
   Bônus de vida e dano dos heróis, calculados do save e congelados no início da partida (G.colMul; PvP = sem bônus):
   - Maestria do herói fundido: +MAST.ver por versão descoberta (C/R/E/L/S em P.foundR); com as 5, +MAST.full ("Domínio").
   - Afinidade de escola: % das versões da escola descobertas (fundidos × 5) → faixa AFFIN [mínimo, bônus].
   - Deus: descobrir o Deus da escola dá GODB.sch aos heróis dela; os 8 Deuses dão GODB.all a todos. */
const MAST={ver:0.03,full:0.10};
const AFFIN=[[0.25,0.04],[0.5,0.08],[0.75,0.12],[1,0.18]];
const GODB={sch:0.06,all:0.05};
// Recompensa ao subir de nível do jogador (sem retroativo: P.plvRew guarda o último nível já pago)
const PLV_REWARD={gems:10,silverEvery:5,goldEvery:10};
