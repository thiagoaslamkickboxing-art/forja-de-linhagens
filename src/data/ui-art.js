/* ================= arte de interface (UIART) =================
 * Mapa central de ícones, molduras 9-slice, brilhos aditivos e artes do Passe.
 * Chaves conforme docs/PLANO_VISUAL_PASSE.md §8.
 * ready:1 = PNG já existe em public/img/ui/ (pré-carregado).
 * ready:0 = arte ainda não gerada (usa emoji de reserva sem gerar 404).
 * slice   = border-image-slice medido nos 512 px reais (frm_painel, btn_ouro, frm_card_L como padrão).
 */
const UIART = {
  // 8.1 Barra de baixo
  nav_loja:     { src: "img/ui/ico_loja.png",     emo: "🛒", ready: 1 },
  nav_herois:   { src: "img/ui/ico_herois.png",   emo: "⚔️", ready: 1 },
  nav_jogar:    { src: "img/ui/ico_jogar.png",    emo: "🔥", ready: 1 },
  nav_passe:    { src: "img/ui/ico_passe.png",    emo: "⚒️", ready: 1 },
  nav_desafios: { src: "img/ui/ico_desafios.png", emo: "🏆", ready: 1 },
  nav_missoes:  { src: "img/ui/ico_missoes.png",  emo: "📜", ready: 1 },
  frm_nav:      { src: "img/ui/frm_nav.png",      emo: "",   ready: 1, slice: "56 56 56 56 fill" },
  frm_nav_on:   { src: "img/ui/frm_nav_on.png",   emo: "",   ready: 1, slice: "60 60 60 60 fill" },
  ico_badge:    { src: "img/ui/ico_badge.png",    emo: "🔴", ready: 1 },

  // 8.2 Topo e moedas
  ico_menu:     { src: "img/ui/ico_menu.png",     emo: "☰",  ready: 1 },
  ico_cfg:      { src: "img/ui/ico_cfg.png",      emo: "⚙",  ready: 1 },
  ico_nuvem:    { src: "img/ui/ico_nuvem.png",    emo: "☁",  ready: 1 },
  ico_som:      { src: "img/ui/ico_som.png",      emo: "🔊", ready: 0 },
  ico_mudo:     { src: "img/ui/ico_mudo.png",     emo: "🔇", ready: 0 },
  ico_codigos:  { src: "img/ui/ico_codigos.png",  emo: "🔑", ready: 1 },
  ico_moeda:    { src: "img/ui/ico_moeda.png",    emo: "🪙", ready: 1 },
  ico_gema:     { src: "img/ui/ico_gema.png",     emo: "💎", ready: 1 },
  ico_xp:       { src: "img/ui/ico_xp.png",       emo: "⭐", ready: 1 },
  frm_nivel:    { src: "img/ui/frm_nivel.png",    emo: "",   ready: 1 },
  frm_nivel_t1: { src: "img/ui/frm_nivel_t1.png", emo: "",   ready: 1 },

  // 8.3 Escolas (brasões)
  ico_sch_F: { src: "img/ui/ico_sch_F.png", emo: "🔥", ready: 1 },
  ico_sch_G: { src: "img/ui/ico_sch_G.png", emo: "❄️", ready: 1 },
  ico_sch_L: { src: "img/ui/ico_sch_L.png", emo: "☀️", ready: 1 },
  ico_sch_N: { src: "img/ui/ico_sch_N.png", emo: "🌿", ready: 1 },
  ico_sch_R: { src: "img/ui/ico_sch_R.png", emo: "⚡", ready: 1 },
  ico_sch_S: { src: "img/ui/ico_sch_S.png", emo: "🌙", ready: 1 },
  ico_sch_T: { src: "img/ui/ico_sch_T.png", emo: "🪨", ready: 1 },
  ico_sch_W: { src: "img/ui/ico_sch_W.png", emo: "🌪️", ready: 1 },

  // 8.4 Raridades (gema + moldura de mini-carta; padrão de slice medido em frm_card_L)
  ico_rar_C:  { src: "img/ui/ico_rar_C.png",  emo: "⚪", ready: 0 },
  ico_rar_R:  { src: "img/ui/ico_rar_R.png",  emo: "🔵", ready: 0 },
  ico_rar_E:  { src: "img/ui/ico_rar_E.png",  emo: "🟣", ready: 0 },
  ico_rar_L:  { src: "img/ui/ico_rar_L.png",  emo: "🟡", ready: 0 },
  ico_rar_S:  { src: "img/ui/ico_rar_S.png",  emo: "✨", ready: 0 },
  ico_rar_D:  { src: "img/ui/ico_rar_D.png",  emo: "👑", ready: 0 },
  frm_card_C: { src: "img/ui/frm_card_C.png", emo: "",   ready: 0, slice: "44 40 44 40" },
  frm_card_R: { src: "img/ui/frm_card_R.png", emo: "",   ready: 0, slice: "44 40 44 40" },
  frm_card_E: { src: "img/ui/frm_card_E.png", emo: "",   ready: 0, slice: "44 40 44 40" },
  frm_card_L: { src: "img/ui/frm_card_L.png", emo: "",   ready: 1, slice: "44 40 44 40" },
  frm_card_S: { src: "img/ui/frm_card_S.png", emo: "",   ready: 0, slice: "44 40 44 40" },
  frm_card_D: { src: "img/ui/frm_card_D.png", emo: "",   ready: 0, slice: "44 40 44 40" },

  // 8.5 Painéis, modais e botões (slices medidos em frm_painel e btn_ouro como padrão)
  frm_painel:  { src: "img/ui/frm_painel.png",  emo: "", ready: 1, slice: "58 58 58 58" },
  frm_modal:   { src: "img/ui/frm_modal.png",   emo: "", ready: 1, slice: "68 68 68 68" },
  frm_titulo:  { src: "img/ui/frm_titulo.png",  emo: "", ready: 1, slice: "56 84 58 84" },
  btn_ouro:    { src: "img/ui/btn_ouro.png",    emo: "", ready: 1, slice: "38 40 38 40" },
  btn_pedra:   { src: "img/ui/btn_pedra.png",   emo: "", ready: 0, slice: "38 40 38 40" },
  btn_rubi:    { src: "img/ui/btn_rubi.png",    emo: "", ready: 0, slice: "38 40 38 40" },
  frm_barra:   { src: "img/ui/frm_barra.png",   emo: "", ready: 0, slice: "16 24 16 24" },
  fx_ui_metal:  { src: "img/ui/fx_ui_metal.png",  emo: "", ready: 0, additive: 1 },
  fx_ui_brilho: { src: "img/ui/fx_ui_brilho.png", emo: "", ready: 0, additive: 1 },

  // 8.6 Desafios e missões
  ico_des_diario:    { src: "img/ui/ico_des_diario.png",    emo: "☀️", ready: 0 },
  ico_des_semanal:   { src: "img/ui/ico_des_semanal.png",   emo: "🌟", ready: 0 },
  ico_des_quebra:    { src: "img/ui/ico_des_quebra.png",    emo: "♞",  ready: 0 },
  ico_des_chefe:     { src: "img/ui/ico_des_chefe.png",     emo: "💀", ready: 0 },
  ico_des_aleatorio: { src: "img/ui/ico_des_aleatorio.png", emo: "🎲", ready: 0 },
  ico_des_sobrev:    { src: "img/ui/ico_des_sobrev.png",    emo: "⏳", ready: 0 },
  ico_escalada:      { src: "img/ui/ico_escalada.png",      emo: "🚩", ready: 0 },
  ico_liga_1:        { src: "img/ui/ico_liga_1.png",        emo: "🪵", ready: 0 },
  ico_liga_2:        { src: "img/ui/ico_liga_2.png",        emo: "🥉", ready: 0 },
  ico_liga_3:        { src: "img/ui/ico_liga_3.png",        emo: "🥈", ready: 0 },
  ico_liga_4:        { src: "img/ui/ico_liga_4.png",        emo: "🥇", ready: 0 },
  ico_liga_5:        { src: "img/ui/ico_liga_5.png",        emo: "💠", ready: 0 },
  ico_liga_6:        { src: "img/ui/ico_liga_6.png",        emo: "🔥", ready: 0 },
  ico_ach_bronze:    { src: "img/ui/ico_ach_bronze.png",    emo: "🥉", ready: 0 },
  ico_ach_prata:     { src: "img/ui/ico_ach_prata.png",     emo: "🥈", ready: 0 },
  ico_ach_ouro:      { src: "img/ui/ico_ach_ouro.png",      emo: "🥇", ready: 0 },
  ico_calendario:    { src: "img/ui/ico_calendario.png",    emo: "📅", ready: 0 },
  ico_mis_vitoria:   { src: "img/ui/ico_mis_vitoria.png",   emo: "🏆", ready: 0 },
  ico_mis_fusao:     { src: "img/ui/ico_mis_fusao.png",     emo: "⚗️", ready: 0 },
  ico_mis_bau:       { src: "img/ui/ico_mis_bau.png",       emo: "🧰", ready: 0 },
  ico_mis_heroi:     { src: "img/ui/ico_mis_heroi.png",     emo: "🛡️", ready: 0 },

  // 8.7 Configurações
  ico_musica:    { src: "img/ui/ico_musica.png",    emo: "🎵", ready: 0 },
  ico_sons:      { src: "img/ui/ico_sons.png",      emo: "🥁", ready: 0 },
  ico_efeitos:   { src: "img/ui/ico_efeitos.png",   emo: "✨", ready: 0 },
  ico_movimento: { src: "img/ui/ico_movimento.png", emo: "📱", ready: 0 },
  ico_video:     { src: "img/ui/ico_video.png",     emo: "🎬", ready: 0 },

  // 8.8 Passe da Forja
  pas_banner_t1:     { src: "img/ui/pas_banner_t1.png",     emo: "",   ready: 0 },
  pas_selo:          { src: "img/ui/pas_selo.png",          emo: "👑", ready: 0 },
  pas_no:            { src: "img/ui/pas_no.png",            emo: "⚪", ready: 0 },
  pas_no_on:         { src: "img/ui/pas_no_on.png",         emo: "🟡", ready: 0 },
  pas_corrente:      { src: "img/ui/pas_corrente.png",      emo: "",   ready: 0 },
  pas_cadeado:       { src: "img/ui/pas_cadeado.png",       emo: "🔒", ready: 0 },
  pas_check:         { src: "img/ui/pas_check.png",         emo: "✓",  ready: 0 },
  pas_premio_gratis: { src: "img/ui/pas_premio_gratis.png", emo: "",   ready: 0, slice: "44 44 44 44" },
  pas_premio_forja:  { src: "img/ui/pas_premio_forja.png",  emo: "",   ready: 0, slice: "44 44 44 44" },
  pas_verso_t1:      { src: "img/ui/pas_verso_t1.png",      emo: "",   ready: 0 },
  fx_ui_holo:        { src: "img/ui/fx_ui_holo.png",        emo: "",   ready: 0, additive: 1 }
};

