/* ================= arte de interface (UIART) =================
 * Mapa central de ícones, molduras 9-slice, brilhos aditivos e artes do Passe.
 * Chaves conforme docs/PLANO_VISUAL_PASSE.md §8.
 * A presença dos arquivos em public/img/ui/ é detectada automaticamente pelo build
 * via img/ui/manifest.js (window.UIART_FILES, gerado em build/gen-assets.mjs).
 * slice = border-image-slice medido nos PNGs finais (frm_painel, btn_ouro, frm_card_L como padrão).
 */
const UIART = {
  // 8.1 Barra de baixo (frm_nav/frm_nav_on em 256 px)
  nav_loja:     { src: "img/ui/ico_loja.png",     emo: "🛒" },
  nav_herois:   { src: "img/ui/ico_herois.png",   emo: "⚔️" },
  nav_jogar:    { src: "img/ui/ico_jogar.png",    emo: "🔥" },
  nav_passe:    { src: "img/ui/ico_passe.png",    emo: "⚒️" },
  nav_desafios: { src: "img/ui/ico_desafios.png", emo: "🏆" },
  nav_missoes:  { src: "img/ui/ico_missoes.png",  emo: "📜" },
  frm_nav:      { src: "img/ui/frm_nav.png",      emo: "",   slice: "28 28 28 28 fill" },
  frm_nav_on:   { src: "img/ui/frm_nav_on.png",   emo: "",   slice: "30 30 30 30 fill" },
  ico_badge:    { src: "img/ui/ico_badge.png",    emo: "🔴" },

  // 8.2 Topo e moedas (frm_nivel/frm_nivel_t1 em 256 px)
  ico_menu:     { src: "img/ui/ico_menu.png",     emo: "☰" },
  ico_cfg:      { src: "img/ui/ico_cfg.png",      emo: "⚙" },
  ico_nuvem:    { src: "img/ui/ico_nuvem.png",    emo: "☁" },
  ico_som:      { src: "img/ui/ico_som.png",      emo: "🔊" },
  ico_mudo:     { src: "img/ui/ico_mudo.png",     emo: "🔇" },
  ico_codigos:  { src: "img/ui/ico_codigos.png",  emo: "🔑" },
  ico_moeda:    { src: "img/ui/ico_moeda.png",    emo: "🪙" },
  ico_gema:     { src: "img/ui/ico_gema.png",     emo: "💎" },
  ico_xp:       { src: "img/ui/ico_xp.png",       emo: "⭐" },
  frm_nivel:    { src: "img/ui/frm_nivel.png",    emo: "" },
  frm_nivel_t1: { src: "img/ui/frm_nivel_t1.png", emo: "" },

  // 8.3 Escolas (brasões)
  ico_sch_F: { src: "img/ui/ico_sch_F.png", emo: "🔥" },
  ico_sch_G: { src: "img/ui/ico_sch_G.png", emo: "❄️" },
  ico_sch_L: { src: "img/ui/ico_sch_L.png", emo: "☀️" },
  ico_sch_N: { src: "img/ui/ico_sch_N.png", emo: "🌿" },
  ico_sch_R: { src: "img/ui/ico_sch_R.png", emo: "⚡" },
  ico_sch_S: { src: "img/ui/ico_sch_S.png", emo: "🌙" },
  ico_sch_T: { src: "img/ui/ico_sch_T.png", emo: "🪨" },
  ico_sch_W: { src: "img/ui/ico_sch_W.png", emo: "🌪️" },

  // 8.4 Raridades (gema + moldura de mini-carta; padrão de slice medido em frm_card_L a 512 px)
  ico_rar_C:  { src: "img/ui/ico_rar_C.png",  emo: "⚪" },
  ico_rar_R:  { src: "img/ui/ico_rar_R.png",  emo: "🔵" },
  ico_rar_E:  { src: "img/ui/ico_rar_E.png",  emo: "🟣" },
  ico_rar_L:  { src: "img/ui/ico_rar_L.png",  emo: "🟡" },
  ico_rar_S:  { src: "img/ui/ico_rar_S.png",  emo: "✨" },
  ico_rar_D:  { src: "img/ui/ico_rar_D.png",  emo: "👑" },
  frm_card_C: { src: "img/ui/frm_card_C.png", emo: "", slice: "44 40 44 40" },
  frm_card_R: { src: "img/ui/frm_card_R.png", emo: "", slice: "44 40 44 40" },
  frm_card_E: { src: "img/ui/frm_card_E.png", emo: "", slice: "44 40 44 40" },
  frm_card_L: { src: "img/ui/frm_card_L.png", emo: "", slice: "44 40 44 40" },
  frm_card_S: { src: "img/ui/frm_card_S.png", emo: "", slice: "44 40 44 40" },
  frm_card_D: { src: "img/ui/frm_card_D.png", emo: "", slice: "44 40 44 40" },

  // 8.5 Painéis, modais e botões (slices medidos em frm_painel e btn_ouro a 512 px como padrão)
  frm_painel:   { src: "img/ui/frm_painel.png",   emo: "", slice: "58 58 58 58" },
  frm_modal:    { src: "img/ui/frm_modal.png",    emo: "", slice: "68 68 68 68" },
  frm_titulo:   { src: "img/ui/frm_titulo.png",   emo: "", slice: "56 84 58 84" },
  btn_ouro:     { src: "img/ui/btn_ouro.png",     emo: "", slice: "38 40 38 40" },
  btn_pedra:    { src: "img/ui/btn_pedra.png",    emo: "", slice: "38 40 38 40" },
  btn_rubi:     { src: "img/ui/btn_rubi.png",     emo: "", slice: "38 40 38 40" },
  frm_barra:    { src: "img/ui/frm_barra.png",    emo: "", slice: "16 24 16 24" },
  fx_ui_metal:  { src: "img/ui/fx_ui_metal.png",  emo: "", additive: 1 },
  fx_ui_brilho: { src: "img/ui/fx_ui_brilho.png", emo: "", additive: 1 },

  // 8.6 Desafios e missões
  ico_des_diario:    { src: "img/ui/ico_des_diario.png",    emo: "☀️" },
  ico_des_semanal:   { src: "img/ui/ico_des_semanal.png",   emo: "🌟" },
  ico_des_quebra:    { src: "img/ui/ico_des_quebra.png",    emo: "♞" },
  ico_des_chefe:     { src: "img/ui/ico_des_chefe.png",     emo: "💀" },
  ico_des_aleatorio: { src: "img/ui/ico_des_aleatorio.png", emo: "🎲" },
  ico_des_sobrev:    { src: "img/ui/ico_des_sobrev.png",    emo: "⏳" },
  ico_escalada:      { src: "img/ui/ico_escalada.png",      emo: "🚩" },
  ico_liga_1:        { src: "img/ui/ico_liga_1.png",        emo: "🪵" },
  ico_liga_2:        { src: "img/ui/ico_liga_2.png",        emo: "🥉" },
  ico_liga_3:        { src: "img/ui/ico_liga_3.png",        emo: "🥈" },
  ico_liga_4:        { src: "img/ui/ico_liga_4.png",        emo: "🥇" },
  ico_liga_5:        { src: "img/ui/ico_liga_5.png",        emo: "💠" },
  ico_liga_6:        { src: "img/ui/ico_liga_6.png",        emo: "🔥" },
  ico_ach_bronze:    { src: "img/ui/ico_ach_bronze.png",    emo: "🥉" },
  ico_ach_prata:     { src: "img/ui/ico_ach_prata.png",     emo: "🥈" },
  ico_ach_ouro:      { src: "img/ui/ico_ach_ouro.png",      emo: "🥇" },
  ico_calendario:    { src: "img/ui/ico_calendario.png",    emo: "📅" },
  ico_mis_vitoria:   { src: "img/ui/ico_mis_vitoria.png",   emo: "🏆" },
  ico_mis_fusao:     { src: "img/ui/ico_mis_fusao.png",     emo: "⚗️" },
  ico_mis_bau:       { src: "img/ui/ico_mis_bau.png",       emo: "🧰" },
  ico_mis_heroi:     { src: "img/ui/ico_mis_heroi.png",     emo: "🛡️" },

  // 8.7 Configurações
  ico_musica:    { src: "img/ui/ico_musica.png",    emo: "🎵" },
  ico_sons:      { src: "img/ui/ico_sons.png",      emo: "🥁" },
  ico_efeitos:   { src: "img/ui/ico_efeitos.png",   emo: "✨" },
  ico_movimento: { src: "img/ui/ico_movimento.png", emo: "📱" },
  ico_video:     { src: "img/ui/ico_video.png",     emo: "🎬" },

  // 8.8 Passe da Forja
  pas_banner_t1:     { src: "img/ui/pas_banner_t1.png",     emo: "" },
  pas_selo:          { src: "img/ui/pas_selo.png",          emo: "👑" },
  pas_no:            { src: "img/ui/pas_no.png",            emo: "⚪" },
  pas_no_on:         { src: "img/ui/pas_no_on.png",         emo: "🟡" },
  pas_corrente:      { src: "img/ui/pas_corrente.png",      emo: "" },
  pas_cadeado:       { src: "img/ui/pas_cadeado.png",       emo: "🔒" },
  pas_check:         { src: "img/ui/pas_check.png",         emo: "✓" },
  pas_premio_gratis: { src: "img/ui/pas_premio_gratis.png", emo: "", slice: "44 44 44 44" },
  pas_premio_forja:  { src: "img/ui/pas_premio_forja.png",  emo: "", slice: "44 44 44 44" },
  pas_verso_t1:      { src: "img/ui/pas_verso_t1.png",      emo: "" },
  fx_ui_holo:        { src: "img/ui/fx_ui_holo.png",        emo: "", additive: 1 },

  // Etapa 7B: Ilhas dos reinos + Fenda (600 px de altura)
  ilha_forest: { src: "img/ui/ilha_forest.png", emo: "" },
  ilha_swamp:  { src: "img/ui/ilha_swamp.png",  emo: "" },
  ilha_sand:   { src: "img/ui/ilha_sand.png",   emo: "" },
  ilha_snow:   { src: "img/ui/ilha_snow.png",   emo: "" },
  ilha_lava:   { src: "img/ui/ilha_lava.png",   emo: "" },
  ilha_abyss:  { src: "img/ui/ilha_abyss.png",  emo: "" },
  ilha_fenda:  { src: "img/ui/ilha_fenda.png",  emo: "" },

  // Grimório-livro, pacotinho de cartas e baús (08/12/2026). Fonte bruta em arte_ui_bruta/grimorio_baus/.
  grim_livro:        { src: "img/ui/grim_livro.png",        emo: "📖" },
  grim_livro_brilho: { src: "img/ui/grim_livro_brilho.png", emo: "" },
  grim_aberto:       { src: "img/ui/grim_aberto.jpg",       emo: "" },
  grim_fita:         { src: "img/ui/grim_fita.png",         emo: "" },
  grim_silhueta:     { src: "img/ui/grim_silhueta.png",     emo: "" },
  grim_selo_nova:    { src: "img/ui/grim_selo_nova.png",    emo: "" },
  pack_fechado:      { src: "img/ui/pack_fechado.png",      emo: "" },
  pack_aberto:       { src: "img/ui/pack_aberto.png",       emo: "" },
  pack_topo:         { src: "img/ui/pack_topo.png",         emo: "" },
  carta_verso:       { src: "img/ui/carta_verso.png",       emo: "" },
  bau_m_fechado: { src: "img/ui/bau_m_fechado.png", emo: "" }, bau_m_aberto: { src: "img/ui/bau_m_aberto.png", emo: "" },
  bau_p_fechado: { src: "img/ui/bau_p_fechado.png", emo: "" }, bau_p_aberto: { src: "img/ui/bau_p_aberto.png", emo: "" },
  bau_o_fechado: { src: "img/ui/bau_o_fechado.png", emo: "" }, bau_o_aberto: { src: "img/ui/bau_o_aberto.png", emo: "" },
  bau_l_fechado: { src: "img/ui/bau_l_fechado.png", emo: "" }, bau_l_aberto: { src: "img/ui/bau_l_aberto.png", emo: "" },
  bau_e_fechado: { src: "img/ui/bau_e_fechado.png", emo: "" }, bau_e_aberto: { src: "img/ui/bau_e_aberto.png", emo: "" },
  // brilhos da revelação (JPG sobre preto, desenhados com mix-blend-mode: screen)
  fx_rev_feixe:    { src: "img/ui/fx_rev_feixe.jpg",    emo: "", additive: 1 },
  fx_rev_raios:    { src: "img/ui/fx_rev_raios.jpg",    emo: "", additive: 1 },
  fx_rev_aro:      { src: "img/ui/fx_rev_aro.jpg",      emo: "", additive: 1 },
  fx_rev_fagulhas: { src: "img/ui/fx_rev_fagulhas.jpg", emo: "", additive: 1 },
  fx_rev_lendario: { src: "img/ui/fx_rev_lendario.jpg", emo: "", additive: 1 },
  fx_rev_supremo:  { src: "img/ui/fx_rev_supremo.jpg",  emo: "", additive: 1 },
  fx_rev_rasgo:    { src: "img/ui/fx_rev_rasgo.jpg",    emo: "", additive: 1 },
  fx_rev_escola:   { src: "img/ui/fx_rev_escola.jpg",   emo: "", additive: 1 }
};

