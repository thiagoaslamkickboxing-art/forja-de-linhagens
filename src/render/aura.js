/* ================= aura elemental em 3 camadas (só visual) ================= */
// Liga apenas nos heróis marcados em CLEAN_ART (artes já sem efeitos desenhados no sprite).
// Receitas personalizadas por herói ficam em HERO_FX: { bg, gnd, front } (editável pelo Estúdio).
// Usa Math.random() e performance.now(): nunca toca na lógica da batalha nem em rnd() (PvP repetível).
const CLEAN_ART={
  alquimista:1,
  anao:1,
  arautoJ:1,
  arcanjo:1,
  arqueiraF:1,
  arqueiroT:1,
  artilheira:1,
  bardo:1,
  besteiraT:1,
  brasa:1,
  cacadora:1,
  carpideira:1,
  cleriga:1,
  cogumelos:1,
  contrabandista:1,
  corvos:1,
  crio:1,
  domadora:1,
  dragoaArq:1,
  dragonesa:1,
  druida:1,
  eclipse:1,
  eclipseL:1,
  elfa:1,
  ent:1,
  facaS:1,
  gnoma:1,
  golemante:1,
  grifo:1,
  ladino:1,
  lanceira:1,
  magoSolar:1,
  marteloTrov:1,
  monge:1,
  mosqueteira:1,
  necro:1,
  novica:1,
  paladino:1,
  pestilente:1,
  piro:1,
  plasma:1,
  rainha:1,
  runas:1,
  sentinela:1,
  serafina:1,
  sombra:1,
  tamboreiro:1,
  tempestade:1,
  urso:1,
  xama:1,
  xamaMagma:1,
  yeti:1
};
const HERO_FX={
  abismo:{bg:"v_vortice_abismo",gnd:"v_circulo_necro",front:"v_cortes_sombra",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  abismoD:{bg:"v_vortice_abismo",gnd:"v_maos_esqueleto",front:"v_cortes_sombra",bgS:1.2,bgA:0.9,gndS:1.15,gndA:0.9,frS:1.15,frA:0.75},
  aeronauta:{bg:"v_vapor_caldeira",gnd:"v_anel_vento",front:"v_fitas_vento",spS:0.88,bgA:0.75,gndA:0.85,frA:0.65},
  alado:{bg:"v_feixes_divinos",gnd:"v_selo_sagrado",front:"v_estrelas_luz",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  alquimista:{bg:"v_chama_viva",gnd:"v_anel_fogo_chao",front:"v_brasas_subindo",spS:0.86,bgA:0.75,gndA:0.85,frS:0.8,frA:0.65,frX:0.26,frY:-0.28},
  altacleriga:{bg:"v_halo_runico",gnd:"v_selo_sagrado",front:"v_estrelas_luz",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  anao:{bg:"v_chama_viva",gnd:"v_anel_fogo_chao",front:"v_brasas_subindo",spS:0.88,bgS:0.8,bgA:0.75,bgX:-0.26,bgY:-0.3,gndS:1.15,gndA:0.95,gndY:0.04,frS:0.75,frA:0.65,frX:-0.28,frY:-0.32},
  anciao:{bg:"v_esporos_floresta",gnd:"v_flores_brilho",front:"v_folhas_vento",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  aprendizT:{bg:"v_tempestade_areia",gnd:"v_pedras_flutuando",front:"v_areia_brilho",bgA:0.75,gndA:0.85,frA:0.65},
  aprendizV:{bg:"v_vapor_caldeira",gnd:"v_anel_vento",front:"v_fitas_vento",spS:0.88,bgA:0.75,gndA:0.85,frA:0.65},
  arautoAbismo:{bg:"v_vortice_abismo",gnd:"v_circulo_necro",front:"v_cortes_sombra",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  arautoJ:{bg:"v_feixes_divinos",gnd:"v_selo_sagrado",front:"v_estrelas_luz",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndS:1.2,gndA:0.7,gndX:-0.04,gndY:0.08,frA:0.55},E:{bgS:1.4,bgX:-0.06,bgY:-0.3,gndX:-0.04,gndY:0.12},L:{bgS:1.15,bgA:0.9,bgX:-0.1,bgY:-0.32,gndS:0.95,gndA:0.95,gndX:-0.02,gndY:0.12,frS:1.2,frX:-0.1,frY:-0.04}}},
  arcanjo:{bg:"asas_sombrias",gnd:"v_nevoa_espectral",front:"v_penas_corvo",bgS:1.15,bgX:-0.02,bgY:-0.24,gndS:1.05,gndA:0.85,gndY:0.14,frS:0.95},
  arcanjoR:{bg:"v_asas_luz",gnd:"v_selo_sagrado",front:"v_penas_douradas",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  arcanjoV:{bg:"v_asas_luz",gnd:"v_selo_sagrado",front:"v_penas_douradas",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  areia:{bg:"v_tempestade_areia",gnd:"v_redemoinho_areia",front:"v_areia_brilho",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  arpoadora:{bg:"v_nevasca_espiral",gnd:"v_nevoa_gelida",front:"v_flocos_gelo",spS:1.08,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  arqueiraAlada:{bg:"v_feixes_divinos",gnd:"v_selo_sagrado",front:"v_estrelas_luz",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  arqueiraC:{bg:"v_vapor_caldeira",gnd:"v_anel_vento",front:"v_fitas_vento",bgA:0.75,gndA:0.85,frA:0.65},
  arqueiraEcl:{bg:"v_eclipse_vivo",gnd:"v_circulo_necro",front:"v_runas_flutuando",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  arqueiraF:{bg:"v_asas_fenix",gnd:"v_anel_fogo_chao",front:"v_brasas_subindo",bgS:1.35,bgX:-0.08,bgY:-0.12,gndS:0.75,gndA:0.85,gndY:0.12,frS:0.45,frA:0.65,frY:-0.58},
  arqueiraRoc:{bg:"v_vapor_caldeira",gnd:"v_anel_vento",front:"v_fitas_vento",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  arqueiraV:{bg:"v_vapor_caldeira",gnd:"v_anel_vento",front:"v_fitas_vento",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  arqueiroT:{bg:"v_raio_arcos",gnd:"v_surto_eletrico",front:"v_raios_corpo",bgA:0.75,bgX:-0.1,bgY:-0.02,gndA:0.85,gndY:0.16,frA:0.65,frX:-0.04,byRar:{C:{front:"nenhum",bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{front:"nenhum",bgS:0.9,bgA:0.52,gndA:0.7,gndY:0.06,frA:0.55},E:{frA:0.4},L:{bgS:1.15,bgA:0.55,bgX:-0.04,gndS:0.9,gndA:0.95,frS:1.15,frA:0.25}}},
  arquimago:{bg:"v_nuvem_tempestade",gnd:"v_selo_trovao",front:"v_raios_corpo",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  artilheira:{bg:"v_chama_viva",gnd:"v_anel_fogo_chao",front:"v_brasas_subindo",spS:0.88,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{front:"nenhum",bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:1,frS:0.65,frA:0.55,frX:0.48,frY:-0.34},E:{bgS:1.3,bgA:0.6,gndA:0.9,gndX:-0.04,gndY:0.1,frS:1.45,frA:0.25},L:{bgS:1.3,bgA:0.6,bgY:-0.2,gndS:0.95,gndA:0.75,gndX:-0.06,gndY:0.1,frS:1.3,frA:0.2}}},
  artilheiroV:{bg:"v_anel_fogo",gnd:"v_lava_borbulhando",front:"v_brasas_subindo",spS:1.08,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  arvoreS:{bg:"v_esporos_floresta",gnd:"v_raizes_vivas",front:"v_folhas_vento",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  atirador:{bg:"v_raio_arcos",gnd:"v_surto_eletrico",front:"v_raios_corpo",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  atiradorF:{bg:"v_nuvem_tempestade",gnd:"v_selo_trovao",front:"v_raios_corpo",spS:0.86,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  atiradoraTrov:{bg:"v_raio_arcos",gnd:"v_surto_eletrico",front:"v_raios_corpo",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  avatar:{bg:"v_aura_elemental",gnd:"v_selo_sagrado",front:"v_elemental_4",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  balestreira:{bg:"v_tempestade_areia",gnd:"v_onda_sismica",front:"v_areia_brilho",spS:0.88,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  balistaObs:{bg:"v_anel_fogo",gnd:"v_lava_borbulhando",front:"v_brasas_subindo",spS:0.88,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  banshee:{bg:"v_asas_sombrias",gnd:"v_nevoa_espectral",front:"v_penas_corvo",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  bardo:{bg:"v_nevasca_espiral",gnd:"v_nevoa_gelida",front:"v_flocos_gelo",bgA:0.75,gndA:0.85,frA:0.65},
  behemoth:{bg:"v_tempestade_areia",gnd:"v_pedras_flutuando",front:"v_areia_brilho",spS:1.24,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  besteira:{bg:"v_nevasca_espiral",gnd:"v_geada_chao",front:"v_flocos_gelo",bgA:0.75,gndA:0.85,frA:0.65},
  besteiraT:{bg:"v_nuvem_tempestade",gnd:"v_selo_trovao",front:"v_raios_corpo",spS:0.86,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{front:"nenhum",bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndS:0.9,gndA:0.6,frS:1.3,frA:0.55},E:{gnd:"v_surto_eletrico",bgS:1.1,bgX:-0.28,bgY:-0.4,gndS:0.95,gndY:0.12},L:{gnd:"v_surto_eletrico",bgX:-0.22,bgY:-0.36,gndS:0.9,gndA:0.9,gndY:0.14,frS:0.9,frA:0.8}}},
  boreal:{bg:"v_aurora_boreal",gnd:"v_geada_chao",front:"v_flocos_gelo",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  bosque:{bg:"v_esporos_floresta",gnd:"v_flores_brilho",front:"v_folhas_vento",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  brasa:{bg:"v_chama_viva",gnd:"v_anel_fogo_chao",front:"v_brasas_subindo",bgA:0.75,gndA:0.85,frS:0.9,frA:0.65,frX:0.18,frY:0.06},
  bruxaCrep:{bg:"v_fumaca_sombria",gnd:"v_nevoa_espectral",front:"v_cortes_sombra",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  bruxaInferno:{bg:"v_chama_viva",gnd:"v_anel_fogo_chao",front:"v_brasas_subindo",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  bruxaPermafrost:{bg:"v_nevasca_espiral",gnd:"v_nevoa_gelida",front:"v_flocos_gelo",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  cacadorMamute:{bg:"v_nevasca_espiral",gnd:"v_geada_chao",front:"v_flocos_gelo",spS:1.08,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  cacadorT:{bg:"v_nuvem_tempestade",gnd:"v_selo_trovao",front:"v_raios_corpo",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  cacadora:{bg:"v_feixes_divinos",gnd:"v_selo_sagrado",front:"v_estrelas_luz",bgA:0.75,gndA:0.85,frA:0.65},
  cacadoraF:{bg:"v_esporos_floresta",gnd:"v_flores_brilho",front:"v_folhas_vento",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  caldeireiro:{bg:"v_vapor_caldeira",gnd:"v_nevoa_gelida",front:"v_vapor_leve",spS:0.88,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  campeaoAurora:{bg:"v_aurora_boreal",gnd:"v_geada_chao",front:"v_flocos_gelo",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  campeaoD:{bg:"v_halo_runico",gnd:"v_selo_sagrado",front:"v_estrelas_luz",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  campeaoElem:{bg:"v_aura_elemental",gnd:"v_selo_sagrado",front:"v_elemental_4",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  canhoneira:{bg:"v_anel_fogo",gnd:"v_lava_borbulhando",front:"v_brasas_subindo",spS:0.88,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  capelao:{bg:"v_feixes_divinos",gnd:"v_selo_sagrado",front:"v_estrelas_luz",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  carpideira:{bg:"v_fumaca_sombria",gnd:"v_nevoa_gelida",front:"v_cortes_sombra",bgA:0.75,gndS:1.35,gndA:0.85,gndY:0.12,frA:0.65,byRar:{C:{front:"nenhum",bgS:0.85,bgA:0.41,gndS:1.15,gndA:0.47,frS:0.85,frA:0.45},R:{front:"nenhum",bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},E:{bgS:1.5,gndY:0.14,frS:1.3,frA:0.15},L:{bgS:1.3,bgA:0.9,bgY:-0.06,gndA:0.95,gndY:0.2,frS:1.2,frA:0.15}}},
  carrasco:{bg:"v_fumaca_sombria",gnd:"v_selo_sagrado",front:"v_cortes_sombra",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  cavaleiraBanshee:{bg:"v_asas_sombrias",gnd:"v_nevoa_espectral",front:"v_penas_corvo",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  cavaleiroE:{bg:"v_nevasca_espiral",gnd:"v_nevoa_gelida",front:"v_flocos_gelo",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  cavaleiroFenix:{bg:"v_asas_fenix",gnd:"v_anel_fogo_chao",front:"v_brasas_subindo",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  cavaleiroG:{bg:"v_nevasca_espiral",gnd:"v_anel_vento",front:"v_flocos_gelo",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  cavaleiroLich:{bg:"v_almas_chamas",gnd:"v_maos_esqueleto",front:"v_runas_flutuando",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  cavaleiroPegaso:{bg:"v_asas_luz",gnd:"v_selo_sagrado",front:"v_penas_douradas",spS:1.12,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  cavaleiroPraga:{bg:"v_nevoa_veneno",gnd:"v_poca_veneno",front:"v_mariposas_praga",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  cavaleiroT:{bg:"v_nuvem_tempestade",gnd:"v_selo_trovao",front:"v_raios_corpo",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  cavaleiroWyrm:{bg:"v_nevasca_espiral",gnd:"v_nevoa_gelida",front:"v_flocos_gelo",spS:1.12,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  ceifador:{bg:"v_fumaca_sombria",gnd:"v_nevoa_espectral",front:"v_cortes_sombra",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  cinzas:{bg:"v_chama_viva",gnd:"v_cinzas_brasas",front:"v_brasas_subindo",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  cleriga:{bg:"v_halo_runico",gnd:"v_selo_sagrado",front:"v_estrelas_luz",bgS:0.7,bgA:0.75,bgX:0.3,bgY:-0.22,gndS:1.35,gndA:0.85,gndX:-0.02,gndY:0.04,frS:0.7,frA:0.65,frX:-0.26,frY:-0.14},
  cogumelos:{bg:"v_esporos_floresta",gnd:"v_poca_veneno",front:"v_folhas_vento",spS:0.86,bgA:0.75,gndA:0.85,frS:1.65,frA:0.65},
  colosso:{bg:"v_esporos_floresta",gnd:"v_raizes_vivas",front:"v_brasas_subindo",spS:1.24,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  colossoOuro:{bg:"v_feixes_divinos",gnd:"v_onda_sismica",front:"v_areia_brilho",spS:1.24,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  cometa:{bg:"v_supernova",gnd:"v_nevoa_dourada",front:"v_estrelas_luz",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  contrabandista:{front:"nenhum",spS:0.86,fx:[{k:"v_plasma_vivo",p:"b",a:0.75},{k:"v_surto_eletrico",p:"g",a:0.85},{k:"v_raios_corpo",p:"f",s:0.65,a:0.65,x:0.18,y:-0.22}]},
  corvos:{bg:"v_asas_sombrias",gnd:"v_nevoa_espectral",front:"v_penas_corvo",bgA:0.75,gndA:0.85,frA:0.65},
  crio:{front:"nenhum",fx:[{k:"v_nevasca_espiral",p:"b",a:0.75,x:0.32,y:-0.26},{k:"v_nevoa_gelida",p:"g",s:1.45,a:0.85,x:-0.02,y:0.02},{k:"v_flocos_gelo",p:"f",s:1.35,a:0.8,y:-0.32},{k:"v_cristais_flutuando",p:"f",s:0.55,x:-0.34,y:-0.34,r:-9}]},
  cripta:{bg:"v_almas_chamas",gnd:"v_maos_esqueleto",front:"v_runas_flutuando",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  cripta4:{bg:"v_almas_chamas",gnd:"v_maos_esqueleto",front:"v_runas_flutuando",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  cruzada:{bg:"v_aurora_boreal",gnd:"v_geada_chao",front:"v_flocos_gelo",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  dervixe:{bg:"v_chama_viva",gnd:"v_anel_fogo_chao",front:"v_brasas_subindo",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  djinn:{bg:"v_nuvem_tempestade",gnd:"v_anel_vento",front:"v_fitas_vento",bgA:0.75,gndA:0.85,frA:0.65},
  djinnaBrasa:{bg:"v_chama_viva",gnd:"v_anel_fogo_chao",front:"v_brasas_subindo",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  domadora:{bg:"v_esporos_floresta",gnd:"v_flores_brilho",front:"v_folhas_vento",bgA:0.75,gndA:0.85,frA:0.65},
  dragao:{bg:"v_chama_viva",gnd:"v_anel_fogo_chao",front:"v_brasas_subindo",spS:1.42,bgS:1.15,bgA:0.8,gndA:0.85,frS:1.25,frA:0.7},
  dragoaArq:{front:"nenhum",fx:[{k:"v_chama_viva",p:"b",s:1.25,a:0.7},{k:"v_brasas_subindo",p:"f",s:1.45,a:0.45},{k:"v_anel_fogo_chao",p:"g",a:0.8}]},
  dragonesa:{bg:"v_chama_viva",gnd:"v_anel_fogo_chao",front:"v_brasas_subindo",bgA:0.75,gndA:0.85,gndY:0.08,frA:0.45,frY:0.18},
  druida:{bg:"v_esporos_floresta",gnd:"v_flores_brilho",front:"v_folhas_vento",bgS:0.85,bgA:0.85,bgX:-0.3,bgY:-0.42,gndS:0.65,gndA:0.85,gndX:-0.28,gndY:-0.6,frS:1.6,frA:0.65,frX:0.12,frY:0.16},
  druidaV:{bg:"v_esporos_floresta",gnd:"v_raizes_vivas",front:"v_folhas_vento",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  eclipse:{bg:"v_eclipse_vivo",gnd:"v_onda_sismica",front:"v_runas_flutuando",bgA:0.75,gndS:0.95,gndA:0.85,gndY:0.1,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.81,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndS:1.5,gndA:0.8,frA:0.55},E:{bgS:1.4,bgX:-0.28,bgY:-0.22,gndS:1,gndA:1},L:{bgS:1.15,bgA:0.9,bgX:-0.2,bgY:-0.2,gndS:1,gndA:1,gndX:-0.04,gndY:0.08,frS:1.15,frA:0.8}}},
  eclipseL:{bg:"v_eclipse_vivo",gnd:"v_circulo_necro",front:"v_runas_flutuando",bgA:0.75,bgY:0.04,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,bgX:-0.1,bgY:-0.2,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:1.5,bgX:-0.22,bgY:-0.42,gndS:0.9,gndA:0.6,frA:0.55},E:{gnd:"selo_sagrado",bgS:1.25,bgX:-0.22,bgY:-0.4,gndS:0.75,gndA:1,gndY:-0.04,frS:1.1,frA:0.8},L:{gnd:"v_onda_sismica",front:"v_supremo_prismatico",bgS:1.15,bgA:0.9,bgX:-0.22,bgY:-0.34,gndS:0.85,gndA:1,gndX:-0.02,gndY:0.12,frS:1.1,frA:0.4,frY:0.12}}},
  elfa:{bg:"v_esporos_floresta",gnd:"v_raizes_vivas",front:"v_folhas_vento",bgA:0.75,bgX:0.2,bgY:0.16,gndS:1.2,gndA:0.9,gndY:0.14,frS:1.1,frA:0.65},
  ent:{bg:"v_esporos_floresta",gnd:"v_flores_brilho_3",front:"v_folhas_vento",spS:1.24,bgS:1.25,bgA:0.75,gndS:1.05,gndA:0.85,gndY:0.26,frA:0.65},
  entGuerreiro:{bg:"v_esporos_floresta",gnd:"v_raizes_vivas",front:"v_folhas_vento",spS:1.24,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  escudeiraB:{bg:"v_aurora_boreal",gnd:"v_geada_chao",front:"v_flocos_gelo",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  espadachimF:{bg:"v_fumaca_sombria",gnd:"v_nevoa_espectral",front:"v_cortes_sombra",spS:0.88,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  espectro:{bg:"v_fumaca_sombria",gnd:"v_nevoa_espectral",front:"v_cortes_sombra",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  espinheira:{bg:"v_esporos_floresta",gnd:"v_raizes_vivas",front:"v_folhas_vento",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  esporeira:{bg:"v_esporos_floresta",gnd:"v_flores_brilho",front:"v_folhas_vento",spS:0.88,bgA:0.75,gndA:0.85,frA:0.65},
  exorcista:{bg:"v_halo_runico",gnd:"v_selo_sagrado",front:"v_estrelas_luz",bgA:0.75,gndA:0.85,frA:0.65},
  facaS:{bg:"v_fumaca_sombria",gnd:"v_circulo_necro",front:"v_cortes_sombra",spS:0.88,bgA:0.75,gndA:0.85,frA:0.55,byRar:{C:{front:"nenhum",bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{front:"nenhum",bgS:0.9,bgA:0.52,gndS:1.05,gndA:0.7,gndX:-0.18,gndY:-0.42},E:{gndX:-0.14,gndY:-0.24,frS:0.95,frA:0.35,frX:0.38},L:{bgS:1.15,bgA:0.9,bgY:-0.26,gndS:1.1,gndA:0.95,frS:0.75,frA:0.25,frX:0.34,frY:-0.16}}},
  falcoeira:{bg:"v_vapor_caldeira",gnd:"v_anel_vento",front:"v_fitas_vento",bgA:0.75,gndA:0.85,frA:0.65},
  fantasma:{bg:"v_fumaca_sombria",gnd:"v_nevoa_espectral",front:"v_cortes_sombra",spS:0.88,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  farao:{bg:"v_tempestade_areia",gnd:"v_redemoinho_areia",front:"v_areia_brilho",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  feitVentoNegro:{bg:"v_fumaca_sombria",gnd:"v_anel_vento",front:"v_cortes_sombra",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  feiticeira:{bg:"v_vortice_abismo",gnd:"v_circulo_necro",front:"v_cortes_sombra",bgA:0.75,gndA:0.85,frA:0.65},
  fenix:{bg:"v_asas_fenix",gnd:"v_anel_fogo_chao",front:"v_brasas_subindo",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  fenixI:{bg:"v_asas_fenix",gnd:"v_anel_fogo_chao",front:"v_brasas_subindo",spS:1.24,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  feras:{bg:"v_esporos_floresta",gnd:"v_flores_brilho",front:"v_folhas_vento",spS:1.08,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  forja:{bg:"v_anel_fogo",gnd:"v_lava_borbulhando",front:"v_brasas_subindo",spS:0.88,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  fornalha:{bg:"v_anel_fogo",gnd:"v_lava_borbulhando",front:"v_brasas_subindo",bgA:0.75,gndA:0.85,frA:0.65},
  fundeiro:{bg:"v_tempestade_areia",gnd:"v_pedras_flutuando",front:"v_areia_brilho",spS:0.86,bgA:0.75,gndA:0.85,frA:0.65},
  fundibularia:{bg:"v_tempestade_areia",gnd:"v_pedras_flutuando",front:"v_areia_brilho",spS:0.88,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  furacao:{bg:"v_nuvem_tempestade",gnd:"v_selo_trovao",front:"v_raios_corpo",spS:0.86,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  gaiaD:{bg:"v_esporos_floresta",gnd:"v_raizes_vivas",front:"v_folhas_vento",bgS:1.2,bgA:0.9,gndS:1.15,gndA:0.9,frS:1.15,frA:0.8},
  gelido:{bg:"v_nevasca_espiral",gnd:"v_anel_vento",front:"v_flocos_gelo",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  geomante:{bg:"v_tempestade_areia",gnd:"v_pedras_flutuando",front:"v_areia_brilho",bgA:0.75,gndA:0.85,frA:0.65},
  geomanteAnc:{bg:"v_tempestade_areia",gnd:"v_pedras_flutuando",front:"v_areia_brilho",spS:1.08,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  gigantG:{bg:"v_nevasca_espiral",gnd:"v_nevoa_gelida",front:"v_flocos_gelo",spS:1.24,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  glacial:{bg:"v_nevasca_espiral",gnd:"v_nevoa_gelida",front:"v_flocos_gelo",spS:1.24,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  gnoma:{bg:"v_raio_arcos",gnd:"v_surto_eletrico",front:"v_raios_corpo",spS:0.88,bgA:0.75,gndA:0.85,frA:0.65},
  golemT:{bg:"v_raio_arcos",gnd:"v_surto_eletrico",front:"v_raios_corpo",spS:1.24,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  golemante:{bg:"v_nevasca_espiral",gnd:"v_nevoa_gelida",front:"v_flocos_gelo",bgS:1.45,bgA:0.75,bgY:-0.14,gndS:1.15,gndA:0.85,gndX:0.02,gndY:0.24,frA:0.65},
  grifo:{bg:"v_nuvem_tempestade",gnd:"v_selo_trovao",front:"v_raios_corpo",spS:1.12,bgA:0.75,gndA:0.85,frA:0.65},
  guardaFarao:{bg:"v_tempestade_areia",gnd:"v_redemoinho_areia",front:"v_areia_brilho",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  guardaFenix:{bg:"v_asas_fenix",gnd:"v_anel_fogo_chao",front:"v_brasas_subindo",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  guardaNevasca:{bg:"v_nevasca_espiral",gnd:"v_nevoa_gelida",front:"v_flocos_gelo",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  guardaSilfide:{bg:"v_esporos_floresta",gnd:"v_flores_brilho",front:"v_folhas_vento",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  guardaVento:{bg:"v_esporos_floresta",gnd:"v_raizes_vivas",front:"v_folhas_vento",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  guardiaoArc:{bg:"v_nuvem_tempestade",gnd:"v_selo_trovao",front:"v_raios_corpo",spS:0.88,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  guardiaoM:{bg:"v_tempestade_areia",gnd:"v_onda_sismica",front:"v_areia_brilho",spS:0.88,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  guardiaoP:{bg:"v_tempestade_areia",gnd:"v_pedras_flutuando",front:"v_areia_brilho",spS:1.24,bgA:0.75,gndA:0.85,frA:0.65},
  guardiaoRaiz:{bg:"v_esporos_floresta",gnd:"v_raizes_vivas",front:"v_folhas_vento",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  guerreiroLev:{bg:"v_nevasca_espiral",gnd:"v_geada_chao",front:"v_flocos_gelo",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  guerreiroTufao:{bg:"v_nuvem_tempestade",gnd:"v_selo_trovao",front:"v_raios_corpo",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  hidra:{bg:"v_nuvem_tempestade",gnd:"v_selo_trovao",front:"v_raios_corpo",spS:1.24,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  hidraGuerra:{bg:"v_esporos_floresta",gnd:"v_flores_brilho",front:"v_folhas_vento",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  hierofante:{bg:"v_halo_runico",gnd:"v_selo_sagrado",front:"v_estrelas_luz",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  ifrit:{bg:"v_chama_viva",gnd:"v_anel_fogo_chao",front:"v_brasas_subindo",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  inferno:{bg:"v_chama_viva",gnd:"v_anel_fogo_chao",front:"v_brasas_subindo",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  infernoD:{bg:"v_supernova",gnd:"v_lava_borbulhando",front:"v_supremo_prismatico",bgS:1.2,bgA:0.9,gndS:1.15,gndA:0.9,frS:1.15,frA:0.75},
  inquisidor:{bg:"v_halo_runico",gnd:"v_circulo_necro",front:"v_estrelas_luz",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  invernoD:{bg:"v_nevasca_espiral",gnd:"v_espinhos_gelo",front:"v_flocos_gelo",bgS:1.2,bgA:0.9,gndS:1.15,gndA:0.9,frS:1.15,frA:0.8},
  juiz:{bg:"v_feixes_divinos",gnd:"v_selo_sagrado",front:"v_estrelas_luz",spS:0.88,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  ladino:{bg:"v_fumaca_sombria",gnd:"v_nevoa_espectral",front:"v_cortes_sombra",spS:0.88,bgS:1.05,bgA:0.75,bgX:-0.32,bgY:0.06,gndA:0.85,frS:0.65,frA:0.65,frX:0.18,frY:0.06},
  lamina:{bg:"v_fumaca_sombria",gnd:"v_circulo_necro",front:"v_cortes_sombra",spS:0.88,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  laminaCristal:{bg:"v_cristais_flutuando",gnd:"v_espinhos_gelo",front:"v_flocos_gelo",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  lanceira:{bg:"v_nevasca_espiral",gnd:"v_nevoa_gelida",front:"v_flocos_gelo",bgS:0.6,bgA:0.75,bgX:0.3,bgY:-0.36,gndS:1.3,gndA:0.85,gndX:-0.02,gndY:0.02,frS:1.3,frA:0.8,frX:0.04},
  lanceiraCel:{bg:"v_asas_luz",gnd:"v_selo_sagrado",front:"v_penas_douradas",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  lanceiroR:{bg:"v_raio_arcos",gnd:"v_surto_eletrico",front:"v_raios_corpo",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  lanceiroT:{front:"nenhum",spS:0.86,fx:[{k:"v_nuvem_tempestade",p:"b",a:0.75},{k:"v_selo_trovao",p:"g",a:0.85},{k:"v_raios_corpo",p:"f",a:0.65}],byRar:{C:{fx:[{k:"v_raios_corpo",p:"f",s:0.85,a:0.45},{k:"v_nuvem_tempestade",p:"b",s:0.85,a:0.41},{k:"v_selo_trovao",p:"g",s:0.85,a:0.47}]},R:{fx:[{k:"v_selo_trovao",p:"g",a:0.7},{k:"v_raios_corpo",p:"f",a:0.55},{k:"v_nuvem_tempestade",p:"b",s:0.9,a:0.52}]},L:{fx:[{k:"v_nuvem_tempestade",p:"b",s:1.15,a:0.9},{k:"v_selo_trovao",p:"g",s:1.1,a:0.95},{k:"v_raios_corpo",p:"f",s:1.15,a:0.8}]}}},
  lanterna:{bg:"v_fumaca_sombria",gnd:"v_circulo_necro",front:"v_cortes_sombra",bgA:0.75,gndA:0.85,frA:0.65},
  lenhador:{bg:"v_chama_viva",gnd:"v_cinzas_brasas",front:"v_brasas_subindo",spS:1.08,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  leviata:{bg:"v_nuvem_tempestade",gnd:"v_selo_trovao",front:"v_raios_corpo",spS:1.24,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  lich:{bg:"v_almas_chamas",gnd:"v_maos_esqueleto",front:"v_runas_flutuando",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  magma:{bg:"v_anel_fogo",gnd:"v_lava_borbulhando",front:"v_brasas_subindo",spS:1.08,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  magoSolar:{bg:"v_halo_runico",gnd:"v_selo_sagrado",front:"v_estrelas_luz",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndS:0.9,gndA:0.6,frS:1.6,frA:0.55},E:{bgS:1.3,gndS:1.15,gndY:0.2,frS:1.45},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.35,frA:0.8}}},
  mamute:{bg:"v_nevasca_espiral",gnd:"v_geada_chao",front:"v_flocos_gelo",spS:1.24,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  marteloTrov:{bg:"v_raio_arcos",gnd:"selo_trovao",front:"v_raios_corpo",spS:0.88,bgS:1.1,bgA:0.6,frS:0.85,frA:0.45},
  mercador:{bg:"v_fumaca_sombria",gnd:"v_nevoa_espectral",front:"v_estrelas_luz",bgA:0.75,gndA:0.85,frS:0.55,frA:0.95,frX:-0.28,frY:-0.2},
  miragem:{bg:"v_vapor_caldeira",gnd:"v_anel_vento",front:"v_fitas_vento",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  monge:{bg:"v_raio_arcos",gnd:"v_surto_eletrico",front:"v_raios_corpo",bgA:0.75,gndA:0.85,frA:0.65},
  mongeT:{bg:"v_nuvem_tempestade",gnd:"v_selo_trovao",front:"v_raios_corpo",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  mongeV:{bg:"v_vapor_caldeira",gnd:"v_anel_vento",front:"v_fitas_vento",bgA:0.75,gndA:0.85,frA:0.65},
  montanha:{bg:"v_tempestade_areia",gnd:"v_onda_sismica",front:"v_areia_brilho",bgA:0.75,gndA:0.85,frA:0.65},
  mosqueteira:{front:"nenhum",fx:[{k:"v_nuvem_tempestade",p:"b",a:0.75},{k:"v_selo_trovao",p:"g",a:0.85},{k:"v_raios_corpo",p:"f",a:0.65}]},
  musgo:{bg:"v_tempestade_areia",gnd:"v_pedras_flutuando",front:"v_areia_brilho",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  necro:{front:"nenhum",fx:[{k:"v_almas_chamas",p:"b",a:0.75,x:-0.24,y:-0.44},{k:"v_maos_esqueleto",p:"f",s:0.75,a:0.85,y:0.36},{k:"v_fumaca_sombria",p:"f",s:0.4,x:0.28,y:-0.26},{k:"v_nevoa_espectral",p:"g",a:0.8}]},
  necrolatra:{bg:"v_almas_chamas",gnd:"v_maos_esqueleto",front:"v_runas_flutuando",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  nevasca:{bg:"v_nevasca_espiral",gnd:"v_nevoa_gelida",front:"v_flocos_gelo",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  ninjaR:{bg:"v_fumaca_sombria",gnd:"v_nevoa_espectral",front:"v_cortes_sombra",spS:0.88,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  novica:{bg:"v_feixes_divinos",gnd:"v_selo_sagrado",front:"v_estrelas_luz",bgA:0.75,gndA:0.85,frA:0.65},
  obsidiana:{bg:"v_anel_fogo",gnd:"v_lava_borbulhando",front:"v_brasas_subindo",spS:0.88,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  oraculo:{bg:"v_cristais_flutuando",gnd:"v_espinhos_gelo",front:"v_flocos_gelo",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  oraculoEcl:{bg:"v_eclipse_vivo",gnd:"v_circulo_necro",front:"v_runas_flutuando",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  paiFloresta:{bg:"v_esporos_floresta",gnd:"v_flores_brilho",front:"v_folhas_vento",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  paladino:{bg:"v_halo_runico",gnd:"v_selo_sagrado",front:"v_estrelas_luz",bgS:0.75,bgA:0.75,bgX:-0.2,bgY:0.08,gndA:0.85,frA:0.65},
  passaroT:{bg:"v_raio_arcos",gnd:"v_surto_eletrico",front:"v_raios_corpo",spS:1.24,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  pegaso:{bg:"v_asas_luz",gnd:"v_selo_sagrado",front:"v_penas_douradas",spS:1.12,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  permafrost:{bg:"v_nevasca_espiral",gnd:"v_nevoa_gelida",front:"v_flocos_gelo",spS:1.08,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  pestilente:{bg:"v_nevoa_veneno",gnd:"v_poca_veneno",front:"v_mariposas_praga",spS:0.86,bgA:0.75,gndA:0.85,frS:0.4,frX:0.32,frY:-0.54,byRar:{C:{front:"nenhum",bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},E:{bgS:1.15,gndY:0.04},L:{bgS:0.9,bgA:0.65,bgX:-0.06,bgY:-0.18,gndS:0.95,gndA:1,gndY:0.14,frX:0.26,frY:-0.42}}},
  piro:{front:"nenhum",fx:[{k:"v_chama_viva",p:"f",a:0.75,x:-0.3,y:-0.3},{k:"v_anel_fogo_chao",p:"b",a:0.95,y:0.38},{k:"v_brasas_subindo",p:"f",s:0.75,x:-0.3,y:-0.28},{k:"v_chama_viva",p:"f",s:0.45,x:0.36,y:-0.34},{k:"v_lava_borbulhando",p:"g",a:0.8}]},
  plasma:{front:"nenhum",spS:0.86,fx:[{k:"v_plasma_vivo",p:"b",a:0.75},{k:"v_surto_eletrico",p:"g",a:0.85,y:0.12},{k:"v_raios_corpo",p:"f",a:0.65}],byRar:{C:{fx:[{k:"v_raios_corpo",p:"f",s:0.85,a:0.45},{k:"v_plasma_vivo",p:"b",s:0.85,a:0.41},{k:"v_surto_eletrico",p:"g",s:0.85,a:0.47,y:0.12}]},R:{fx:[{k:"v_surto_eletrico",p:"g",a:0.7,y:0.06},{k:"v_raios_corpo",p:"f",s:0.7,a:0.55,x:0.04,y:-0.38},{k:"v_raios_corpo",p:"f",s:0.7,a:0.55,x:0.04,y:-0.38,r:-80},{k:"v_plasma_vivo",p:"b",s:0.9,a:0.52}]},E:{fx:[{k:"v_plasma_vivo",p:"b",a:0.75},{k:"v_surto_eletrico",p:"g",a:0.85,y:0.12},{k:"v_raios_corpo",p:"f",s:0.5,x:0.02,y:-0.66},{k:"v_raios_corpo",p:"f",s:0.5,x:0.02,y:-0.76,r:-83},{k:"v_anel_fogo",p:"f",s:0.6,y:-0.64}]},L:{frS:0.85,fx:[{k:"v_plasma_vivo",p:"b",s:0.95,a:0.9},{k:"v_surto_eletrico",p:"g",s:0.9,a:0.95,y:0.16},{k:"v_raios_corpo",p:"f",s:0.55,a:0.9,y:-0.7},{k:"v_raios_corpo",p:"f",s:0.65,a:0.95,y:-0.6,r:83},{k:"v_anel_fogo",p:"f",s:0.45,x:0.02,y:-0.62}]}}},
  podre:{bg:"v_nevoa_veneno",gnd:"v_poca_veneno",front:"v_mariposas_praga",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  praga:{bg:"v_nevoa_veneno",gnd:"v_poca_veneno",front:"v_mariposas_praga",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  profetaRel:{bg:"v_feixes_divinos",gnd:"v_selo_sagrado",front:"v_estrelas_luz",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  profetisaV:{bg:"v_feixes_divinos",gnd:"v_anel_vento",front:"v_fitas_vento",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  punhoPlasma:{bg:"v_plasma_vivo",gnd:"v_surto_eletrico",front:"v_raios_corpo",spS:0.86,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  querubins:{bg:"v_asas_luz",gnd:"v_selo_sagrado",front:"v_penas_douradas",bgA:0.75,gndA:0.85,frA:0.65},
  rainha:{bg:"v_nevasca_espiral",gnd:"v_nevoa_gelida",front:"v_flocos_gelo",bgS:0.65,bgA:0.75,bgX:0.3,bgY:-0.26,gndS:0.85,gndA:0.85,gndY:0.14,frS:1.75,frA:0.65,frY:0.12},
  rainhaE:{bg:"v_nevasca_espiral",gnd:"v_nevoa_gelida",front:"v_flocos_gelo",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  raizes:{bg:"v_esporos_floresta",gnd:"v_raizes_vivas",front:"v_folhas_vento",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  relicario:{bg:"v_halo_runico",gnd:"v_selo_sagrado",front:"v_estrelas_luz",spS:0.88,bgA:0.75,gndA:0.85,frA:0.65},
  ressoadora:{bg:"v_tempestade_areia",gnd:"v_onda_sismica",front:"v_areia_brilho",spS:0.88,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  roc:{bg:"v_vapor_caldeira",gnd:"v_anel_vento",front:"v_fitas_vento",spS:1.24,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  rochedo:{bg:"v_tempestade_areia",gnd:"v_pedras_flutuando",front:"v_areia_brilho",spS:0.88,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  runas:{front:"nenhum",spS:0.88,frS:1.1,fx:[{k:"v_halo_raio",p:"f",s:1.2,a:0.4,y:-0.12},{k:"v_raios_corpo",p:"f",a:0.65,y:0.14,r:85},{k:"v_surto_eletrico",p:"g",s:0.8,y:0.12},{k:"v_nuvem_tempestade",p:"b",a:0.8}]},
  runistaTrov:{bg:"v_halo_raio",gnd:"v_selo_trovao",front:"v_runas_flutuando",spS:0.88,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  sacerdOuro:{bg:"v_feixes_divinos",gnd:"v_selo_sagrado",front:"v_estrelas_luz",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  sacerdV:{bg:"v_vapor_caldeira",gnd:"v_anel_vento",front:"v_fitas_vento",bgA:0.75,gndA:0.85,frA:0.65},
  salamandras:{bg:"v_chama_viva",gnd:"v_anel_fogo_chao",front:"v_brasas_subindo",bgA:0.75,gndA:0.85,frA:0.65},
  sapadora:{bg:"v_tempestade_areia",gnd:"v_pedras_flutuando",front:"v_areia_brilho",spS:0.88,bgA:0.75,gndA:0.85,frA:0.65},
  senhorObs:{bg:"v_anel_fogo",gnd:"v_lava_borbulhando",front:"v_brasas_subindo",spS:0.88,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  senhoraCripta:{bg:"v_almas_chamas",gnd:"v_maos_esqueleto",front:"v_runas_flutuando",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  sentinela:{bg:"v_cristais_flutuando",gnd:"v_nevoa_gelida",front:"v_flocos_gelo",spS:1.24,bgS:0.7,bgA:0.7,bgY:-0.44,gndA:0.85,gndY:0.16,frS:1.25,frA:0.65},
  sentinelaB:{bg:"v_esporos_floresta",gnd:"v_raizes_vivas",front:"v_folhas_vento",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  serafim:{bg:"v_asas_luz",gnd:"v_selo_sagrado",front:"v_penas_douradas",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  serafina:{bg:"v_asas_luz",gnd:"v_selo_sagrado",front:"v_estrelas_luz",bgS:1.35,bgX:0.04,bgY:-0.16,gndS:0.8,gndA:0.85,gndX:0.02,gndY:0.16,frS:0.95,frA:0.25,frX:-0.02,frY:-0.18},
  shuriken:{bg:"v_fumaca_sombria",gnd:"v_circulo_necro",front:"v_cortes_sombra",spS:0.88,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  silfide:{bg:"v_esporos_floresta",gnd:"v_flores_brilho",front:"v_folhas_vento",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  siroco:{bg:"v_chama_viva",gnd:"v_anel_fogo_chao",front:"v_brasas_subindo",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  sismico:{bg:"v_tempestade_areia",gnd:"v_onda_sismica",front:"v_areia_brilho",spS:0.88,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  solD:{bg:"v_feixes_divinos",gnd:"v_selo_sagrado",front:"v_supremo_prismatico",bgS:1.2,bgA:0.9,gndS:1.15,gndA:0.9,frS:1.15,frA:0.75},
  solar:{bg:"v_halo_runico",gnd:"v_selo_sagrado",front:"v_estrelas_luz",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  sombra:{bg:"v_fumaca_sombria",gnd:"circulo_necro",front:"v_energia_vampiro",bgA:0.75,frS:1.15},
  sultao:{bg:"v_tempestade_areia",gnd:"v_redemoinho_areia",front:"v_areia_brilho",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  supernova:{bg:"v_supernova",gnd:"v_nevoa_dourada",front:"v_estrelas_luz",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  sussurro:{bg:"v_fumaca_sombria",gnd:"v_nevoa_espectral",front:"v_cortes_sombra",spS:0.86,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  tamboreiro:{front:"nenhum",spS:1.08,frS:1.35,fx:[{k:"v_raio_arcos",p:"b",a:0.75},{k:"v_surto_eletrico",p:"g",a:0.85,y:0.12},{k:"v_surto_eletrico",p:"f",s:0.5,a:0.85,x:-0.06,y:0.06,r:-93},{k:"v_raios_corpo",p:"f",s:0.5,a:0.65,x:-0.3,y:-0.46,r:-93},{k:"v_raios_corpo",p:"f",s:0.5,a:0.65,x:0.34,y:-0.46,r:-125},{k:"v_estrelas_luz",p:"f",s:0.4,x:-0.3}]},
  tartaruga:{bg:"v_esporos_floresta",gnd:"v_flores_brilho",front:"v_folhas_vento",spS:1.24,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  tempestade:{bg:"v_nuvem_tempestade",gnd:"v_selo_trovao",front:"v_raios_corpo",bgS:1.3,bgA:0.75,gndA:0.85,frA:0.65},
  templario:{bg:"v_halo_runico",gnd:"v_selo_sagrado",front:"v_estrelas_luz",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  terraD:{bg:"v_tempestade_areia",gnd:"v_onda_sismica",front:"v_areia_brilho",spS:0.88,bgS:1.2,bgA:0.9,gndS:1.15,gndA:0.9,frS:1.15,frA:0.8},
  tita:{bg:"v_anel_fogo",gnd:"v_lava_borbulhando",front:"v_brasas_subindo",spS:1.24,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  trovao:{bg:"v_nuvem_tempestade",gnd:"v_selo_trovao",front:"v_raios_corpo",spS:0.88,bgA:0.75,gndA:0.85},
  trovaoD:{bg:"v_nuvem_tempestade",gnd:"v_selo_trovao",front:"v_raios_corpo",bgS:1.2,bgA:0.9,gndS:1.15,gndA:0.9,frS:1.15,frA:0.75},
  tufao:{bg:"v_nuvem_tempestade",gnd:"v_selo_trovao",front:"v_raios_corpo",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  urso:{bg:"v_esporos_floresta",gnd:"v_flores_brilho",front:"v_folhas_vento",bgA:0.75,gndA:0.85,frA:0.65},
  ursoBoreal:{bg:"v_aurora_boreal",gnd:"v_geada_chao",front:"v_flocos_gelo",spS:1.12,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  valqC:{bg:"v_asas_luz",gnd:"v_selo_sagrado",front:"v_penas_douradas",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  valquiria:{bg:"v_asas_luz",gnd:"v_selo_sagrado",front:"v_penas_douradas",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  vapor:{bg:"v_vapor_caldeira",gnd:"v_nevoa_gelida",front:"v_vapor_leve",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  ventania:{bg:"v_vapor_caldeira",gnd:"v_anel_vento",front:"v_fitas_vento",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  ventoNegro:{bg:"v_fumaca_sombria",gnd:"v_nevoa_espectral",front:"v_cortes_sombra",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  ventosD:{bg:"v_aura_elemental",gnd:"v_anel_vento",front:"v_supremo_prismatico",bgS:1.2,bgA:0.9,gndS:1.15,gndA:0.9,frS:1.15,frA:0.75},
  vida:{bg:"v_esporos_floresta",gnd:"v_flores_brilho",front:"v_folhas_vento",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  vidreira:{bg:"v_anel_fogo",gnd:"v_lava_borbulhando",front:"v_brasas_subindo",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  vizir:{bg:"v_tempestade_areia",gnd:"v_redemoinho_areia",front:"v_areia_brilho",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  vulcano:{bg:"v_anel_fogo",gnd:"v_lava_borbulhando",front:"v_brasas_subindo",spS:1.24,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  wyrm:{bg:"v_nevasca_espiral",gnd:"v_nevoa_gelida",front:"v_flocos_gelo",spS:1.24,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  xama:{front:"nenhum",spS:0.86,fx:[{k:"v_nuvem_tempestade",p:"f",x:-0.32,y:-0.14},{k:"v_raios_corpo",p:"f",s:0.9,a:0.65,x:0.3,y:-0.28},{k:"v_raio_arcos",p:"b",a:0.8},{k:"v_selo_trovao",p:"g",a:0.8}]},
  xamaGlacial:{bg:"v_nevasca_espiral",gnd:"v_nevoa_gelida",front:"v_flocos_gelo",bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  xamaIlha:{bg:"v_esporos_floresta",gnd:"v_flores_brilho",front:"v_folhas_vento",spS:1.08,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.95,frS:1.15,frA:0.8}}},
  xamaMagma:{bg:"v_anel_fogo",gnd:"v_lava_borbulhando",front:"v_brasas_subindo",spS:1.08,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{front:"nenhum",bgS:0.9,bgA:0.52,gndS:1.45,gndA:0.9,gndY:0.1,frA:0.55},E:{front:"nenhum",bgS:1.2,bgX:-0.14,bgY:-0.18,gndS:1.1,gndA:0.7,gndY:0.08,frA:0.45},L:{bgS:1.15,bgA:0.85,bgX:-0.1,bgY:-0.12,gndS:1.1,gndA:0.65,gndX:-0.02,gndY:0.08,frS:1.15,frA:0.3,frX:-0.08}}},
  xamaP:{bg:"v_tempestade_areia",gnd:"v_pedras_flutuando",front:"v_areia_brilho",spS:1.08,bgA:0.75,gndA:0.85,frA:0.65},
  yeti:{bg:"v_nevasca_espiral",gnd:"v_nevoa_gelida",front:"v_flocos_gelo",bgA:0.75,gndA:0.85,frA:0.65},
  zarabatana:{bg:"v_vapor_caldeira",gnd:"v_anel_vento",front:"v_fitas_vento",spS:0.86,bgA:0.75,gndA:0.85,frA:0.65,byRar:{C:{front:"nenhum",bgS:0.85,bgA:0.41,gndS:0.85,gndA:0.47,frS:0.85,frA:0.45},R:{front:"nenhum",bgS:0.9,bgA:0.52,gndA:0.7,frA:0.55},E:{frA:0.25},L:{bgS:1.15,bgA:0.9,gndS:1.1,gndA:0.5,frS:1.15,frA:0.15}}}
};
// Tiras extraídas de vídeos do Flow via tools/import-fx-videos.mjs (preenchido automaticamente)
const VIDEO_FX={
  "v_almas_chamas":{layer:"bg",sch:"S",key:"bg_v_almas_chamas",label:"Almas Chamas (vídeo)",frames:18,fps:14,add:1},
  "v_anel_fogo":{layer:"bg",sch:"F",key:"bg_v_anel_fogo",label:"Anel Fogo (vídeo)",frames:18,fps:14,add:1},
  "v_anel_fogo_chao":{layer:"gnd",sch:"F",key:"gnd_v_anel_fogo_chao",label:"Anel Fogo Chao (vídeo)",frames:18,fps:14,add:1},
  "v_anel_vento":{layer:"gnd",sch:"W",key:"gnd_v_anel_vento",label:"Anel Vento (vídeo)",frames:18,fps:14,add:1},
  "v_areia_brilho":{layer:"front",sch:"T",key:"front_v_areia_brilho",label:"Areia Brilho (vídeo)",frames:18,fps:14,add:1},
  "v_asas_fenix":{layer:"bg",sch:"F",key:"bg_v_asas_fenix",label:"Asas Fenix (vídeo)",frames:18,fps:14,add:1},
  "v_asas_luz":{layer:"bg",sch:"L",key:"bg_v_asas_luz",label:"Asas Luz (vídeo)",frames:18,fps:14,add:1},
  "v_asas_sombrias":{layer:"bg",sch:"S",key:"bg_v_asas_sombrias",label:"Asas Sombrias (vídeo)",frames:18,fps:14,add:0},
  "v_aura_elemental":{layer:"bg",sch:"X",key:"bg_v_aura_elemental",label:"Aura Elemental (vídeo)",frames:18,fps:14,add:1},
  "v_aurora_boreal":{layer:"bg",sch:"G",key:"bg_v_aurora_boreal",label:"Aurora Boreal (vídeo)",frames:18,fps:14,add:1},
  "v_brasas_subindo":{layer:"front",sch:"F",key:"front_v_brasas_subindo",label:"Brasas Subindo (vídeo)",frames:18,fps:14,add:1},
  "v_chama_viva":{layer:"bg",sch:"F",key:"bg_v_chama_viva",label:"Chama Viva (vídeo)",frames:18,fps:14,add:1},
  "v_cinzas_brasas":{layer:"gnd",sch:"F",key:"gnd_v_cinzas_brasas",label:"Cinzas Brasas (vídeo)",frames:18,fps:14,add:1},
  "v_circulo_necro":{layer:"gnd",sch:"S",key:"gnd_v_circulo_necro",label:"Circulo Necro (vídeo)",frames:18,fps:14,add:1},
  "v_cortes_sombra":{layer:"front",sch:"S",key:"front_v_cortes_sombra",label:"Cortes Sombra (vídeo)",frames:18,fps:14,add:1},
  "v_cristais_flutuando":{layer:"bg",sch:"G",key:"bg_v_cristais_flutuando",label:"Cristais Flutuando (vídeo)",frames:18,fps:14,add:1},
  "v_eclipse_vivo":{layer:"bg",sch:"S",key:"bg_v_eclipse_vivo",label:"Eclipse Vivo (vídeo)",frames:18,fps:14,add:0},
  "v_elemental_4":{layer:"front",sch:"X",key:"front_v_elemental_4",label:"Elemental 4 (vídeo)",frames:18,fps:14,add:1},
  "v_energia_vampiro":{layer:"front",sch:"S",key:"front_v_energia_vampiro",label:"Energia Vampiro (vídeo)",frames:18,fps:14,add:1},
  "v_espinhos_gelo":{layer:"gnd",sch:"G",key:"gnd_v_espinhos_gelo",label:"Espinhos Gelo (vídeo)",frames:18,fps:14,add:0},
  "v_esporos_floresta":{layer:"bg",sch:"N",key:"bg_v_esporos_floresta",label:"Esporos Floresta (vídeo)",frames:18,fps:14,add:1},
  "v_estrelas_luz":{layer:"front",sch:"L",key:"front_v_estrelas_luz",label:"Estrelas Luz (vídeo)",frames:18,fps:14,add:1},
  "v_feixes_divinos":{layer:"bg",sch:"L",key:"bg_v_feixes_divinos",label:"Feixes Divinos (vídeo)",frames:18,fps:14,add:1},
  "v_fitas_vento":{layer:"front",sch:"W",key:"front_v_fitas_vento",label:"Fitas Vento (vídeo)",frames:18,fps:14,add:1},
  "v_flocos_gelo":{layer:"front",sch:"G",key:"front_v_flocos_gelo",label:"Flocos Gelo (vídeo)",frames:18,fps:14,add:1},
  "v_flores_brilho":{layer:"gnd",sch:"N",key:"gnd_v_flores_brilho",label:"Flores Brilho (vídeo)",frames:18,fps:14,add:1},
  "v_flores_brilho_2":{layer:"gnd",sch:"N",key:"gnd_v_flores_brilho_2",label:"Flores Brilho 2 (vídeo)",frames:18,fps:14,add:1},
  "v_flores_brilho_3":{layer:"gnd",sch:"N",key:"gnd_v_flores_brilho_3",label:"Flores Brilho 3 (vídeo)",frames:18,fps:14,add:1},
  "v_folhas_vento":{layer:"front",sch:"N",key:"front_v_folhas_vento",label:"Folhas Vento (vídeo)",frames:18,fps:14,add:0},
  "v_fumaca_sombria":{layer:"bg",sch:"S",key:"bg_v_fumaca_sombria",label:"Fumaca Sombria (vídeo)",frames:18,fps:14,add:0},
  "v_geada_chao":{layer:"gnd",sch:"G",key:"gnd_v_geada_chao",label:"Geada Chao (vídeo)",frames:18,fps:14,add:1},
  "v_halo_raio":{layer:"bg",sch:"R",key:"bg_v_halo_raio",label:"Halo Raio (vídeo)",frames:18,fps:14,add:1},
  "v_halo_raio_2":{layer:"bg",sch:"R",key:"bg_v_halo_raio_2",label:"Halo Raio 2 (vídeo)",frames:18,fps:14,add:1},
  "v_halo_runico":{layer:"bg",sch:"L",key:"bg_v_halo_runico",label:"Halo Runico (vídeo)",frames:18,fps:14,add:1},
  "v_lava_borbulhando":{layer:"gnd",sch:"F",key:"gnd_v_lava_borbulhando",label:"Lava Borbulhando (vídeo)",frames:18,fps:14,add:1},
  "v_maos_esqueleto":{layer:"gnd",sch:"S",key:"gnd_v_maos_esqueleto",label:"Maos Esqueleto (vídeo)",frames:18,fps:14,add:0},
  "v_mariposas_praga":{layer:"front",sch:"N",key:"front_v_mariposas_praga",label:"Mariposas Praga (vídeo)",frames:18,fps:14,add:0},
  "v_nevasca_espiral":{layer:"bg",sch:"G",key:"bg_v_nevasca_espiral",label:"Nevasca Espiral (vídeo)",frames:18,fps:14,add:1},
  "v_nevoa_dourada":{layer:"gnd",sch:"L",key:"gnd_v_nevoa_dourada",label:"Nevoa Dourada (vídeo)",frames:18,fps:14,add:1},
  "v_nevoa_espectral":{layer:"gnd",sch:"S",key:"gnd_v_nevoa_espectral",label:"Nevoa Espectral (vídeo)",frames:18,fps:14,add:1},
  "v_nevoa_gelida":{layer:"gnd",sch:"G",key:"gnd_v_nevoa_gelida",label:"Nevoa Gelida (vídeo)",frames:18,fps:14,add:1},
  "v_nevoa_veneno":{layer:"bg",sch:"N",key:"bg_v_nevoa_veneno",label:"Nevoa Veneno (vídeo)",frames:18,fps:14,add:1},
  "v_nuvem_tempestade":{layer:"bg",sch:"R",key:"bg_v_nuvem_tempestade",label:"Nuvem Tempestade (vídeo)",frames:18,fps:14,add:0},
  "v_onda_sismica":{layer:"gnd",sch:"T",key:"gnd_v_onda_sismica",label:"Onda Sismica (vídeo)",frames:18,fps:14,add:1},
  "v_pedras_flutuando":{layer:"gnd",sch:"T",key:"gnd_v_pedras_flutuando",label:"Pedras Flutuando (vídeo)",frames:18,fps:14,add:0},
  "v_penas_corvo":{layer:"front",sch:"S",key:"front_v_penas_corvo",label:"Penas Corvo (vídeo)",frames:18,fps:14,add:0},
  "v_penas_douradas":{layer:"front",sch:"L",key:"front_v_penas_douradas",label:"Penas Douradas (vídeo)",frames:18,fps:14,add:1},
  "v_plasma_vivo":{layer:"bg",sch:"R",key:"bg_v_plasma_vivo",label:"Plasma Vivo (vídeo)",frames:18,fps:14,add:1},
  "v_poca_veneno":{layer:"gnd",sch:"N",key:"gnd_v_poca_veneno",label:"Poca Veneno (vídeo)",frames:18,fps:14,add:0},
  "v_raio_arcos":{layer:"bg",sch:"R",key:"bg_v_raio_arcos",label:"Raio Arcos (vídeo)",frames:18,fps:14,add:1},
  "v_raios_corpo":{layer:"front",sch:"R",key:"front_v_raios_corpo",label:"Raios Corpo (vídeo)",frames:18,fps:14,add:1},
  "v_raizes_vivas":{layer:"gnd",sch:"N",key:"gnd_v_raizes_vivas",label:"Raizes Vivas (vídeo)",frames:18,fps:14,add:0},
  "v_redemoinho_areia":{layer:"gnd",sch:"T",key:"gnd_v_redemoinho_areia",label:"Redemoinho Areia (vídeo)",frames:18,fps:14,add:0},
  "v_runas_flutuando":{layer:"front",sch:"S",key:"front_v_runas_flutuando",label:"Runas Flutuando (vídeo)",frames:18,fps:14,add:1},
  "v_selo_sagrado":{layer:"gnd",sch:"L",key:"gnd_v_selo_sagrado",label:"Selo Sagrado (vídeo)",frames:18,fps:14,add:1},
  "v_selo_trovao":{layer:"gnd",sch:"R",key:"gnd_v_selo_trovao",label:"Selo Trovao (vídeo)",frames:18,fps:14,add:1},
  "v_supernova":{layer:"bg",sch:"L",key:"bg_v_supernova",label:"Supernova (vídeo)",frames:18,fps:14,add:1},
  "v_supremo_prismatico":{layer:"front",sch:"X",key:"front_v_supremo_prismatico",label:"Supremo Prismatico (vídeo)",frames:18,fps:14,add:1},
  "v_surto_eletrico":{layer:"gnd",sch:"R",key:"gnd_v_surto_eletrico",label:"Surto Eletrico (vídeo)",frames:18,fps:14,add:1},
  "v_tempestade_areia":{layer:"bg",sch:"T",key:"bg_v_tempestade_areia",label:"Tempestade Areia (vídeo)",frames:18,fps:14,add:1},
  "v_vapor_caldeira":{layer:"bg",sch:"W",key:"bg_v_vapor_caldeira",label:"Vapor Caldeira (vídeo)",frames:18,fps:14,add:1},
  "v_vapor_leve":{layer:"front",sch:"W",key:"front_v_vapor_leve",label:"Vapor Leve (vídeo)",frames:18,fps:14,add:1},
  "v_vortice_abismo":{layer:"bg",sch:"S",key:"bg_v_vortice_abismo",label:"Vortice Abismo (vídeo)",frames:18,fps:14,add:0}
};
// Carrega automaticamente todas as tiras de VIDEO_FX para FXIMG (sem depender de cadastro duplicado em fx.js)
if(typeof FXIMG!=="undefined"){
  for(const vk in VIDEO_FX){
    const vf=VIDEO_FX[vk];
    if(vf&&vf.key&&!FXIMG[vf.key]){
      const im=new Image();
      im.onload=()=>{FXIMG[vf.key]=im};
      im.onerror=()=>{if(typeof warnOnce==="function")warnOnce("vfx_"+vf.key,"[forja] video FX ausente: img/fx/fx_"+vf.key+".png")};
      im.src="img/fx/fx_"+vf.key+".png";
    }
  }
}

const AURA_GLOW_SCH={F:1,G:1,L:1,R:1,W:1,runa:1,pena:1,sangue:1};
const AURA_EXTRA_COL={mariposa:"#86d957",runa:"#6ff2ff",pena:"#ffe27a",pena_corvo:"#c06bd9",sangue:"#ff3b5c"};
const AURA_CFG={
  C:{rate:1.8,maxP:3, gRate:0,  gMax:0, ring:0, halo:0,    orb:0, burst:0, bgMul:0.45, gndMul:0.45},
  R:{rate:4.2,maxP:6, gRate:3.0,gMax:4, ring:0, halo:0,    orb:0, burst:0, bgMul:0.65, gndMul:0.68},
  E:{rate:8.0,maxP:11,gRate:5.2,gMax:6, ring:1, halo:0.24, orb:0, burst:0, bgMul:0.86, gndMul:0.86},
  L:{rate:11.5,maxP:15,gRate:7.5,gMax:8,ring:2, halo:0.38, orb:7, burst:1, bgMul:1.05, gndMul:1.05}
};
const AURA_MAX_TOTAL=240; // teto global para 20+ heróis no campo
let _auraFrameT=-1,_auraFrameCount=0;

function auraSchoolsOf(c,frontOpt){
  if(frontOpt==="nenhum"||(frontOpt&&VIDEO_FX[frontOpt]))return [];
  if(frontOpt==="elem4")return ["F","G","R","N"];
  if(frontOpt==="elem8")return ["F","G","L","N","R","S","T","W"];
  if(frontOpt==="mariposa"||frontOpt==="runa"||frontOpt==="pena"||frontOpt==="pena_corvo"||frontOpt==="sangue")return [frontOpt];
  if(frontOpt&&frontOpt!=="escola"&&SCH[frontOpt])return [frontOpt];
  const s1=c.s;
  if(c.tier>=2&&c.tier<=4&&c.rec&&c.rec.length===2){
    const a=c.rec[0],b=c.rec[1];
    if(a&&b&&a!==b&&SCH[a]&&SCH[b])return [a,b];
  }
  return [s1];
}
function auraColOf(sch){return SCH[sch]?SCH[sch].c:(AURA_EXTRA_COL[sch]||"#ffffff")}

function auraQualityMul(){
  if(typeof FXQ==="undefined"||!FXQ)return 1;
  return FXQ.part<=0.5?0.3:FXQ.part<1?0.6:1;
}

function auraTierKey(ur,c){
  if(ur==="S"||ur==="D"||c.tier===5)return "L";
  return AURA_CFG[ur]?ur:"C";
}

function ensureUnitAura(u,rk,schools){
  let st=u._aura;
  const k=schools.join("");
  if(!st||st.rk!==rk||st.k!==k){
    st={rk,k,lastT:0,pAcc:0,gAcc:0,parts:[],gFx:[],orbs:[],bolts:[],evT:0.8+Math.random()*0.7};
    const cfg=AURA_CFG[rk];
    if(cfg.orb>0&&schools.length>0){
      const nOrb=schools.length>=4?Math.max(cfg.orb,schools.length):cfg.orb;
      for(let i=0;i<nOrb;i++){
        st.orbs.push({
          ang:(i/nOrb)*6.283185,
          hp:i/nOrb,
          spd:1.8+(i%3)*0.26,
          rise:0.38+(i%2)*0.14,
          szm:0.84+(i%3)*0.16,
          seed:i*1.73,
          si:i%schools.length
        });
      }
    }
    u._aura=st;
  }
  return st;
}

function auraPickSch(schools,idx){
  if(!schools.length)return "F";
  if(typeof idx==="number")return schools[idx%schools.length];
  return schools[Math.floor(Math.random()*schools.length)];
}

function drawAuraArtSprite(sch,x,y,sz,al,rot,flipX,qm,now){
  if(al<=0.01)return;
  const im=typeof FXIMG!=="undefined"?FXIMG["aura_"+sch]:null;
  const col=auraColOf(sch);
  if(im&&im.width>0&&im.height>0){
    const mx=im.width>im.height?im.width:im.height;
    const dw=(im.width/mx)*sz,dh=(im.height/mx)*sz;
    ctx.save();
    ctx.translate(x,y);
    if(AURA_GLOW_SCH[sch]&&qm>=0.6){
      ctx.save();
      ctx.globalCompositeOperation="lighter";
      ctx.globalAlpha=al*0.32;
      const r=sz*0.66,gr=ctx.createRadialGradient(0,0,r*0.1,0,0,r);
      gr.addColorStop(0,col);gr.addColorStop(1,col+"00");
      ctx.fillStyle=gr;ctx.beginPath();ctx.arc(0,0,r,0,6.2832);ctx.fill();
      ctx.restore();
    }
    ctx.rotate(rot);
    const flap=sch==="mariposa"?(0.42+0.58*Math.abs(Math.sin((now||0)*14+x))):1;
    ctx.scale((flipX?-1:1)*flap,1);
    if(typeof FXART!=="undefined"&&FXART["aura_"+sch]&&FXART["aura_"+sch].add)ctx.globalCompositeOperation="lighter";
    ctx.globalAlpha=al;
    ctx.drawImage(im,-dw/2,-dh/2,dw,dh);
    ctx.restore();
    return;
  }
  ctx.save();
  ctx.globalCompositeOperation=sch==="S"?"source-over":"lighter";
  ctx.globalAlpha=al*0.85;
  ctx.fillStyle=col;
  ctx.beginPath();ctx.arc(x,y,Math.max(1.5,sz*0.28),0,6.2832);ctx.fill();
  ctx.restore();
}

function drawAuraSpark(sch,x,y,r,al){
  if(al<=0.01)return;
  const col=auraColOf(sch);
  ctx.save();
  ctx.globalCompositeOperation=sch==="S"?"source-over":"lighter";
  ctx.globalAlpha=al;
  const gr=ctx.createRadialGradient(x,y,r*0.1,x,y,r*2.0);
  gr.addColorStop(0,sch==="S"?"#1d072e":"#ffffff");
  gr.addColorStop(0.45,col);
  gr.addColorStop(1,col+"00");
  ctx.fillStyle=gr;
  ctx.beginPath();ctx.arc(x,y,r*2.0,0,6.2832);ctx.fill();
  ctx.restore();
}

// ==================== CAMADA 1: FUNDO (atrás do personagem) ====================
// mode: "gnd" (pés) ou "body" (corpo); sem mode, vale a camada de origem do vídeo
function drawVideoStripFx(vf,x,base,cw,fh,now,mul,alMul,seed,mode){
  const im=typeof FXIMG!=="undefined"?FXIMG[vf.key]:null;
  if(!im||!im.width)return;
  const nf=vf.frames||18,fw=im.width/nf,fh0=im.height;
  const fi=Math.floor((now*(vf.fps||14)+seed*3)%nf);
  const gnd=mode?mode==="gnd":vf.layer==="gnd";
  ctx.save();
  if(vf.add)ctx.globalCompositeOperation="lighter";
  ctx.globalAlpha=Math.min(1,0.92*alMul);
  if(gnd&&vf.layer!=="gnd"){
    // Efeito de corpo deitado no chão: achatado em perspectiva sob os pés
    const w=cw*1.18*mul,h=w*(fh0/fw)*0.4;
    ctx.drawImage(im,fi*fw,0,fw,fh0,x-w/2,base-h/2+fh*0.04,w,h);
  }else if(gnd){
    const w=cw*1.18*mul,h=w*(fh0/fw);
    ctx.drawImage(im,fi*fw,0,fw,fh0,x-w/2,base-h+fh*0.13,w,h);
  }else{
    // Encaixa proporcionalmente na silhueta do herói (sem estourar para os vizinhos em vídeos 16:9)
    const maxW=fh*1.38*mul,maxH=fh*1.32*mul;
    const sc=Math.min(maxW/fw,maxH/fh0);
    const w=fw*sc,h=fh0*sc;
    const cy=base-fh*0.52;
    ctx.drawImage(im,fi*fw,0,fw,fh0,x-w/2,cy-h/2,w,h);
  }
  ctx.restore();
}

function drawAuraBgLayer(bgKey,x,base,fh,now,mul,alMul,seed){
  if(!bgKey||mul<=0.01)return;
  if(VIDEO_FX[bgKey]){drawVideoStripFx(VIDEO_FX[bgKey],x,base,fh*0.92,fh,now,mul,alMul,seed);return}
  const im=typeof FXIMG!=="undefined"?FXIMG["bg_"+bgKey]:null;
  if(!im||!im.width)return;
  ctx.save();
  if(bgKey==="chama_anim"){
    // Tira horizontal de 18 quadros (extraída de vídeo Flow) em loop suave a 14 fps
    const nf=18,fw=im.width/nf,fh0=im.height;
    const fi=Math.floor((now*14+seed*3)%nf);
    const h=fh*1.32*mul,w=h*(fw/fh0);
    ctx.globalAlpha=Math.min(1,0.94*alMul);
    ctx.drawImage(im,fi*fw,0,fw,fh0,x-w/2,base-h+fh*0.04,w,h);
    if(mul>=0.95){
      ctx.globalCompositeOperation="lighter";
      ctx.globalAlpha=0.26*alMul;
      ctx.drawImage(im,fi*fw,0,fw,fh0,x-w*0.44,base-h*1.04+fh*0.04,w*0.88,h*1.04);
    }
  }else if(bgKey==="chama"){
    // Labareda grande pulsando e ondulando atrás do corpo
    const h=fh*1.18*mul,w=h*(im.width/im.height);
    const sx=1+0.06*Math.sin(now*6.5+seed),sy=0.92+0.12*Math.sin(now*8.2+seed*1.7);
    const sway=Math.sin(now*4.2+seed)*fh*0.03;
    ctx.translate(x+sway,base+fh*0.03);
    ctx.scale(sx,sy);
    ctx.globalAlpha=Math.min(1,0.88*alMul);
    ctx.drawImage(im,-w/2,-h,w,h);
    if(mul>=0.95){
      ctx.globalCompositeOperation="lighter";
      ctx.globalAlpha=0.35*alMul;
      ctx.scale(0.84,1.08);
      ctx.drawImage(im,-w/2,-h,w,h);
    }
  }else if(bgKey==="vapor"){
    // 3 nuvens de vapor subindo, expandindo e sumindo atrás do corpo
    const cnt=mul>=0.9?3:2;
    for(let i=0;i<cnt;i++){
      const p=(now*0.38+i/cnt+seed*0.13)%1;
      const sc=(0.55+p*0.65)*mul;
      const w=fh*0.95*sc,h=w*(im.height/im.width);
      const ox=Math.sin(p*6.28+i*2.1)*fh*0.16;
      const oy=-fh*(0.15+p*0.85);
      const a=Math.sin(p*3.1416)*0.68*alMul;
      ctx.globalAlpha=a;
      ctx.drawImage(im,x+ox-w/2,base+oy-h/2,w,h);
    }
  }else if(bgKey==="halo"){
    // Halo solar dourado girando atrás do tronco/cabeça
    const sz=fh*1.12*mul;
    const pulse=0.95+0.07*Math.sin(now*3.2+seed);
    ctx.translate(x,base-fh*0.58);
    ctx.rotate(now*0.55);
    ctx.scale(pulse,pulse);
    ctx.globalAlpha=0.86*alMul;
    ctx.drawImage(im,-sz/2,-sz/2,sz,sz);
  }else if(bgKey==="abismo"){
    // Vórtice sombrio girando atrás do corpo
    const sz=fh*1.18*mul;
    const pulse=0.92+0.09*Math.sin(now*3.8+seed);
    ctx.translate(x,base-fh*0.5);
    ctx.rotate(-now*0.9);
    ctx.scale(pulse,pulse);
    ctx.globalAlpha=0.86*alMul;
    ctx.drawImage(im,-sz/2,-sz/2,sz,sz);
  }else if(bgKey==="tempestade"){
    // Nuvem de tempestade pairando atrás/acima com clarão elétrico periódico
    const w=fh*1.28*mul,h=w*(im.height/im.width);
    const sway=Math.sin(now*2.2+seed)*fh*0.05;
    const bob=Math.sin(now*3.1+seed)*fh*0.03;
    const flash=(Math.sin(now*7.5+seed*3)>0.92)?1:0;
    ctx.translate(x+sway,base-fh*0.72+bob);
    ctx.globalAlpha=(flash?1:0.88)*alMul;
    ctx.drawImage(im,-w/2,-h/2,w,h);
    if(flash){
      ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.45*alMul;
      ctx.drawImage(im,-w/2,-h/2,w,h);
    }
  }else if(bgKey==="eclipse"){
    // Eclipse arcano girando suavemente atrás do herói
    const sz=fh*1.16*mul,pulse=0.94+0.07*Math.sin(now*2.8+seed);
    ctx.translate(x,base-fh*0.56);
    ctx.rotate(now*0.32);
    ctx.scale(pulse,pulse);
    ctx.globalAlpha=0.9*alMul;
    ctx.drawImage(im,-sz/2,-sz/2,sz,sz);
  }else if(bgKey==="asas"||bgKey==="asas_sombrias"){
    // Asas douradas ou sombrias batendo suavemente atrás das costas
    const w=fh*1.48*mul,h=w*(im.height/im.width);
    const flapX=0.9+0.12*Math.sin(now*3.8+seed),flapY=0.96+0.06*Math.cos(now*3.8+seed);
    ctx.translate(x,base-fh*0.56);
    ctx.scale(flapX,flapY);
    ctx.globalAlpha=0.92*alMul;
    ctx.drawImage(im,-w/2,-h/2,w,h);
  }
  ctx.restore();
}

// ==================== CAMADA 2: CHÃO (na base dos pés) ====================
function drawAuraGndLayer(gndKey,x,base,cw,fh,now,mul,alMul,seed,frontPass){
  if(!gndKey||mul<=0.01)return;
  if(VIDEO_FX[gndKey]){if(!frontPass)drawVideoStripFx(VIDEO_FX[gndKey],x,base,cw,fh,now,mul,alMul,seed);return}
  const im=typeof FXIMG!=="undefined"?FXIMG["gnd_"+gndKey]:null;
  if(!im||!im.width)return;
  ctx.save();
  if(gndKey==="mao"){
    // Mãos esqueléticas emergindo de baixo da linha dos pés com recorte (clip)
    const slots=mul>=0.95?[
      {ox:-cw*0.32,oy:2,sc:0.46,ph:0,flip:false,front:false},
      {ox:cw*0.34,oy:3,sc:0.44,ph:2.1,flip:true,front:false},
      {ox:-cw*0.16,oy:7,sc:0.38,ph:4.2,flip:true,front:true}
    ]:[
      {ox:-cw*0.3,oy:2,sc:0.42,ph:0,flip:false,front:false},
      {ox:cw*0.3,oy:4,sc:0.40,ph:2.5,flip:true,front:true}
    ];
    for(const sl of slots){
      if(sl.front!==frontPass)continue;
      const cyc=0.5+0.5*Math.sin(now*1.9+sl.ph+seed);
      const h=fh*sl.sc*mul,w=h*(im.width/im.height);
      const gy=base+sl.oy;
      const rise=(0.35+0.65*cyc)*h;
      ctx.save();
      ctx.beginPath();
      ctx.rect(x+sl.ox-w,gy-h*1.3,w*2,h*1.3);
      ctx.clip();
      ctx.translate(x+sl.ox,gy+h-rise);
      ctx.rotate(Math.sin(now*2.8+sl.ph)*0.09);
      if(sl.flip)ctx.scale(-1,1);
      ctx.globalAlpha=(0.6+0.38*cyc)*alMul;
      ctx.drawImage(im,-w/2,-h,w,h);
      ctx.restore();
    }
  }else if(gndKey==="raizes"){
    // Raízes/vinhas crescendo nos lados da base
    if(!frontPass){
      const h=fh*0.58*mul,w=h*(im.width/im.height);
      const sway=Math.sin(now*2.4+seed)*0.04;
      ctx.translate(x,base+fh*0.04);
      ctx.rotate(sway);
      ctx.globalAlpha=0.9*alMul;
      ctx.drawImage(im,-w/2,-h,w,h);
    }
  }else if(gndKey==="gelo"){
    // Estalagmites de gelo surgindo na base dos pés
    const sc=mul>=0.95?0.56:0.46;
    if(!frontPass){
      const h=fh*sc,w=h*(im.width/im.height);
      ctx.globalAlpha=0.88*alMul;
      ctx.drawImage(im,x-cw*0.32-w*0.5,base-h+fh*0.04,w,h);
      ctx.save();ctx.translate(x+cw*0.32,base+fh*0.04);ctx.scale(-1,1);
      ctx.drawImage(im,-w*0.5,-h,w,h);ctx.restore();
    }
  }else if(gndKey==="magma"){
    // Rochas de magma pulsando atrás dos pés
    if(!frontPass){
      const w=cw*0.92*mul,h=w*(im.height/im.width);
      const p=0.88+0.12*Math.sin(now*4.5+seed);
      ctx.globalAlpha=p*alMul;
      ctx.drawImage(im,x-w/2,base-h+fh*0.08,w,h);
    }
  }else if(gndKey==="veneno"){
    // Bolhas/poça tóxica borbulhando na base dos pés
    if(!frontPass){
      const w=cw*0.94*mul,h=w*(im.height/im.width);
      const sy=0.9+0.12*Math.sin(now*5.2+seed);
      ctx.translate(x,base+fh*0.06);
      ctx.scale(1,sy);
      ctx.globalAlpha=0.9*alMul;
      ctx.drawImage(im,-w/2,-h,w,h);
    }
  }else if(gndKey==="areia"){
    // Redemoinho de areia varrendo na frente dos pés
    if(frontPass){
      const w=cw*1.08*mul,h=w*(im.height/im.width);
      const ox=Math.sin(now*5.5+seed)*cw*0.08;
      const sx=0.92+0.1*Math.cos(now*6.2+seed);
      ctx.translate(x+ox,base+fh*0.06);
      ctx.scale(sx,1);
      ctx.globalAlpha=0.86*alMul;
      ctx.drawImage(im,-w/2,-h*0.72,w,h);
    }
  }else if(gndKey==="selo_sagrado"||gndKey==="circulo_necro"||gndKey==="selo_trovao"){
    // Selos rúnicos elípticos aditivos pulsando na base dos pés
    if(!frontPass){
      const w=cw*1.12*mul,h=w*(im.height/im.width);
      const pulse=0.82+0.18*Math.sin(now*3.6+seed);
      ctx.globalCompositeOperation="lighter";
      ctx.globalAlpha=pulse*alMul;
      ctx.drawImage(im,x-w/2,base-h*0.52,w,h);
    }
  }
  ctx.restore();
}

function drawAuraGroundRing(sch,cx,base,cw,fh,strong,now,alMul){
  const col=auraColOf(sch);
  const rx=cw*(strong?0.43:0.38),ry=fh*(strong?0.148:0.125);
  const pulse=0.82+0.18*Math.sin(now*(strong?5.5:4));
  ctx.save();
  ctx.globalCompositeOperation=sch==="S"?"source-over":"lighter";
  ctx.globalAlpha=(strong?0.42:0.28)*pulse*alMul;
  ctx.lineWidth=Math.max(2.2,fh*(strong?0.052:0.038));
  ctx.strokeStyle=sch==="S"?"#3b0c5e":col;
  ctx.beginPath();ctx.ellipse(cx,base-2,rx,ry,0,0,6.2832);ctx.stroke();

  ctx.globalAlpha=(strong?0.82:0.58)*pulse*alMul;
  ctx.lineWidth=Math.max(1.2,fh*(strong?0.022:0.016));
  ctx.strokeStyle=sch==="F"?(strong?"#ffe27a":"#ff9b3d"):sch==="G"?"#e0f7ff":sch==="R"?"#ede6ff":col;
  if(sch==="T"){
    const w=(now*0.85)%1;
    ctx.globalAlpha=(1-w)*(strong?0.68:0.42)*alMul;
    ctx.beginPath();ctx.ellipse(cx,base-2,rx*(0.75+w*0.52),ry*(0.75+w*0.52),0,0,6.2832);ctx.stroke();
    ctx.globalAlpha=(strong?0.76:0.52)*alMul;
    ctx.setLineDash([fh*0.09,fh*0.06]);
    ctx.beginPath();ctx.ellipse(cx,base-2,rx,ry,0,0,6.2832);ctx.stroke();
  }else{
    const dash=sch==="W"?[fh*0.24,fh*0.12]:sch==="L"?[fh*0.06,fh*0.06]:[fh*0.14,fh*0.08];
    const spd=sch==="W"?1.05:sch==="R"?0.9:sch==="G"?0.22:0.48;
    ctx.setLineDash(dash);
    ctx.lineDashOffset=-now*fh*spd;
    ctx.beginPath();ctx.ellipse(cx,base-2,rx,ry,0,0,6.2832);ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.restore();
}

function stepUnitAura(u,c,ur,fh,now,fxRec){
  const schools=auraSchoolsOf(c,fxRec.front),rk=auraTierKey(ur,c),cfg=AURA_CFG[rk];
  const st=ensureUnitAura(u,rk,schools);
  if(_auraFrameT!==now){_auraFrameT=now;_auraFrameCount=0}
  const dt=st.lastT>0?Math.min(0.05,Math.max(0,now-st.lastT)):0.016;
  st.lastT=now;
  const qm=auraQualityMul();
  const budgetLeft=Math.max(0,Math.round(AURA_MAX_TOTAL*qm)-_auraFrameCount);
  const canSpawn=budgetLeft>0&&schools.length>0;

  const maxP=Math.max(1,Math.round(cfg.maxP*qm));
  if(canSpawn){
    st.pAcc+=cfg.rate*qm*dt;
    while(st.pAcc>=1){
      st.pAcc-=1;
      if(st.parts.length<maxP){
        const sch=auraPickSch(schools);
        const ang=Math.random()*6.2832,spread=fh*(rk==="L"?0.42:0.34);
        const fall=sch==="G",wind=sch==="W",dir=Math.random()<0.5?1:-1;
        const isArt=Math.random()<(rk==="C"?0.45:rk==="R"?0.55:0.62);
        st.parts.push({
          sch,isArt,fx:dir<0,
          x:wind?-dir*fh*0.4:Math.cos(ang)*spread*(0.3+Math.random()*0.7),
          y:fall?-fh*(0.76+Math.random()*0.34):-fh*(0.06+Math.random()*0.52),
          vx:wind?dir*fh*(0.6+Math.random()*0.35):(Math.random()-0.5)*fh*0.16,
          vy:fall?fh*(0.24+Math.random()*0.2):-fh*((sch==="T"?0.22:sch==="W"?0.14:0.42)+Math.random()*0.3),
          sway:fh*(sch==="N"||sch==="G"?0.1:0.045),
          freq:(sch==="R"?8:3.2)+Math.random()*3.0,
          ph:Math.random()*6.2832,
          rot:(sch==="N"||sch==="T"||sch==="L")?(Math.random()-0.5)*1.4:(Math.random()-0.5)*0.32,
          vrot:(sch==="N"||sch==="T"||sch==="L")?(Math.random()-0.5)*2.1:(Math.random()-0.5)*0.4,
          sz:isArt?fh*(0.15+Math.random()*0.08):Math.max(1.2,fh*(0.016+Math.random()*0.015)),
          age:0,life:(sch==="R"?0.44:0.82)+Math.random()*0.5,
          back:Math.random()<0.58
        });
      }
    }
  }
  for(let i=st.parts.length-1;i>=0;i--){
    const p=st.parts[i];p.age+=dt;
    if(p.age>=p.life){st.parts.splice(i,1);continue}
    p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.vrot*dt;
  }

  if(cfg.gMax>0&&schools.length>0){
    const maxG=Math.max(1,Math.round(cfg.gMax*qm));
    if(canSpawn){
      st.gAcc+=cfg.gRate*qm*dt;
      while(st.gAcc>=1){
        st.gAcc-=1;
        if(st.gFx.length<maxG){
          const sch=auraPickSch(schools);
          const ang=Math.random()*6.2832;
          const rx=fh*(rk==="L"?0.37:0.31),ry=fh*(rk==="L"?0.115:0.09);
          st.gFx.push({
            sch,x:Math.cos(ang)*rx,y:Math.sin(ang)*ry-fh*0.05,
            vy:-fh*(sch==="T"?0.08:0.15),
            sz:fh*(rk==="R"?0.19:rk==="E"?0.23:0.26)*(0.85+Math.random()*0.3),
            age:0,life:0.5+Math.random()*0.3,
            back:Math.sin(ang)<0,tilt:(Math.random()-0.5)*0.3,fx:Math.cos(ang)<0
          });
        }
      }
    }
    for(let i=st.gFx.length-1;i>=0;i--){
      const g=st.gFx[i];g.age+=dt;
      if(g.age>=g.life){st.gFx.splice(i,1);continue}
      g.y+=g.vy*dt;
    }
  }

  if(st.orbs.length>0&&schools.length>0){
    for(let i=0;i<st.orbs.length;i++){
      const o=st.orbs[i],sch=auraPickSch(schools,o.si);
      const spm=(sch==="W"||sch==="R")?1.45:(sch==="G"||sch==="T")?0.72:1;
      o.ang+=o.spd*spm*dt;
      o.hp=(o.hp+o.rise*dt)%1;
    }
  }
  if(cfg.burst&&canSpawn){
    st.evT-=dt;
    if(st.evT<=0){
      const sch=auraPickSch(schools);
      st.evT=(sch==="R"?0.65:1.45)+Math.random()*0.8;
      if(sch==="R"){
        const pts=[],side=Math.random()<0.5?-1:1;
        for(let k=0;k<=4;k++){
          const t=k/4;
          pts.push({x:side*fh*(0.32-t*0.62)+(Math.random()-0.5)*fh*0.14,y:-fh*(0.1+t*0.8)});
        }
        st.bolts.push({kind:1,pts,age:0,life:0.22});
      }else{
        const n=Math.max(2,Math.round(7*qm));
        for(let k=0;k<n;k++){
          const a=Math.random()*6.2832,spd=fh*(0.45+Math.random()*0.5);
          st.bolts.push({
            kind:0,sch,x:(Math.random()-0.5)*fh*0.14,y:-fh*(0.32+Math.random()*0.32),
            vx:Math.cos(a)*spd,vy:Math.sin(a)*spd-fh*0.18,
            r:Math.max(1.2,fh*0.017),age:0,life:0.38+Math.random()*0.24
          });
        }
      }
    }
  }
  for(let i=st.bolts.length-1;i>=0;i--){
    const b=st.bolts[i];b.age+=dt;
    if(b.age>=b.life){st.bolts.splice(i,1);continue}
    if(!b.kind){b.x+=b.vx*dt;b.y+=b.vy*dt;b.vx*=0.93;b.vy*=0.93}
  }

  _auraFrameCount+=st.parts.length+st.gFx.length+(st.orbs.length?Math.max(2,Math.round(st.orbs.length*qm)):0)+st.bolts.length;
  return {st,schools,cfg,qm};
}

function drawAuraLayer(st,schools,qm,cx,base,fh,now,back,alMul,scMul){
  if(!schools.length)return;
  const sm=scMul||1;
  for(let i=0;i<st.parts.length;i++){
    const p=st.parts[i];
    if(p.back!==back)continue;
    const t=p.age/p.life,a=(t<0.18?t/0.18:1-(t-0.18)/0.82)*alMul;
    const px=cx+p.x*sm+Math.sin(p.age*p.freq+p.ph)*p.sway*sm,py=base+p.y*sm;
    if(p.isArt)drawAuraArtSprite(p.sch,px,py,p.sz*sm*(0.72+0.36*Math.sin(t*3.1416)),a*0.95,p.rot,p.fx,qm,now);
    else drawAuraSpark(p.sch,px,py,p.sz*sm*(1-t*0.4),a*0.9);
  }
  for(let i=0;i<st.gFx.length;i++){
    const g=st.gFx[i];
    if(g.back!==back)continue;
    const t=g.age/g.life,a=(t<0.2?t/0.2:1-(t-0.2)/0.8)*alMul;
    drawAuraArtSprite(g.sch,cx+g.x*sm,base+g.y*sm,g.sz*sm*(0.72+0.4*Math.sin(t*3.1416)),a*0.92,g.tilt,g.fx,qm,now);
  }
  if(st.orbs.length>0){
    const nO=Math.max(2,Math.round(st.orbs.length*qm));
    for(let i=0;i<nO;i++){
      const o=st.orbs[i],depth=Math.sin(o.ang);
      if((back&&depth>=0)||(!back&&depth<0))continue;
      const sch=auraPickSch(schools,o.si);
      const hN=sch==="T"?(0.35+0.15*Math.sin(now*2+o.seed)):o.hp;
      const rad=fh*sm*(0.42-(sch==="T"?0:hN*0.12));
      const ox=Math.cos(o.ang)*rad,oy=-fh*(0.14+hN*0.76)+depth*fh*0.055;
      const fade=sch==="T"?0.94:Math.sin(hN*3.1416);
      const dSc=0.78+0.34*((depth+1)*0.5);
      const sz=fh*0.26*sm*o.szm*dSc*(0.72+0.34*fade);
      const tilt=(sch==="N"||sch==="T"||sch==="pena")?Math.sin(now*3+o.seed)*0.45:-Math.sin(o.ang)*0.22;
      drawAuraArtSprite(sch,cx+ox,base+oy,sz,fade*0.95*alMul,tilt,sch==="W"?Math.cos(o.ang)<0:false,qm,now);
    }
  }
}

// Lista livre de efeitos (até AURA_FX_MAX por herói), editada no Estúdio:
// {k:efeito, p:"b" atrás | "g" chão | "f" frente, s:escala, a:opacidade, x,y (em alturas), r:giro em graus, m:espelhar, h:oculto}
const AURA_FX_MAX=10;
const AURA_LEGACY_GND={mao:1,raizes:1,gelo:1,magma:1,veneno:1,areia:1,selo_sagrado:1,circulo_necro:1,selo_trovao:1};
function drawFxItem(it,pass,x,base,cw,fh,now,cfg,alMul,seed){
  if(!it||!it.k||it.h)return;
  const p=it.p==="g"||it.p==="f"?it.p:"b";
  const vf=VIDEO_FX[it.k],lg=!vf&&AURA_LEGACY_GND[it.k];
  // atrás/chão: antes do sprite (os desenhos antigos de chão têm uma parte na frente dos pés)
  if(pass==="back"&&p==="f")return;
  if(pass==="front"&&p!=="f"&&!lg)return;
  const mul=(p==="g"?cfg.gndMul:cfg.bgMul)*(it.s!=null?it.s:1);
  if(mul<=0.01)return;
  const al=alMul*(it.a!=null?it.a:1);
  const ix=x+(it.x||0)*fh,ib=base+(it.y||0)*fh;
  const atFeet=p==="g"||lg,py=atFeet?ib:ib-fh*0.52;
  const r=(it.r||0)*0.0174533;
  ctx.save();
  if(r||it.m){ctx.translate(ix,py);if(r)ctx.rotate(r);if(it.m)ctx.scale(-1,1);ctx.translate(-ix,-py)}
  if(vf)drawVideoStripFx(vf,ix,ib,cw,fh,now,mul,al,seed,p==="g"?"gnd":"body");
  else if(lg){
    if(p==="f"){drawAuraGndLayer(it.k,ix,ib,cw,fh,now,mul,al,seed,false);drawAuraGndLayer(it.k,ix,ib,cw,fh,now,mul,al,seed,true)}
    else drawAuraGndLayer(it.k,ix,ib,cw,fh,now,mul,al,seed,pass==="front");
  }else drawAuraBgLayer(it.k,ix,ib,fh,now,mul,al,seed);
  ctx.restore();
}
function drawFxList(list,pass,x,base,cw,fh,now,cfg,alMul,seed,qm){
  const lim=Math.min(list.length,qm<=0.3?3:AURA_FX_MAX);
  for(let i=0;i<lim;i++)drawFxItem(list[i],pass,x,base,cw,fh,now,cfg,alMul,seed+i*0.37);
}

function resolveHeroFx(id,ur,c){
  const base=HERO_FX[id]||{bg:"",gnd:"",front:"escola"};
  const rk=auraTierKey(ur,c);
  const ov=base.byRar&&base.byRar[rk];
  return ov?Object.assign({},base,ov):base;
}

function drawUnitAuraBack(u,c,ur,x,base,cw,fh,now,ghost){
  if(!c||!CLEAN_ART[c.id]||u.minion||u.down)return;
  try{
    const fxRec=resolveHeroFx(c.id,ur,c);
    const{st,schools,cfg,qm}=stepUnitAura(u,c,ur,fh,now,fxRec);
    const alMul=ghost?0.75:1,seed=(u.col||0)*1.7+(u.r||0)*0.9;
    const bgS=fxRec.bgS||1,bgA=fxRec.bgA!=null?fxRec.bgA:1,bgX=(fxRec.bgX||0)*fh,bgY=(fxRec.bgY||0)*fh;
    const gndS=fxRec.gndS||1,gndA=fxRec.gndA!=null?fxRec.gndA:1,gndX=(fxRec.gndX||0)*fh,gndY=(fxRec.gndY||0)*fh;
    const frS=fxRec.frS||1,frA=fxRec.frA!=null?fxRec.frA:1,frX=(fxRec.frX||0)*fh,frY=(fxRec.frY||0)*fh;
    if(cfg.ring>0&&schools.length>0){
      drawAuraGroundRing(schools[0],x+gndX,base+gndY,cw,fh,cfg.ring>=2,now,alMul*frA);
      if(schools.length>1)drawAuraGroundRing(schools[1],x+gndX,base+gndY,cw*0.92,fh*0.92,false,now+1.1,alMul*frA);
    }
    if(cfg.halo>0&&schools.length>0){
      const c1=auraColOf(schools[0]),c2=schools.length>1?auraColOf(schools[1]):c1;
      const pulse=0.84+0.18*Math.sin(now*4+u.col);
      ctx.save();
      ctx.globalCompositeOperation=schools[0]==="S"?"source-over":"lighter";
      ctx.globalAlpha=cfg.halo*pulse*alMul*frA*(qm<=0.3?0.6:1);
      const rad=fh*frS*(cfg.ring>=2?0.7:0.54),hx=x+frX,gy=base+frY-fh*0.46;
      const gr=ctx.createRadialGradient(hx,gy,fh*0.04,hx,gy,rad);
      gr.addColorStop(0,c1);gr.addColorStop(0.55,c2+"55");gr.addColorStop(1,c1+"00");
      ctx.fillStyle=gr;ctx.beginPath();ctx.arc(hx,gy,rad,0,6.2832);ctx.fill();
      ctx.restore();
    }
    if(Array.isArray(fxRec.fx))drawFxList(fxRec.fx,"back",x,base,cw,fh,now,cfg,alMul,seed,qm);
    else{
    // Camada 1 (Fundo) e parte traseira da Camada 2 (Chão)
    if(fxRec.bg&&cfg.bgMul>0)drawAuraBgLayer(fxRec.bg,x+bgX,base+bgY,fh,now,cfg.bgMul*bgS,alMul*bgA,seed);
    if(fxRec.gnd&&cfg.gndMul>0)drawAuraGndLayer(fxRec.gnd,x+gndX,base+gndY,cw,fh,now,cfg.gndMul*gndS,alMul*gndA,seed,false);
    }
    // Camada 3 (parte traseira das partículas)
    drawAuraLayer(st,schools,qm,x+frX,base+frY,fh,now,true,alMul*frA,frS);
  }catch(e){if(typeof warnOnce==="function")warnOnce("aura_b","[forja] erro aura back: "+e.message)}
}

function drawUnitAuraFront(u,c,ur,x,base,cw,fh,now,ghost){
  if(!c||!CLEAN_ART[c.id]||u.minion||u.down||!u._aura)return;
  try{
    const fxRec=resolveHeroFx(c.id,ur,c);
    const st=u._aura,schools=auraSchoolsOf(c,fxRec.front),qm=auraQualityMul(),alMul=ghost?0.75:1;
    const cfg=AURA_CFG[st.rk]||AURA_CFG.C,seed=(u.col||0)*1.7+(u.r||0)*0.9;
    const gndS=fxRec.gndS||1,gndA=fxRec.gndA!=null?fxRec.gndA:1,gndX=(fxRec.gndX||0)*fh,gndY=(fxRec.gndY||0)*fh;
    const frS=fxRec.frS||1,frA=fxRec.frA!=null?fxRec.frA:1,frX=(fxRec.frX||0)*fh,frY=(fxRec.frY||0)*fh;
    if(Array.isArray(fxRec.fx))drawFxList(fxRec.fx,"front",x,base,cw,fh,now,cfg,alMul,seed,qm);
    else{
    // Parte frontal da Camada 2 (ex: mão esquelética / areia na frente dos pés)
    if(fxRec.gnd&&cfg.gndMul>0)drawAuraGndLayer(fxRec.gnd,x+gndX,base+gndY,cw,fh,now,cfg.gndMul*gndS,alMul*gndA,seed,true);
    // Sobreposição em vídeo na Camada 3 (quando selecionada)
    if(fxRec.front&&VIDEO_FX[fxRec.front]&&cfg.bgMul>0)drawVideoStripFx(VIDEO_FX[fxRec.front],x+frX,base+frY,cw,fh,now,cfg.bgMul*frS,alMul*frA,seed);
    }
    // Parte frontal da Camada 3 (partículas + órbitas + arcos)
    drawAuraLayer(st,schools,qm,x+frX,base+frY,fh,now,false,alMul*frA,frS);
    for(let i=0;i<st.bolts.length;i++){
      const b=st.bolts[i],t=b.age/b.life;
      if(b.kind){
        ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=(1-t)*alMul*frA;
        ctx.strokeStyle="#ffffff";ctx.lineWidth=Math.max(1.4,fh*0.02);
        ctx.beginPath();
        for(let k=0;k<b.pts.length;k++){const pt=b.pts[k];if(k===0)ctx.moveTo(x+frX+pt.x*frS,base+frY+pt.y*frS);else ctx.lineTo(x+frX+pt.x*frS,base+frY+pt.y*frS)}
        ctx.stroke();ctx.restore();
      }else{
        drawAuraSpark(b.sch,x+frX+b.x*frS,base+frY+b.y*frS,b.r*frS*(1-t*0.45),(1-t)*0.92*alMul*frA);
      }
    }
  }catch(e){if(typeof warnOnce==="function")warnOnce("aura_f","[forja] erro aura front: "+e.message)}
}