const UIIMG = {};
const UIIMG_MISS = {};
let _uiArtWarnTimer = 0;
let _uiArtWarned = false;

function _uiArtMarkMissing(key) {
  if (!key || UIIMG_MISS[key]) return;
  UIIMG_MISS[key] = 1;
  if (_uiArtWarned || _uiArtWarnTimer) return;
  _uiArtWarnTimer = setTimeout(() => {
    _uiArtWarnTimer = 0;
    if (_uiArtWarned) return;
    _uiArtWarned = true;
    const list = Object.keys(UIIMG_MISS);
    if (list.length) console.warn("[UIART] Imagens ausentes (usando emoji):", list.join(", "));
  }, 400);
}

// Pré-carregamento (mesmo padrão de ART em src/render/art.js) apenas para chaves prontas
for (const k in UIART) {
  const it = UIART[k];
  if (!it || !it.ready || !it.src) continue;
  const im = new Image();
  im.onload = () => { UIIMG[k] = im; };
  im.onerror = () => { _uiArtMarkMissing(k); };
  im.src = it.src;
}

// Callback global de fallback para <img onerror="uiIcoErr(this)">
function uiIcoErr(imgEl) {
  if (!imgEl) return;
  const k = imgEl.getAttribute("data-k") || "";
  _uiArtMarkMissing(k);
  const it = UIART[k];
  const sp = document.createElement("span");
  sp.className = (imgEl.className || "ui-ico") + " ui-ico-fb";
  sp.setAttribute("data-k", k);
  sp.setAttribute("aria-hidden", "true");
  sp.textContent = (it && it.emo) || "";
  if (imgEl.parentNode) imgEl.parentNode.replaceChild(sp, imgEl);
}

// Devolve HTML do ícone (<img> com fallback para emoji no onerror, ou emoji direto se não estiver pronto)
function uiIco(key, cls) {
  const it = UIART[key];
  const c = cls ? ("ui-ico " + cls) : "ui-ico";
  if (!it) return '<span class="' + c + ' ui-ico-fb" data-k="' + key + '" aria-hidden="true"></span>';
  if (!it.ready || !it.src || UIIMG_MISS[key]) {
    return '<span class="' + c + ' ui-ico-fb" data-k="' + key + '" aria-hidden="true">' + (it.emo || "") + "</span>";
  }
  return '<img class="' + c + '" data-k="' + key + '" src="' + it.src + '" alt="" decoding="async" onerror="uiIcoErr(this)">';
}

// Retorna o border-image-slice padrão de uma moldura 9-slice
function uiArtSlice(key) {
  const it = UIART[key];
  return (it && it.slice) || "";
}
