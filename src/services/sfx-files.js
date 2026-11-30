/* ================= efeitos sonoros em arquivo (GDD §10) ================= */
// Se o asset-manifest listar public/sfx/<chave>.(m4a|mp3|ogg|wav), sfx("<chave>") toca o arquivo.
// Se o arquivo faltar ou não decodificar, toca o som sintetizado de sempre (audio-sfx.js). Não há lista manual:
// basta pôr o arquivo em public/sfx/ com o nome da chave (ex.: public/sfx/chest_open.m4a) e rodar o build.
const SFX_FILE_GAIN=0.5;   // volume base dos arquivos (os sintetizados são baixos; ajuste aqui se ficar alto/baixo)
const SFX_FILE_VOL={};     // ajuste fino por chave, multiplica o base. Ex.: {ui_tap:0.6,chest_open:1.2}
const SFX_URL={},SFX_BUF={};let sfxListAsked=false,sfxFileWarned=false;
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
      .then(b=>{SFX_BUF[k]=b})
      .catch(()=>{SFX_BUF[k]=null;if(!sfxFileWarned){sfxFileWarned=true;console.warn("[sfx] arquivo não carregou, usando som sintetizado:",SFX_URL[k])}});
  }
}
// Chamada por sfx(): devolve true se tocou o arquivo
function sfxFilePlay(k){
  const b=SFX_BUF[k];if(!b||!AC||!master)return false;
  try{
    const s=AC.createBufferSource(),g=AC.createGain();
    s.buffer=b;g.gain.value=SFX_FILE_GAIN*(SFX_FILE_VOL[k]==null?1:SFX_FILE_VOL[k]);
    s.connect(g);g.connect(master);s.start();return true;
  }catch(e){return false}
}
document.addEventListener("pointerup",()=>{try{sfxFilesLoad()}catch(e){}});
try{sfxFilesList()}catch(e){}
