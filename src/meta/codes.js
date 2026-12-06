const CODES=[
  {hash:"e8b414fd9df746b943521b5c0806aab60875a18974611713ba72a22d5c6e24a6",reward:{coins:500,gems:50},reuse:false},
  {hash:"4a12dd636d33d33ab2a5d1c1e6988bbe0b36ee7bb8e633022afdf77efb28d622",reward:{chests:{o:1}},reuse:false},
  {hash:"c4209537e9b55fd5cb1eb544ac7345d8212b09b439ba19b99890e103b36031f9",reward:{chests:{l:1}},reuse:false},
  {hash:"90e467fbd9f21e5ace8fe1450a8847b2e8200cf4c799cd9a85a656d8e5cfeeec",reward:{coins:1000,gems:1000},reuse:true},
  {hash:"62e0f844e80e8278dc54a64b8cdb1aff82c50a3f5f729bea9fb247593f61efb7",reward:{testGod:"auto"},reuse:true},
  {hash:"47cf3b8de5edbae16dcea6ac28613dce746e87aab0e0a0ee7f4c213406ee9189",reward:{testGod:"drag"},reuse:true},
  {hash:"86f363a737be32707efc93aa1bf380138807372b3d02e98fdecf70041d5116c5",reward:{shopReroll:true},reuse:true}, // desenvolvedor: renova a loja e a Escola da Semana como se fosse uma semana nova
  {hash:"0effa7331de3e5e3ba2b868c1618dcdae11c9483f93150508c3ded8a5d677e13",reward:{coins:99999,gems:99999},reuse:false}, // desenvolvedor: 99999 moedas e gemas, uma vez por save
  {hash:"93409d8211b54aacd3e0006f6f96d8686e5f6909e7f3f8b6001e4ad0d9972158",reward:{maxCur:true},reuse:true},  // desenvolvedor: moedas e gemas no máximo
  {hash:"5c324f368e2ea9a95f2ea712f944bc6e70742cb704e911106faf31a43828b24f",reward:{unlockAll:true},reuse:true}, // desenvolvedor: tudo liberado (guarda cópia do save antes)
  {hash:"1e2b8c87125a30365add112c7ed3fca1a1b8d674bb22045f275501c185e1f7e1",reward:{restoreSave:true},reuse:true}, // desenvolvedor: volta o save guardado antes do "tudo liberado"
  {hash:"04418efe3a3d721d98dacf0e3811621602db6ac31aec06d5ede660dc057c3a87",reward:{pvpTest:true},reuse:true} // desenvolvedor: liga o PvP de teste (localStorage, fora do save)
];
const DEV_MAX_CUR=9999999,DEV_BACKUP_KEY="forja-progresso-v2-backup-dev";
// Guarda o save atual uma única vez (não sobrescreve um backup que já existe: aplicar duas vezes não perde o original)
function devBackupSave(){
  try{if(!localStorage.getItem(DEV_BACKUP_KEY))localStorage.setItem(DEV_BACKUP_KEY,JSON.stringify(P));return true}catch(e){console.warn("Backup do save falhou",e);return false}
}
function devUnlockAll(){
  P.devUsed=1; // fora do ranking (meta/ranking.js apaga o resumo publicado)
  for(let r=0;r<REALMS.length;r++)for(let s=1;s<=10;s++){
    const k=stageKey(r,s,false),kh=stageKey(r,s,true);
    P.stars[k]=3;P.stars[kh]=3;
  }
  for(const id of BASES){
    const h=P.heroes[id]||(P.heroes[id]={lv:1,cards:0});
    h.lv=10;h.cards=Math.max(0,h.cards||0);updateBestRar(id,C[id].rar);
  }
  for(const id of ORDER){
    const c=C[id];if(c.tier===1)continue;
    P.found[id]=1;const o=P.foundR[id]||(P.foundR[id]={});
    if(c.tier===5)o.D=1;else{for(const r of RAR_ORD)o[r]=1;updateBestRar(id,"S")}
  }
  P.coins=Math.max(P.coins,DEV_MAX_CUR);P.gems=Math.max(P.gems,DEV_MAX_CUR);
}
let testGodIdx=0;
const TEST_GOD_PAIRS={
  solD:["serafim","fenixI"],
  infernoD:["dragao","vulcano"],
  invernoD:["glacial","valqC"],
  gaiaD:["vida","arvoreS"],
  trovaoD:["trovao","hidra"],
  abismoD:["abismo","inferno"],
  ventosD:["roc","wyrm"],       // Fase B: WW/GW → ventosD (?god=ventosD)
  terraD:["behemoth","senhorObs"] // Fase B: TT → terraD (?god=terraD)
};
window.testGod=function(id,resetFirst){
  const isDrag=id==="drag";
  const gid=(!isDrag&&id&&TEST_GOD_PAIRS[id])?id:GODS[(testGodIdx++)%GODS.length];
  const pair=TEST_GOD_PAIRS[gid];
  if(resetFirst){delete P.found[gid];if(P.foundR)delete P.foundR[gid]}
  $("codes").classList.remove("on");
  $("grim").classList.remove("on");
  startPhase({r:0,s:1,hard:false,endless:false});
  G.testGod=true; // teste: a fusão não registra descoberta, missão nem libera Deuses (ver fuse)
  G.units=[];G.traps=[];
  const a=addUnit(pair[0],1,0,"L",1.5);
  const b=addUnit(pair[1],2,0,"L",1.5);
  if(isDrag){toast("Arraste para testar!","Arraste um nível 4 Lendário sobre o outro.");return}
  fuse(a,b);
};
function sha256Fb(str){
  const b=new TextEncoder().encode(str),len=b.length,bitLen=len*8,tot=((len+9+63)&~63);
  const m=new Uint8Array(tot);m.set(b);m[len]=0x80;
  const dv=new DataView(m.buffer);dv.setUint32(tot-4,bitLen>>>0,false);dv.setUint32(tot-8,Math.floor(bitLen/4294967296),false);
  const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
  let H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
  const R=(x,n)=>(x>>>n)|(x<<(32-n)),W=new Uint32Array(64);
  for(let o=0;o<tot;o+=64){
    for(let i=0;i<16;i++)W[i]=dv.getUint32(o+i*4,false);
    for(let i=16;i<64;i++)W[i]=(W[i-16]+(R(W[i-15],7)^R(W[i-15],18)^(W[i-15]>>>3))+W[i-7]+(R(W[i-2],17)^R(W[i-2],19)^(W[i-2]>>>10)))>>>0;
    let[a,b2,c,d,e,f,g,h]=H;
    for(let i=0;i<64;i++){
      const t1=(h+(R(e,6)^R(e,11)^R(e,25))+((e&f)^(~e&g))+K[i]+W[i])>>>0;
      const t2=((R(a,2)^R(a,13)^R(a,22))+((a&b2)^(a&c)^(b2&c)))>>>0;
      h=g;g=f;f=e;e=(d+t1)>>>0;d=c;c=b2;b2=a;a=(t1+t2)>>>0;
    }
    H=[(H[0]+a)>>>0,(H[1]+b2)>>>0,(H[2]+c)>>>0,(H[3]+d)>>>0,(H[4]+e)>>>0,(H[5]+f)>>>0,(H[6]+g)>>>0,(H[7]+h)>>>0];
  }
  return H.map(v=>v.toString(16).padStart(8,"0")).join("");
}
async function sha256Hex(str){
  if(window.crypto&&crypto.subtle){
    try{const buf=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(str));return Array.from(new Uint8Array(buf),x=>x.toString(16).padStart(2,"0")).join("")}catch(e){}
  }
  return sha256Fb(str);
}
async function redeemCode(){
  const inp=$("cIn"),res=$("cRes"),raw=inp.value.trim().toUpperCase();
  res.textContent="";
  if(!raw){const b=document.createElement("div");b.className="cBox err";b.textContent="Código inválido";res.appendChild(b);sfx("no");return}
  const h=await sha256Hex(raw),entry=CODES.find(x=>x.hash===h);
  if(!entry){const b=document.createElement("div");b.className="cBox err";b.textContent="Código inválido";res.appendChild(b);sfx("no");return}
  if(!entry.reuse&&P.codes.includes(h)){const b=document.createElement("div");b.className="cBox err";b.textContent="Código já resgatado";res.appendChild(b);sfx("no");return}
  if(!entry.reuse)P.codes.push(h);
  const rw=entry.reward;
  if(rw.testGod){
    inp.value="";
    if(rw.testGod==="drag")window.testGod("drag",false);
    else window.testGod(null,false);
    return;
  }
  const box=document.createElement("div"),tit=document.createElement("div"),its=document.createElement("div");
  box.className="cBox ok";tit.className="ctit";tit.textContent="Código resgatado!";its.className="citems";
  if(rw.shopReroll){
    P.devSeed=(Math.max(0,Math.floor(Number(P.devSeed)||0)))+1;
    P.shop={day:today(),ref:0,bought:{}};
    if(typeof weekSchoolReset==="function")weekSchoolReset();
    const ws=weekSchool(),it=document.createElement("div");it.className="cit";
    it.textContent="Loja renovada como em uma semana nova"+(ws?" · Escola da Semana: "+SCH[ws].n:"")+".";its.appendChild(it);
    box.append(tit,its);res.appendChild(box);inp.value="";persist();sfx("win");renderHome();return;
  }
  if(rw.pvpTest){
    try{localStorage.setItem(PVP_FLAG,"1")}catch(e){}
    inp.value="";sfx("win");toast("PvP de teste ligado","Toque na Fenda Sem Fim para escolher o modo");openPvpMenu();return;
  }
  if(rw.restoreSave){
    let raw=null;try{raw=localStorage.getItem(DEV_BACKUP_KEY)}catch(e){}
    if(!raw){const b=document.createElement("div");b.className="cBox err";b.textContent="Nenhum save guardado";res.appendChild(b);sfx("no");return}
    try{localStorage.setItem(LS,raw);localStorage.removeItem(DEV_BACKUP_KEY)}catch(e){}
    try{const s=JSON.parse(raw);for(const k of Object.keys(P))delete P[k];Object.assign(P,s);P.v=SAVE_VER}catch(e){console.warn("Restaurar save falhou",e)}
    persist(true);toast("Save restaurado","Recarregando…");setTimeout(()=>location.reload(),2500);return;
  }
  if(rw.unlockAll){
    const bk=devBackupSave();devUnlockAll();
    const it=document.createElement("div");it.className="cit";
    it.textContent="Tudo liberado: reinos com 3 estrelas (normal e difícil), heróis de nível 1 no nível 10, todas as fusões e raridades, Deuses, "+DEV_MAX_CUR+" moedas e gemas."+(bk?" Seu save anterior foi guardado neste aparelho.":"");
    its.appendChild(it);box.append(tit,its);res.appendChild(box);inp.value="";persist(true);sfx("win");renderHome();return;
  }
  if(rw.maxCur){
    P.coins=Math.max(P.coins,DEV_MAX_CUR);P.gems=Math.max(P.gems,DEV_MAX_CUR);
    const it=document.createElement("div");it.className="cit";it.style.color="var(--gold)";it.append(curIco("c"),DEV_MAX_CUR+" moedas e gemas");its.appendChild(it);
    box.append(tit,its);res.appendChild(box);inp.value="";persist();sfx("win");renderHome();return;
  }
  if(rw.coins){P.coins+=rw.coins;const it=document.createElement("div");it.className="cit";it.style.color="var(--gold)";it.append(curIco("c"),"+"+rw.coins+" moedas");its.appendChild(it)}
  if(rw.gems){P.gems+=rw.gems;const it=document.createElement("div");it.className="cit";it.style.color="#d79bff";it.append(curIco("g"),"+"+rw.gems+" gemas");its.appendChild(it)}
  if(rw.chests)for(const k in rw.chests){const n=rw.chests[k];if(CHESTS[k]&&n>0){P.chests[k]=(P.chests[k]||0)+n;const it=document.createElement("div");it.className="cit";it.append(drawChest(k,22),"+"+n+" "+CHESTS[k].n);its.appendChild(it)}}
  box.append(tit,its);res.appendChild(box);
  inp.value="";persist();sfx("win");renderHome();
}
$("hCodes").onclick=()=>{$("cIn").value="";$("cRes").textContent="";$("codes").classList.add("on");setTimeout(()=>$("cIn").focus(),50)};
$("cClose").onclick=()=>$("codes").classList.remove("on");
$("codes").onclick=e=>{if(e.target===$("codes"))$("codes").classList.remove("on")};
$("cGo").onclick=()=>redeemCode();
$("cIn").addEventListener("keydown",e=>{if(e.key==="Enter")redeemCode()});
