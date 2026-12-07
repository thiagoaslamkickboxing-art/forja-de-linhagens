/* ================= efeitos sonoros em arquivo (GDD §10) ================= */
// Se o asset-manifest listar public/sfx/<chave>.(m4a|mp3|ogg|wav), sfx("<chave>") toca o arquivo.
// Se o arquivo faltar ou não decodificar, toca o som sintetizado de sempre (audio-sfx.js).
// Basta pôr o arquivo em public/sfx/ com o nome da chave e rodar o build.
const SFX_FILE_GAIN=0.5;   // volume base dos arquivos
// Ajuste fino por chave (multiplica o base). Status e ataques mais baixos porque tocam muito.
const SFX_FILE_VOL={
  atk_fire:0.55,atk_ice:0.55,atk_light:0.55,atk_nature:0.55,atk_storm:0.5,atk_shadow:0.55,atk_melee:0.6,atk_arrow:0.6,
  fx_burn:0.4,fx_frost:0.4,fx_slow:0.4,fx_stun:0.45,fx_poison:0.4,fx_weaken:0.4,fx_knock:0.45,fx_crit:0.7,fx_exec:0.8,fx_mark:0.55,fx_buff:0.7,
  re_vapor:0.8,re_praga:0.8,re_estilhacar:0.8,re_eclipse:0.85,re_prisao:0.8,
  trap_set:0.5,trap_hit:0.6,minion_in:0.6,minion_out:0.5,prep_tick:0.6,click:0.6,wall_hit:0.8,hero_ko:0.8,
  // sons de interface do ElevenLabs (lote 2): ui_tab e star vieram baixos; win toca junto do jingle de vitória
  re_tornado:0.8,re_nevasca:0.8,re_magma:0.8,re_areia:0.8,fx_lift:0.45,fx_fract:0.45,barrier_up:0.75,barrier_down:0.6,
  ui_tap:0.7,ui_tab:3,gem:1.8,star:1.8,card_flip:0.7,coin:0.8,chest_shake:0.6,win:0.6
};
// Chaves antigas do jogo → arquivo novo (o jogo continua chamando sfx("fire") etc.)
const SFX_ALIAS={
  arrow:"atk_arrow",slash:"atk_melee",fire:"atk_fire",ice:"atk_ice",bolt:"atk_storm",venom:"atk_nature",dark:"atk_shadow",holy:"atk_light",plain:"atk_melee",
  fuse:"merge_t2",divine:"merge_god",discover:"discovery",wave:"wave_start",leak:"wall_hit",no:"deny",roar:"boss_in",heal:"fx_buff",
  barrier_hit:"fx_fract",ui_tap:"click",ui_tab:"click",card_flip:"rarity_c",buy:"coin",lvup:"levelup"
};
// Intervalo mínimo entre disparos iguais (ms) e limite de cópias simultâneas
const SFX_GAP={fx_burn:220,fx_frost:220,fx_slow:220,fx_stun:200,fx_poison:220,fx_weaken:250,fx_knock:200,fx_crit:90,fx_mark:250,fx_lift:220,fx_fract:220,barrier_up:120,barrier_down:150,barrier_hit:140,trap_set:150,trap_hit:90,prep_tick:300,click:50,wall_hit:120,hero_ko:150};
const SFX_MAX_INST=4;
// Sons grandes abaixam a música por um instante
const SFX_DUCK={merge_t3:900,merge_t4:1300,merge_god:1800,boss_in:1100,meteor:1000,rarity_l:1100,rarity_s:1400};
const SFX_URL={},SFX_BUF={},SFX_LAST={},SFX_LIVE={},SFX_OFF={};let sfxListAsked=false,sfxFileWarned=false;
// Silêncio no começo do arquivo (s): o som começa direto no ataque, sem atraso (corte até 10 ms antes)
function sfxLead(b){
  try{const d=b.getChannelData(0);let pk=0;for(let i=0;i<d.length;i++){const v=Math.abs(d[i]);if(v>pk)pk=v}
    const th=pk*0.03;let i=0;while(i<d.length&&Math.abs(d[i])<th)i++;return Math.max(0,i/b.sampleRate-0.01)}catch(e){return 0}
}
function sfxFilesList(){
  if(sfxListAsked||!window.ASSETS||!window.ASSETS.loadManifest)return;sfxListAsked=true;
  window.ASSETS.loadManifest().then(mf=>{
    if(!mf||!Array.isArray(mf.files))return;
    for(const f of mf.files){const m=/^sfx\/([\w-]+)\.(m4a|mp3|ogg|wav)$/i.exec(f.path||"");if(m&&!SFX_URL[m[1]])SFX_URL[m[1]]=f.path}
    sfxFilesLoad();
  }).catch(()=>{});
}
// Decodifica os arquivos listados (precisa do AudioContext, que só existe depois do 1º toque)
function sfxFilesLoad(){
  if(!AC)return;
  for(const k in SFX_URL){
    if(SFX_BUF[k]!==undefined)continue;SFX_BUF[k]=0; // 0 = carregando
    fetch(SFX_URL[k]).then(r=>r.ok?r.arrayBuffer():Promise.reject(r.status))
      .then(ab=>new Promise((ok,no)=>{const p=AC.decodeAudioData(ab,ok,no);if(p&&p.then)p.then(ok,no)}))
      .then(b=>{SFX_OFF[k]=sfxLead(b);SFX_BUF[k]=b})
      .catch(()=>{SFX_BUF[k]=null;if(!sfxFileWarned){sfxFileWarned=true;console.warn("[sfx] arquivo não carregou, usando som sintetizado:",SFX_URL[k])}});
  }
}
// Chamada por sfx(): devolve true se tocou o arquivo (ou se o disparo foi descartado de propósito)
function sfxFilePlay(k0){
  const k=SFX_BUF[k0]?k0:(SFX_ALIAS[k0]||k0);
  const b=SFX_BUF[k];if(!b||!AC||!master)return false;
  const now=performance.now();
  if(SFX_GAP[k]&&now-(SFX_LAST[k]||0)<SFX_GAP[k])return true;
  if((SFX_LIVE[k]||0)>=SFX_MAX_INST)return true;
  SFX_LAST[k]=now;
  try{
    const s=AC.createBufferSource(),g=AC.createGain();
    s.buffer=b;
    s.playbackRate.value=1+(Math.random()*0.12-0.06);                       // variação de tom ±6%
    g.gain.value=SFX_FILE_GAIN*(SFX_FILE_VOL[k]==null?1:SFX_FILE_VOL[k])*(0.9+Math.random()*0.2); // volume ±10%
    s.connect(g);g.connect(master);
    SFX_LIVE[k]=(SFX_LIVE[k]||0)+1;s.onended=()=>{SFX_LIVE[k]=Math.max(0,(SFX_LIVE[k]||1)-1)};
    s.start(0,SFX_OFF[k]||0);
    if(SFX_DUCK[k]&&window.AUDIO&&window.AUDIO.duckPulse)window.AUDIO.duckPulse(SFX_DUCK[k],0.3);
    return true;
  }catch(e){return false}
}
document.addEventListener("pointerup",()=>{try{sfxFilesLoad()}catch(e){}});
try{sfxFilesList()}catch(e){}
