/* ================= Cidadela da Partilha: lógica de obras (meta, fora da batalha) ================= */
function cidState(){
  if(!P.cid||typeof P.cid!=="object")P.cid=makeBlankCid();
  if(!P.cid.b||typeof P.cid.b!=="object")P.cid.b={};
  for(const id of CID_ORDER){
    const v=Math.floor(Number(P.cid.b[id])||1);
    P.cid.b[id]=Math.max(1,Math.min(4,v));
  }
  if(!P.cid.n||typeof P.cid.n!=="object")P.cid.n={diario:0,semanal:0};
  P.cid.n.diario=Math.max(0,Math.floor(Number(P.cid.n.diario)||0));
  P.cid.n.semanal=Math.max(0,Math.floor(Number(P.cid.n.semanal)||0));
  if(P.cid.obra&&(!CID_B[P.cid.obra.id]||!(P.cid.obra.to>=2&&P.cid.obra.to<=4)||!(Number(P.cid.obra.end)>0)))P.cid.obra=null;
  return P.cid;
}
function cidStage(id){return(cidState().b[id]||1)}
function cidWallStage(){return cidStage("muralha")}
function cidSanStage(s){
  const p=typeof schAffinPct==="function"?schAffinPct(s):0;
  let st=1;
  if(typeof AFFIN!=="undefined"&&Array.isArray(AFFIN)){
    for(let i=0;i<Math.min(3,AFFIN.length);i++){
      if(p>=AFFIN[i][0]-1e-9)st=i+2;
    }
  }
  return st;
}
function cidDevOn(){
  try{
    if(typeof P!=="undefined"&&P&&Number(P.devUsed))return true;
    if(typeof pvpOn==="function"&&pvpOn())return true;
    if(typeof DEV_BACKUP_KEY!=="undefined"&&localStorage.getItem(DEV_BACKUP_KEY))return true;
  }catch(e){}
  return false;
}
function cidLockReason(id){
  const b=CID_B[id];if(!b)return"Indisponível";
  // (15/12/2026) Antes chamava challengesUnlocked(), que não existe: os prédios de Desafio nunca ficavam bloqueados.
  if(id==="coliseu"){
    // Na Fase 2 o Coliseu é só a Escalada, que libera ao vencer o chefe do Reino 2 (escUnlocked, src/data/escalada.js)
    if(typeof escUnlocked==="function"&&!escUnlocked())return"Vença o chefe do Reino 2";
  }
  if(id==="torre"||id==="treino"||id==="jaula"||id==="arauto"){
    // Desafios liberam ao concluir o Reino 1 (renderChallenges usa realmDone(0))
    if(typeof realmDone==="function"&&!realmDone(0))return"Conclua o Reino 1 (Fase 10)";
  }
  return"";
}
function cidUnlocked(id){return !cidLockReason(id)}

function cidReqProgress(b,val){
  const req=b.req||{kind:"plvl"};
  let cur=0,lbl="";
  if(req.kind==="heroesLv"){
    const lv=req.lv||5;
    cur=Object.values(P.heroes||{}).filter(h=>h&&(h.lv||1)>=lv).length;
    lbl="heróis no nível "+lv+"+";
  }else if(req.kind==="foundVer"){
    cur=typeof foundVerCount==="function"?foundVerCount():Object.keys(P.found||{}).length;
    lbl="versões descobertas";
  }else if(req.kind==="archs"){
    // archOwned (src/data/architects.js): o Arquiteto é do jogador quando a escola dele está liberada
    cur=typeof archOwned==="function"&&typeof ARCH!=="undefined"?Object.keys(ARCH).filter(archOwned).length:(P.arch&&P.arch.own?Object.keys(P.arch.own).length:1);
    lbl="Arquitetos liberados";
  }else if(req.kind==="plvl"){
    cur=typeof plvl==="function"?plvl():1;
    lbl="nível do jogador";
  }else if(req.kind==="escLg"){
    cur=typeof escState==="function"?(escState().maxLg||1):1;
    lbl="melhor liga da Escalada";
  }else if(req.kind==="semanal"){
    cur=cidState().n.semanal||0;
    lbl="semanais completos";
  }else if(req.kind==="treino"){
    const ch=typeof ensureChalState==="function"?ensureChalState():(P.chal||{});
    const pz=Object.keys(ch.puzzles||{}).length;
    const med=["loan","onehp","speed"].reduce((s,k)=>s+(Number((ch.medals||{})[k])||0),0);
    cur=pz+med;
    lbl="provas de treino";
  }else if(req.kind==="bosses"){
    const ch=typeof ensureChalState==="function"?ensureChalState():(P.chal||{});
    cur=Object.keys(ch.bossBest||{}).length;
    lbl="chefes vencidos";
  }else if(req.kind==="diario"){
    cur=cidState().n.diario||0;
    lbl="desafios diários";
  }else if(req.kind==="maxHeroLv"){
    cur=Object.values(P.heroes||{}).reduce((m,h)=>Math.max(m,(h&&h.lv)||1),1);
    lbl="nível do maior herói";
  }else if(req.kind==="stars"){
    cur=typeof totalStarsOf==="function"?totalStarsOf(P):0;
    lbl="estrelas da campanha";
  }
  const need=Number(val)||0;
  return{cur,need,ok:need<=0||cur>=need,text:need>0?(cur+"/"+need+" "+lbl):""};
}

