/* ================= som e cenas de vídeo ================= */
let AC=null,master=null,muted=false,NB=null,musicDucked=false;const lastS={};
function getCfg(){if(!P.cfg||typeof P.cfg!=="object")P.cfg={godVid:"first",introVid:"first",musicVol:0.8,sfxVol:1,fxq:"alto",gyro:defaultGyro()};if(!["always","first","off"].includes(P.cfg.godVid))P.cfg.godVid="first";if(!["always","first","off"].includes(P.cfg.introVid))P.cfg.introVid="first";if(P.cfg.musicVol==null||isNaN(P.cfg.musicVol))P.cfg.musicVol=0.8;if(P.cfg.sfxVol==null||isNaN(P.cfg.sfxVol))P.cfg.sfxVol=1;if(!["alto","medio","baixo"].includes(P.cfg.fxq))P.cfg.fxq="alto";if(typeof P.cfg.gyro!=="boolean")P.cfg.gyro=defaultGyro();return P.cfg}
function applyAudioVol(){
  const cf=getCfg(),vol=Math.max(0,Math.min(1,cf.sfxVol)),mvol=Math.max(0,Math.min(1,cf.musicVol));
  if(window.AUDIO){
    window.AUDIO.setMuted(muted);
    window.AUDIO.setMusicVol(mvol);
    window.AUDIO.setSfxVol(vol);
  }else if(master&&AC){
    const duck=musicDucked?0.15:1;
    try{master.gain.setTargetAtTime(muted?0:0.3*vol*duck,AC.currentTime,0.05)}catch(e){master.gain.value=muted?0:0.3*vol*duck}
  }
  for(const vidId of["godVidEl","introVidEl"]){
    const ve=$(vidId);
    if(ve){ve.muted=!!muted;ve.volume=muted?0:vol}
  }
}
function startMenuMusic(){if(window.AUDIO)window.AUDIO.playMusic("m_menu",1.2)}
function stopMenuMusic(){}
function battleMusicId(){
  if(!G||!G.ph)return"m_menu";
  if(G.ph.mode==="boss")return"m_chefe";
  const th=G.ph.endless?BOSS_ORDER[Math.floor((Math.max(1,G.wave)-1)/5)%6]:G.ph.th;
  return window.AUDIO?window.AUDIO.musicForTheme(th):"m_floresta";
}
function duckMusic(on){
  musicDucked=!!on;
  if(window.AUDIO)window.AUDIO.duck(on,0.16);
  applyAudioVol();
}
function audioOn(){
  if(window.AUDIO){
    AC=window.AUDIO.unlock();
    master=window.AUDIO.getBus("sfx");
    applyAudioVol();
    return;
  }
  if(muted)return;
  try{
    if(!AC){const K=window.AudioContext||window.webkitAudioContext;if(!K)return;AC=new K();master=AC.createGain();master.gain.value=0.3*getCfg().sfxVol*(musicDucked?0.15:1);master.connect(AC.destination)}
    if(AC.state==="suspended")AC.resume().catch(()=>{});
  }catch(e){AC=null}
}
function tone(type,f1,f2,dur,vol,delay){
  const t=AC.currentTime+(delay||0),o=AC.createOscillator(),g=AC.createGain();
  o.type=type;o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+dur);
  g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+0.01);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+0.02);
}
function noise(dur,vol,freq,kind,delay){
  if(!NB){NB=AC.createBuffer(1,AC.sampleRate*0.5,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  const t=AC.currentTime+(delay||0),n=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();
  n.buffer=NB;f.type=kind||"bandpass";f.frequency.value=freq;
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  n.connect(f);f.connect(g);g.connect(master);n.start(t);n.stop(t+dur+0.02);
}
const GAP={barrier_hit:140,arrow:70,slash:70,fire:90,ice:80,bolt:80,venom:90,dark:90,holy:90,plain:90,death:60,ui_tap:60,ui_tab:60,card_flip:50,coin:40,chest_shake:70};
function sfx(k){
  if(!AC||muted||AC.state!=="running")return;
  const now=performance.now();if(now-(lastS[k]||0)<(GAP[k]||0))return;lastS[k]=now;
  if(window.AUDIO&&(k==="divine"||k==="rarity_s"||k==="rarity_l"||k==="roar"))window.AUDIO.duckPulse(k==="divine"?1600:950,0.22);
  if(sfxFilePlay(k))return; // arquivo em public/sfx/<k>.m4a tem prioridade (sfx-files.js)
  try{switch(k){
    case"barrier_hit":noise(0.08,0.22,700,"lowpass");tone("triangle",160,90,0.07,0.06);break;
    case"arrow":noise(0.09,0.25,2600);tone("triangle",900,500,0.06,0.08);break;
    case"slash":noise(0.07,0.3,1700);break;
    case"fire":noise(0.2,0.3,500,"lowpass");tone("sawtooth",190,80,0.18,0.07);break;
    case"ice":tone("sine",1700,2700,0.09,0.1);tone("triangle",1100,1500,0.07,0.06,0.03);break;
    case"bolt":tone("square",1100,180,0.08,0.07);noise(0.06,0.15,3500);break;
    case"venom":tone("sine",320,170,0.12,0.12);break;
    case"dark":tone("sine",210,110,0.18,0.14);break;
    case"holy":case"plain":tone("sine",700,1050,0.1,0.09);break;
    case"death":tone("square",230,70,0.12,0.06);noise(0.08,0.12,400,"lowpass");break;
    case"summon":tone("triangle",380,760,0.14,0.14);break;
    case"fuse":tone("sine",260,880,0.32,0.16);noise(0.25,0.08,3000);break;
    case"rarity_e":[440,554,659,880].forEach((f,i)=>tone("triangle",f,f*1.01,0.22,0.14,i*0.06));tone("sine",220,440,0.3,0.1);break;
    case"rarity_l":case"legend":[523,659,784,1047,1319,1568].forEach((f,i)=>tone("triangle",f,f*1.02,0.28,0.16,i*0.07));tone("sine",261,523,0.45,0.14);break;
    case"rarity_s":[698,880,1047,1397,1760,2093].forEach((f,i)=>tone("triangle",f,f*1.03,0.32,0.17,i*0.065));tone("sine",349,698,0.52,0.15);tone("sine",2093,2637,0.35,0.09,0.28);break;
    case"divine":tone("sawtooth",110,165,0.9,0.14);tone("sine",220,440,0.85,0.16,0.04);[440,554,659,880,1109,1319,1760,2217].forEach((f,i)=>tone("triangle",f,f*1.02,0.45,0.15,0.08+i*0.075));tone("sine",2637,3520,0.55,0.1,0.55);noise(0.4,0.14,2200);break;
    case"discover":[523,659,784,1047].forEach((f,i)=>tone("triangle",f,f,0.2,0.16,i*0.09));break;
    case"wave":tone("sawtooth",147,147,0.35,0.1);tone("sawtooth",196,196,0.5,0.1,0.28);break;
    case"clear":tone("triangle",659,659,0.12,0.13);tone("triangle",880,880,0.2,0.13,0.11);break;
    case"win":[523,659,784,1047,1319].forEach((f,i)=>tone("triangle",f,f,0.28,0.16,i*0.12));break;
    case"leak":tone("sine",120,45,0.35,0.35);noise(0.2,0.2,200,"lowpass");break;
    case"over":[392,330,262,196].forEach((f,i)=>tone("sawtooth",f,f*0.97,0.3,0.1,i*0.22));break;
    case"no":tone("square",160,120,0.1,0.06);break;
    case"meteor":noise(0.5,0.5,300,"lowpass");tone("sawtooth",400,50,0.45,0.2);break;
    case"roar":tone("sawtooth",110,70,0.5,0.22);tone("square",75,55,0.5,0.1);break;
    case"heal":tone("sine",520,780,0.15,0.05);break;
    case"buy":tone("triangle",880,1320,0.1,0.14);tone("sine",1320,1760,0.16,0.13,0.07);break;
    // interface (Etapa 2): sons de reserva até existirem os arquivos em public/sfx/
    case"ui_tap":tone("triangle",1200,900,0.04,0.05);break;
    case"ui_tab":tone("sine",660,990,0.06,0.06);break;
    case"chest_shake":noise(0.08,0.12,900);tone("square",90,70,0.06,0.04);break;
    case"chest_open":noise(0.35,0.22,1800);[392,523,659,784].forEach((f,i)=>tone("triangle",f,f*1.01,0.25,0.12,0.05+i*0.05));break;
    case"card_flip":noise(0.05,0.14,4000,"highpass");tone("triangle",1400,1800,0.05,0.04);break;
    case"gem":[1319,1760,2349].forEach((f,i)=>tone("sine",f,f*1.01,0.16,0.08,i*0.05));break; // reserva de public/sfx/gem.mp3
    case"coin":tone("triangle",1568,2093,0.07,0.07);tone("triangle",2093,2637,0.09,0.06,0.05);break;
    case"star":[784,1175].forEach((f,i)=>tone("triangle",f,f*1.02,0.18,0.12,i*0.06));break;
    case"lvup":[392,523,659,784,1047].forEach((f,i)=>tone("triangle",f,f,0.2,0.13,i*0.06));noise(0.3,0.08,5000,"highpass");break;
  }}catch(e){}
}
document.addEventListener("pointerup",audioOn);document.addEventListener("click",audioOn);
function toggleSound(){
  muted=!muted;
  $("bSound").setAttribute("aria-pressed",!muted);
  $("hSound").setAttribute("aria-pressed",!muted);
  const cs=$("cfgSound");if(cs){cs.setAttribute("aria-pressed",!muted);cs.textContent=muted?"Som: Mudo":"Som: Ligado"}
  if(muted){if(AC)AC.suspend().catch(()=>{})}else audioOn();
  applyAudioVol();
}
$("bSound").onclick=toggleSound;$("hSound").onclick=toggleSound;