const ISLE = {
  forest: "ilha_forest",
  swamp: "ilha_swamp",
  sand: "ilha_sand",
  snow: "ilha_snow",
  lava: "ilha_lava",
  abyss: "ilha_abyss",
  endless: "ilha_fenda"
};

const UIIMG = {};
const UIIMG_MISS = {};
let _uiArtWarnTimer = 0;
let _uiArtWarned = false;

function uiArtHas(key) {
  const it = UIART[key];
  if (!it || !it.src) return false;
  const f = it.src.replace(/^img\/ui\//, "");
  return !!(typeof UIART_FILES !== "undefined" && UIART_FILES && UIART_FILES[f]);
}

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

// Pré-carregamento (mesmo padrão de ART em src/render/art.js) para todas as artes presentes em UIART_FILES
for (const k in UIART) {
  if (!uiArtHas(k)) continue;
  const im = new Image();
  im.onload = () => { UIIMG[k] = im; };
  im.onerror = () => { _uiArtMarkMissing(k); };
  im.src = UIART[k].src;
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

// Devolve HTML do ícone (<img> com fallback para emoji no onerror, ou emoji direto se ausente no manifesto)
function uiIco(key, cls) {
  const it = UIART[key];
  const c = cls ? ("ui-ico " + cls) : "ui-ico";
  if (!it) return '<span class="' + c + ' ui-ico-fb" data-k="' + key + '" aria-hidden="true"></span>';
  if (!uiArtHas(key) || UIIMG_MISS[key]) {
    return '<span class="' + c + ' ui-ico-fb" data-k="' + key + '" aria-hidden="true">' + (it.emo || "") + "</span>";
  }
  return '<img class="' + c + '" data-k="' + key + '" src="' + it.src + '" alt="" decoding="async" onerror="uiIcoErr(this)">';
}

// Devolve nó DOM do ícone (<img> com fallback para emoji no onerror, ou <span> emoji direto)
function uiIcoEl(key, cls) {
  const it = UIART[key];
  const c = cls ? ("ui-ico " + cls) : "ui-ico";
  if (!it || !uiArtHas(key) || UIIMG_MISS[key]) {
    const sp = document.createElement("span");
    sp.className = c + " ui-ico-fb";
    sp.setAttribute("data-k", key || "");
    sp.setAttribute("aria-hidden", "true");
    sp.textContent = (it && it.emo) || "";
    return sp;
  }
  const im = document.createElement("img");
  im.className = c;
  im.setAttribute("data-k", key);
  im.src = it.src;
  im.alt = "";
  im.decoding = "async";
  im.onerror = () => uiIcoErr(im);
  return im;
}

// Popula elementos estáticos com [data-ui-ico="<chave>"] no DOM (topo, barra inferior, #cfg)
function uiHydrateIcons(root) {
  const base = root || document;
  base.querySelectorAll("[data-ui-ico]").forEach(host => {
    const k = host.getAttribute("data-ui-ico");
    if (!k) return;
    const cls = host.getAttribute("data-ui-cls") || "";
    host.textContent = "";
    host.appendChild(uiIcoEl(k, cls));
  });
}

// Retorna o border-image-slice padrão de uma moldura 9-slice
function uiArtSlice(key) {
  const it = UIART[key];
  return (it && it.slice) || "";
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => uiHydrateIcons());
} else {
  uiHydrateIcons();
}