function cidNextInfo(id){
  const b=CID_B[id];if(!b)return null;
  const st=cidStage(id);
  if(st>=4)return null;
  const idx=st-1; // 0->st2, 1->st3, 2->st4
  const rawCost=b.cost[idx],rawMin=b.minutes[idx],rawChest=b.chest[idx],rawReq=b.req&&b.req.vals?b.req.vals[idx]:null;
  const isCalibrated=(rawCost!=null&&rawMin!=null&&rawChest!=null);
  if(!isCalibrated){
    if(cidDevOn()){
      return{id,to:st+1,cost:CID_DEV.cost,minutes:CID_DEV.minutes,chest:CID_DEV.chest,reqOk:true,reqText:"Modo dev (teste)",comingSoon:false,dev:true};
    }
    return{id,to:st+1,cost:null,minutes:null,chest:null,reqOk:false,reqText:"Em breve",comingSoon:true,dev:false};
  }
  const rp=cidReqProgress(b,rawReq);
  return{id,to:st+1,cost:rawCost,minutes:rawMin,chest:rawChest,reqOk:rp.ok,reqText:rp.text,comingSoon:false,dev:false};
}

let cidPendingDone=null;
function cidTick(now){
  now=now||Date.now();
  const cs=cidState(),ob=cs.obra;
  if(!ob)return null;
  const maxMin=Math.max(60,(Number(ob.minutes)||60)*2);
  if(ob.end>now+maxMin*60000)ob.end=now+maxMin*60000; // proteção contra relógio atrasado
  if(ob.end>now)return null;
  const id=ob.id,to=Math.max(2,Math.min(4,Math.floor(Number(ob.to)||2)));
  const chest=ob.chest&&CHESTS[ob.chest]?ob.chest:null;
  cs.b[id]=Math.max(cs.b[id]||1,to);
  cs.obra=null;
  const chestRes=chest&&typeof grantChest==="function"?grantChest(chest):null;
  const res={id,to,chest,chestRes};
  cidPendingDone=res;
  if(typeof persist==="function")persist(true);
  return res;
}

function cidConsumeDone(){
  const r=cidPendingDone;cidPendingDone=null;return r;
}

function cidStart(id){
  cidTick();
  const cs=cidState();
  if(!cidUnlocked(id))return{ok:false,err:cidLockReason(id)||"Prédio bloqueado."};
  if(cs.obra)return{ok:false,err:"Já há uma obra em andamento ("+(CID_B[cs.obra.id]?CID_B[cs.obra.id].n:cs.obra.id)+")."};
  const nx=cidNextInfo(id);
  if(!nx)return{ok:false,err:"Prédio já está no estágio máximo."};
  if(nx.comingSoon)return{ok:false,err:"Em breve."};
  if(!nx.reqOk)return{ok:false,err:"Requisito pendente: "+nx.reqText+"."};
  if(P.coins<nx.cost)return{ok:false,err:"Faltam moedas ("+nx.cost+")."};
  P.coins-=nx.cost;
  cs.obra={id,to:nx.to,end:Date.now()+nx.minutes*60000,minutes:nx.minutes,chest:nx.chest};
  if(typeof persist==="function")persist(true);
  return{ok:true,obra:cs.obra};
}

function cidSpeedup(min){
  cidTick();
  const ob=cidState().obra;
  if(!ob||!(min>0))return false;
  ob.end=Math.max(Date.now(),ob.end-min*60000);
  cidTick();
  return true;
}

function cidSkipCost(){
  const ob=cidState().obra;
  if(!ob)return 0;
  const left=Math.max(0,ob.end-Date.now());
  if(left<=0)return 0;
  return Math.max(1,Math.ceil(left/60000*CID_GEM_PER_MIN));
}

function cidFinishNow(){
  cidTick();
  const ob=cidState().obra;
  if(!ob)return{ok:false,err:"Nenhuma obra em andamento."};
  const cost=cidSkipCost();
  if(P.gems<cost)return{ok:false,err:"Faltam gemas ("+cost+")."};
  P.gems-=cost;
  ob.end=Date.now();
  const done=cidTick();
  return{ok:true,done};
}

function cidTrackDaily(){const cs=cidState();cs.n.diario=(cs.n.diario||0)+1}
function cidTrackWeekly(){const cs=cidState();cs.n.semanal=(cs.n.semanal||0)+1}
