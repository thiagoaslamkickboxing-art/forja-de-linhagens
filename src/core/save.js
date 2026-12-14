const LS_META="forja-save-meta",LS_BACKUP="backup_save",LS_INTRO="forja-intro-seen",LS_LOGOUT="forja-logged-out";
let hadExistingLocalSave=false;
try{hadExistingLocalSave=!!localStorage.getItem(LS)}catch(e){}
let localUpdatedAtMs=0,cloudDirty=false,cloudSyncTimer=0,cloudSyncing=false,cloudState="off",lastCloudSyncMs=0;
try{const mt=JSON.parse(localStorage.getItem(LS_META)||"null");if(mt&&mt.updatedAtMs)localUpdatedAtMs=Number(mt.updatedAtMs)||0}catch(e){}
function makeBlankP(){
  return{v:SAVE_VER,legacySchools:[],xp:0,stars:{},rChests:{},chal:{medals:{},dailyDay:0,weeklyWk:0,weeklyStep:0,weeklyHp:100,weeklyDone:0,puzzles:{},bossWk:0,bossWkGot:{},bossBest:{},oneHpDay:0,speedTop:[]},found:{},foundR:{},bestRar:{},best:0,coins:0,gems:0,bosses:{},heroes:{},deck:[],decks:[{name:"Deck 1",cards:[]},{name:"Deck 2",cards:[]},{name:"Deck 3",cards:[]}],activeDeck:0,chests:{m:0,p:0,o:0,l:0},altar:[],altarLast:0,altarWait:null,bag:null,legCtr:0,devSeed:0,nick:"",devUsed:0,arch:{own:{F:{lv:1,xp:0}},sel:"F"},esc:null,cid:makeBlankCid(),tut:0,gd:{},pity:0,pityL:0,q:null,wq:null,cal:{step:0,last:0,cycles:0},st:{},ach:{},shop:null,codes:[],cfg:{godVid:"first",introVid:"first",sfxVol:1,fxq:"alto"}};
}
function resetToFreshSave(backupReason){
  if(backupReason&&Object.keys(P.heroes||{}).length)saveBackup(P,backupReason);
  P=makeBlankP();
  ensureStart();
  try{localStorage.setItem(LS,JSON.stringify(P))}catch(e){}
  saveMeta(Date.now(),"");
  cloudDirty=true;
  if(typeof syncCfgUI==="function")syncCfgUI();
  if(typeof updateTitleUserUI==="function")updateTitleUserUI();
  if(document.body.classList.contains("home")&&typeof renderHome==="function")renderHome();
}
function saveMeta(ms,uid){
  localUpdatedAtMs=ms||Date.now();
  try{localStorage.setItem(LS_META,JSON.stringify({updatedAtMs:localUpdatedAtMs,uid:uid||""}))}catch(e){}
}
function totalStarsOf(sv){
  if(!sv||!sv.stars)return 0;
  let tot=0;
  for(let r=0;r<REALMS.length;r++)for(let s=1;s<=10;s++){
    const a=Number(sv.stars[r+"-"+s])||0,b=Number(sv.stars[r+"-"+s+"-h"])||0;
    tot+=Math.max(a,b);
  }
  return tot;
}
function lvlOfXp(xpVal){let l=1,x=Math.max(0,Number(xpVal)||0);while(x>=25*l*(l+1))l++;return l}
function fmtDateBR(ms){
  if(!ms)return"Sem data";
  try{return new Date(ms).toLocaleString("pt-BR",{day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit"})}catch(e){return String(ms)}
}
function saveSummary(sv,ms){
  const lv=lvlOfXp(sv&&sv.xp),st=totalStarsOf(sv),hs=sv&&sv.heroes?Object.keys(sv.heroes).length:0;
  return{lv,st,hs,date:fmtDateBR(ms)};
}
function saveBackup(dataObj,reason){
  if(!dataObj||typeof dataObj!=="object")return;
  try{
    localStorage.setItem(LS_BACKUP,JSON.stringify({savedAt:Date.now(),reason:reason||"substituicao",data:JSON.parse(JSON.stringify(dataObj))}));
  }catch(e){}
}
function getBackup(){
  try{const b=JSON.parse(localStorage.getItem(LS_BACKUP)||"null");return b&&b.data?b:null}catch(e){return null}
}
function replaceLocalSave(newData,ms,backupReason){
  if(backupReason)saveBackup(P,backupReason);
  P=makeBlankP();
  mergeP(newData);
  ensureStart();
  // save trazido da nuvem: o que veio já foi revelado no outro aparelho (sem pacotinho gigante aqui)
  try{if(typeof grimMarkSeen==="function"){grimMarkSeen(grimKnownKeys());grimBtnN=-1}}catch(e){}
  try{localStorage.setItem(LS,JSON.stringify(P))}catch(e){}
  saveMeta(ms||Date.now(),window.CLOUD&&window.CLOUD.getUser()?window.CLOUD.getUser().uid:"");
  if(typeof syncCfgUI==="function")syncCfgUI();
  if(typeof updateTitleUserUI==="function")updateTitleUserUI();
  if(document.body.classList.contains("home")&&typeof renderHome==="function")renderHome();
}
function setCloudBadge(state){
  cloudState=state;
  const txt=state==="ok"?"☁✓":state==="sync"?"☁⟳":"☁✕";
  const tip=state==="ok"?"Salvo na nuvem":state==="sync"?"Sincronizando com a nuvem...":"Offline (salvo neste aparelho)";
  for(const id of["tmCloud","hCloud"]){
    const el=$(id);if(!el)continue;
    el.textContent=txt;el.title=tip;
    el.classList.remove("ok","sync","off");
    el.classList.add(state);
  }
  const si=$("acctSyncInfo");
  if(si){
    si.textContent="Nuvem: "+(state==="ok"?"Sincronizado"+(lastCloudSyncMs?" ("+fmtDateBR(lastCloudSyncMs)+")":""):state==="sync"?"Sincronizando...":"Offline / aguardando conexão");
  }
}
function scheduleCloudSync(delayMs){
  clearTimeout(cloudSyncTimer);
  cloudSyncTimer=setTimeout(()=>{syncCloudNow()},delayMs||450);
}
async function syncCloudNow(force){
  if(!force&&!cloudDirty)return false;
  const cl=window.CLOUD;
  if(!cl||!cl.available||!navigator.onLine){setCloudBadge("off");return false}
  const u=cl.getUser();
  if(!u){setCloudBadge("off");return false}
  if(cloudSyncing){cloudDirty=true;return false}
  cloudSyncing=true;cloudDirty=false;
  setCloudBadge("sync");
  try{
    const ts=localUpdatedAtMs||Date.now();
    await cl.saveCloud(u.uid,P,ts);
    lastCloudSyncMs=Date.now();
    saveMeta(ts,u.uid);
    setCloudBadge("ok");
    if(typeof rankAfterSync==="function")rankAfterSync();
    return true;
  }catch(e){
    cloudDirty=true;
    setCloudBadge("off");
    return false;
  }finally{
    cloudSyncing=false;
  }
}
function persist(syncNow){
  try{localStorage.setItem(LS,JSON.stringify(P))}catch(e){}
  const uid=window.CLOUD&&window.CLOUD.getUser()?window.CLOUD.getUser().uid:"";
  saveMeta(Date.now(),uid);
  cloudDirty=true;
  if(syncNow)scheduleCloudSync(450);
}
try{mergeP(JSON.parse(localStorage.getItem(LS)||"null"))}catch(e){}
ensureStart();
if(hadExistingLocalSave&&!localUpdatedAtMs)saveMeta(Date.now(),"");
// Sincronização periódica a cada 60 s se houver mudança (nunca a cada frame)
setInterval(()=>{if(cloudDirty)syncCloudNow(false)},60000);
window.addEventListener("online",()=>{if(cloudDirty||cloudState==="off")syncCloudNow(true)});
window.addEventListener("offline",()=>{setCloudBadge("off")});
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden"&&cloudDirty)syncCloudNow(false)});
const need=l=>25*(l-1)*l;                       // XP acumulado para chegar ao nível l
function plvl(){let l=1;while(P.xp>=need(l+1))l++;return l}
// Maestria (07/12/2026): o nível do jogador não dá mais dano nem vida (era +4%/nível). Fica 0 para textos antigos.
const dmgBonus=()=>0;
// Recompensa por nível (PLV_REWARD em src/data/mastery.js). Paga os níveis acima de P.plvRew; sem retroativo (migração v11).
function plvlNextRew(){const l=plvl()+1;return"+"+PLV_REWARD.gems+" gemas"+(l%PLV_REWARD.goldEvery===0?" + "+CHESTS.o.n:l%PLV_REWARD.silverEvery===0?" + "+CHESTS.p.n:"")}
function plvlReward(){
  const lv=plvl();if(P.plvRew==null){P.plvRew=lv;return""} // save restaurado sem o campo: sem retroativo
  const from=Math.max(1,Math.floor(Number(P.plvRew)||0));
  if(lv<=from){P.plvRew=from;return""}
  let gems=0;const ch=[];
  for(let l=from+1;l<=lv;l++){gems+=PLV_REWARD.gems;if(l%PLV_REWARD.goldEvery===0)ch.push("o");else if(l%PLV_REWARD.silverEvery===0)ch.push("p")}
  P.gems+=gems;for(const k of ch)grantChest(k);P.plvRew=lv;
  return" Recompensa: +"+gems+" gemas"+(ch.length?" · "+ch.map(k=>CHESTS[k].n).join(", "):"")+".";
}
function unlocksAt(l){
  const out=[];
  for(const t in FUSE_LV)if(FUSE_LV[t]===l)out.push("fusão de nível "+t);
  return out;
}

