/* ================= montador de deck inteligente — apoio, pontuação e busca ================= */
// Só interface (não altera lógica de batalha). 100% determinístico (zero Math.random; empates por id).

const AUTODECK_REACT9={
  vapor:      {key:"vapor",      kind:"effect",n:"Vapor",             effects:["burn","slow"],   schools:["F","G"]},
  praga:      {key:"praga",      kind:"effect",n:"Praga",             effects:["poison","burn"], schools:["F","N"]},
  estilhacar: {key:"estilhacar", kind:"effect",n:"Estilhaçar",        effects:["slow","stun"],   stunSch:"R",schools:["G","R"]},
  eclipse:    {key:"eclipse",    kind:"effect",n:"Eclipse",           effects:["lumen","umbra"], schools:["L","S"]},
  prisao:     {key:"prisao",     kind:"effect",n:"Prisão",            effects:["slow","stun"],   stunNotSch:"R",schools:["G","T"]},
  tornado:    {key:"tornado",    kind:"effect",n:"Tornado de Fogo",   effects:["lift","burn"],   schools:["F","W"]},
  nevasca:    {key:"nevasca",    kind:"effect",n:"Nevasca",           effects:["lift","slow"],   schools:["G","W"]},
  magma:      {key:"magma",      kind:"effect",n:"Magma",             effects:["fract","burn"],  schools:["F","T"]},
  areia:      {key:"areia",      kind:"effect",n:"Tempestade de Areia",effects:["lift","fract"], schools:["T","W"]}
};

const AUTODECK_FX_NAME={
  burn:"Queimadura",slow:"Lentidão",poison:"Veneno",stun:"Paralisia",lift:"Levitar",
  fract:"Fratura",lumen:"Luz (Lumen)",umbra:"Sombra (Umbra)"
};

// Devolve a lista de efeitos que um herói aplica (a partir de C e ABIL).
function heroEffects(id){
  const c=C[id];
  if(!c)return [];
  const fxm=c.fxm||{};
  const ab=(typeof ABIL!=="undefined"&&ABIL[id])||{};
  const out=[];
  const add=k=>{if(!out.includes(k))out.push(k)};

  if(fxm.burn>0||ab.auraBurn>0||ab.minion==="salamandra"||ab.trap==="lava")add("burn");
  if(fxm.slow>0||ab.auraSlow>0||ab.slowF>0||ab.minion==="golem"||ab.trap==="mina_gelo"||ab.trap==="areia_movedica")add("slow");
  if(fxm.poison>0||ab.poisStacks>0||ab.trap==="poca"||ab.catPoison)add("poison");
  if(fxm.stun>0||ab.stunDur>0||ab.stunChance>0||ab.trap==="runa"||ab.catStun||(ab.nKind==="quake"&&ab.nStun>0))add("stun");
  if(fxm.lift>0||ab.trap==="mina_vento"||ab.minion==="falcao"||ab.nKind==="tornado"||ab.nKind==="gust"||ab.chainLift||ab.chainLiftAll)add("lift");
  if(fxm.fract>0||ab.trap==="areia_movedica")add("fract");
  if(c.s==="L"||ab.dualMark)add("lumen");
  if(c.s==="S"||ab.dualMark)add("umbra");
  if(ab.auraHeal>0||ab.globalHeal>0||ab.healPct>0||ab.catHeal>0||id==="cleriga"||id==="novica"||id==="bardo"||id==="ent")add("heal");
  if(ab.auraShield>0||ab.catShield>0||ab.shieldPct>0)add("shield");
  if(ab.barrierAll||ab.minion==="totem"||(typeof BARRIER_CFG!=="undefined"&&BARRIER_CFG.hpMul&&BARRIER_CFG.hpMul[id]>0))add("barrier");
  if((typeof heroHasAoE==="function"&&heroHasAoE(id))||fxm.splash>0||fxm.chain>0)add("aoe");
  if(c.role!=="V"||ab.minion==="falcao"||ab.minion==="querubim"||ab.minion==="torreta")add("antiair");
  if(ab.minion)add("summon");

  return out;
}

// Devolve os requisitos (efeitos e/ou escolas) para disparar uma reação (9 antigas ou 19 novas).
function reactionNeeds(key){
  if(!key)return null;
  if(AUTODECK_REACT9[key]){
    const r=AUTODECK_REACT9[key];
    return {
      key:r.key,kind:r.kind,n:r.n,
      effects:r.effects.slice(),
      schools:r.schools.slice(),
      stunSch:r.stunSch||null,
      stunNotSch:r.stunNotSch||null
    };
  }
  if(typeof REACT_PAIR!=="undefined"&&REACT_PAIR[key]&&REACT_PAIR[key].on){
    const cfg=REACT_PAIR[key];
    return {
      key,kind:"pair",n:cfg.n,
      effects:[],
      schools:[key[0],key[1]],
      stunSch:null,
      stunNotSch:null
    };
  }
  return null;
}

function autoDeckAllReactions(){
  const list=Object.keys(AUTODECK_REACT9);
  if(typeof REACT_PAIR!=="undefined"){
    for(const k of Object.keys(REACT_PAIR))if(REACT_PAIR[k]&&REACT_PAIR[k].on)list.push(k);
  }
  return list;
}

function deckCanTriggerReaction(arr,key,fxCache){
  const need=reactionNeeds(key);
  if(!need)return false;
  if(need.kind==="pair"){
    const hasA=arr.some(id=>C[id]&&C[id].s===need.schools[0]);
    const hasB=arr.some(id=>C[id]&&C[id].s===need.schools[1]);
    return hasA&&hasB;
  }
  // Reação por efeito (9 antigas)
  const getFx=id=>fxCache?fxCache[id]:heroEffects(id);
  for(const ef of need.effects){
    if(ef==="stun"&&need.stunSch){
      if(!arr.some(id=>C[id]&&C[id].s===need.stunSch&&getFx(id).includes("stun")))return false;
    }else if(ef==="stun"&&need.stunNotSch){
      if(!arr.some(id=>C[id]&&C[id].s!==need.stunNotSch&&getFx(id).includes("stun")))return false;
    }else{
      if(!arr.some(id=>getFx(id).includes(ef)))return false;
    }
  }
  return true;
}

function autoDeckNextStage(){
  try{
    if(typeof REALMS==="undefined"||typeof isStageOpen!=="function"||typeof stageStars!=="function")return null;
    for(let r=0;r<REALMS.length;r++){
      for(let s=1;s<=10;s++){
        if(isStageOpen(r,s,false)&&stageStars(r,s,false)===0)return {r,s,hard:false};
      }
    }
    return {r:REALMS.length-1,s:10,hard:false};
  }catch(_){return null}
}

function autoDeckStageProfile(stageSpec){
  const prof={fly:false,boss:false,swarm:false,shield:false};
  try{
    const st=stageSpec||autoDeckNextStage();
    if(!st||typeof makeStage!=="function")return prof;
    const ph=makeStage(st.r,st.s,!!st.hard);
    if(!ph)return prof;
    if(ph.type==="boss")prof.boss=true;
    if(typeof predictedFoes==="function"){
      const foes=predictedFoes(ph);
      if(foes.includes("f"))prof.fly=true;
      if(foes.includes("m"))prof.swarm=true;
      if(foes.includes("a"))prof.shield=true;
      if(foes.includes("boss"))prof.boss=true;
    }
  }catch(_){}
  return prof;
}

function autoDeckBuild(rawOpts){
  const opts=rawOpts||{};
  const goal=(opts.goal&&AUTODECK_GOALS[opts.goal])?opts.goal:"fase";
  const gCfg=AUTODECK_GOALS[goal];
  const schools=opts.schools||{};
  const reqReacts=Array.isArray(opts.reactions)?opts.reactions.filter(k=>!!reactionNeeds(k)):[];
  const roles=opts.roles||{};
  const catAsSupport=opts.catAsSupport!==false;
  const prio=opts.prio==="evoluidos"||opts.prio==="precisa"?opts.prio:null;
  const owned=BASES.filter(id=>P.heroes&&P.heroes[id]).sort();
  if(!owned.length)return {err:"Nenhum herói disponível na coleção."};

  const targetN=Math.min(6,owned.length);
  const lockSet=new Set((opts.lock||[]).filter(id=>owned.includes(id)));
  const banSet=new Set((opts.ban||[]).filter(id=>owned.includes(id)));

  // Validações de regras fixas
  if(lockSet.size>targetN)return {err:"Você fixou mais de "+targetN+" heróis."};
  for(const id of lockSet)if(banSet.has(id))return {err:"O herói "+(C[id]?C[id].n:id)+" está fixado e excluído ao mesmo tempo."};

  const mustSch=[],banSch=new Set();
  for(const s of Object.keys(SCH)){
    if(schools[s]==="must")mustSch.push(s);
    else if(schools[s]==="ban")banSch.add(s);
  }
  if(goal==="reso"&&mustSch.length>1)return {err:"Ressonância exige 1 escola só; você marcou "+mustSch.length+" escolas obrigatórias."};
  for(const id of lockSet){
    if(banSch.has(C[id].s))return {err:(C[id].n)+" está fixado, mas a escola "+SCH[C[id].s].n+" foi proibida."};
  }

  const roleFix={};
  let roleSum=0;
  for(const rk of ["V","A","M","SUP","ARM","INV","CAT"]){
    const v=roles[rk];
    if(v!=null&&v!=="auto"&&v!==""){
      const n=Math.max(0,Math.min(rk==="CAT"?2:6,Number(v)|0));
      roleFix[rk]=n;
      roleSum+=n;
    }
  }
  if(roleSum>targetN)return {err:"A soma dos papéis fixos ("+roleSum+") passa de "+targetN+"."};

  // Verifica se locks já violam algum papel fixo (ex.: papel fixo 0 com herói fixado daquele papel)
  const lockRoleCnt={};
  for(const id of lockSet){const rk=normRoleFilter(id);lockRoleCnt[rk]=(lockRoleCnt[rk]||0)+1}
  for(const rk in roleFix){
    if((lockRoleCnt[rk]||0)>roleFix[rk])return {err:"Há mais heróis fixados do papel "+rk+" do que o limite ("+roleFix[rk]+")."};
  }

  // Pool base após ban e escolas proibidas (locks sempre ficam)
  let pool=owned.filter(id=>lockSet.has(id)||(!banSet.has(id)&&!banSch.has(C[id].s)));
  if(pool.length<targetN)return {err:"Sobraram apenas "+pool.length+" heróis após os filtros (precisa de "+targetN+")."};

  // Pré-computa efeitos, poder e dados auxiliares uma única vez
  const fxCache={};
  const roleCache={};
  const powCache={};
  const lvCache={};
  for(const id of pool){
    fxCache[id]=heroEffects(id);
    roleCache[id]=normRoleFilter(id);
    const rawP=heroPower(id);
    powCache[id]=(catAsSupport&&roleCache[id]==="CAT")?rawP*AUTODECK_W.catPowMul:rawP;
    lvCache[id]=(P.heroes[id]&&P.heroes[id].lv)||1;
  }
  const topPows=[...pool].map(id=>powCache[id]).sort((a,b)=>b-a).slice(0,targetN);
  const maxPow6=Math.max(1,topPows.reduce((s,v)=>s+v,0));
  const maxLv=Math.max(1,...pool.map(id=>lvCache[id]));

  // Se objetivo = "reso", escolhe a escola (ou testa todas com >=6 heróis disponíveis)
  let resoSchools=null;
  if(goal==="reso"){
    const lockSchs=[...new Set([...lockSet].map(id=>C[id].s))];
    if(lockSchs.length>1)return {err:"Ressonância exige 6 heróis da mesma escola, mas você fixou escolas diferentes."};
    const candSchs=lockSchs.length===1?lockSchs:(mustSch.length===1?mustSch:Object.keys(SCH).filter(s=>!banSch.has(s)));
    resoSchools=candSchs.filter(s=>pool.filter(id=>C[id].s===s).length>=targetN&&typeof RESONANCE!=="undefined"&&RESONANCE[s]&&RESONANCE[s].on);
    if(!resoSchools.length)return {err:"Nenhuma escola disponível tem "+targetN+" heróis na sua coleção para Ressonância."};
  }

  // Verifica escolas obrigatórias no pool
  for(const s of mustSch){
    if(!pool.some(id=>C[id].s===s))return {err:"Você não tem heróis disponíveis da escola obrigatória "+SCH[s].n+"."};
  }

  // Verifica papéis fixos no pool
  for(const rk in roleFix){
    const avail=pool.filter(id=>roleCache[id]===rk).length;
    if(avail<roleFix[rk])return {err:"Faltam heróis do papel "+rk+" (disponíveis: "+avail+", pedidos: "+roleFix[rk]+")."};
  }

  // Verifica se as reações exigidas são possíveis no pool
  for(const rk of reqReacts){
    if(!deckCanTriggerReaction(pool,rk,fxCache)){
      const nd=reactionNeeds(rk);
      let reason="nenhum herói disponível satisfaz os requisitos";
      if(nd&&nd.kind==="pair"){
        const miss=nd.schools.filter(s=>!pool.some(id=>C[id].s===s)).map(s=>SCH[s].n);
        if(miss.length)reason="falta herói da escola "+miss.join(" e ");
      }else if(nd){
        for(const ef of nd.effects){
          const ok=ef==="stun"&&nd.stunSch?pool.some(id=>C[id].s===nd.stunSch&&fxCache[id].includes("stun"))
            :ef==="stun"&&nd.stunNotSch?pool.some(id=>C[id].s!==nd.stunNotSch&&fxCache[id].includes("stun"))
            :pool.some(id=>fxCache[id].includes(ef));
          if(!ok){reason="nenhum herói seu aplica "+(AUTODECK_FX_NAME[ef]||ef);break}
        }
      }
      return {err:"Reação "+(nd?nd.n:rk)+" impossível: "+reason+"."};
    }
  }

  // Mapa de versões faltantes do Grimório (só calculado se grimTarget > 0)
  const grimW=(AUTODECK_W.grimTarget||32)*(gCfg.mul.grimTarget||0);
  const missingMap=new Map();
  if(grimW>0&&typeof fusionProbs==="function"){
    for(const a of pool)for(const b of pool){
      const key=[C[a].s,C[b].s].sort().join(""),fid=RES[2][key];
      if(!fid)continue;
      const probs=fusionProbs(C[a].rar,C[b].rar),f=(P.foundR&&P.foundR[fid])||{};
      const miss=[];
      for(let i=0;i<5;i++)if(probs[i]>0&&!f[RAR_ORD[i]])miss.push(fid+":"+RAR_ORD[i]+":"+(probs[i]+(!(P.found&&P.found[fid])?40:0)));
      if(miss.length)missingMap.set(a+"|"+b,miss);
    }
  }

  const stageProf=goal==="fase"?autoDeckStageProfile(opts.stage):{fly:false,boss:false,swarm:false,shield:false};
  const allReacts=autoDeckAllReactions();
  const W=AUTODECK_W,M=gCfg.mul;

  const isHardValid=(arr,forcedSch)=>{
    if(arr.length!==targetN)return false;
    for(const id of lockSet)if(!arr.includes(id))return false;
    if(forcedSch&&arr.some(id=>C[id].s!==forcedSch))return false;
    for(const s of mustSch)if(!arr.some(id=>C[id].s===s))return false;
    for(const rk in roleFix){
      let cnt=0;for(const id of arr)if(roleCache[id]===rk)cnt++;
      if(cnt!==roleFix[rk])return false;
    }
    for(const rk of reqReacts)if(!deckCanTriggerReaction(arr,rk,fxCache))return false;
    return true;
  };

  // Penalidade suave para restrições ainda não satisfeitas durante busca gulosa/trocas
  const constraintPenalty=(arr,forcedSch)=>{
    let pen=0;
    if(forcedSch)for(const id of arr)if(C[id].s!==forcedSch)pen+=5000;
    for(const s of mustSch)if(!arr.some(id=>C[id].s===s))pen+=2000;
    for(const rk in roleFix){
      let cnt=0;for(const id of arr)if(roleCache[id]===rk)cnt++;
      pen+=Math.abs(cnt-roleFix[rk])*1500;
    }
    for(const rk of reqReacts)if(!deckCanTriggerReaction(arr,rk,fxCache))pen+=2500;
    // Sem papel CAT fixo e catAsSupport ligado: desencoraja 2+ catalisadores
    if(catAsSupport&&roleFix.CAT==null){
      let cats=0;for(const id of arr)if(roleCache[id]==="CAT")cats++;
      if(cats>1)pen+=(cats-1)*90;
    }
    return pen;
  };

  const scoreDeck=(arr,forcedSch)=>{
    const pen=constraintPenalty(arr,forcedSch);
    // 1) Poder normalizado (0..100)
    let pSum=0;
    for(const id of arr)pSum+=powCache[id];
    const sPow=(pSum/maxPow6)*100*W.power*(M.power!=null?M.power:1);

    // 2) Escolas e duplas de fusão
    const schCnt={};
    for(const id of arr){const s=C[id].s;schCnt[s]=(schCnt[s]||0)+1}
    const schs=Object.keys(schCnt).sort();
    let sPairs=0,sSolo=0,sMany=0;
    for(let i=0;i<schs.length;i++){
      for(let j=i;j<schs.length;j++){
        const a=schs[i],b=schs[j];
        if(a===b&&schCnt[a]<2)continue;
        const key=a<b?a+b:b+a,fid=RES[2][key];
        if(!fid)continue;
        const sup=a===b?Math.min(3,schCnt[a]-1):Math.min(schCnt[a],schCnt[b]);
        sPairs+=W.pairs*(M.pairs!=null?M.pairs:1)*(0.6+0.2*sup);
      }
    }
    for(const s of schs)if(schCnt[s]===1)sSolo+=W.soloPen*(M.soloPen!=null?M.soloPen:1);
    if(schs.length>=3)sMany=(schs.length-2)*W.manySchPen*(M.manySchPen!=null?M.manySchPen:1);

    // 3) Reações garantidas
    let reactCnt=0;
    for(const rk of allReacts)if(deckCanTriggerReaction(arr,rk,fxCache))reactCnt++;
    const sReacts=Math.min(reactCnt,4)*W.reactions*(M.reactions!=null?M.reactions:1);

    // 4) Linhagens 2/3/4
    const linCnt={};
    for(const id of arr)for(const tg of heroTags(id))linCnt[tg]=(linCnt[tg]||0)+1;
    let sLin=0;
    for(const tg of LINEAGE_ORD){
      const n=linCnt[tg]||0;
      if(n>=4)sLin+=4.2;else if(n>=3)sLin+=2.2;else if(n>=2)sLin+=0.95;
    }
    sLin*=W.lineage*(M.lineage!=null?M.lineage:1);

    // 5) Cobertura
    let nAoe=0,nAir=0,nFront=0,nHeal=0,nBoss=0;
    for(const id of arr){
      const fx=fxCache[id],fxm=C[id].fxm||{};
      if(fx.includes("aoe"))nAoe++;
      if(fx.includes("antiair"))nAir++;
      if(roleCache[id]==="V")nFront++;
      if(fx.includes("heal")||fx.includes("shield")||fx.includes("barrier"))nHeal++;
      if(fxm.exec||fxm.crit||fxm.weaken||fx.includes("fract")||roleCache[id]==="A")nBoss++;
    }
    const aoeM=(M.covAoe!=null?M.covAoe:1)*(stageProf.swarm?1.4:1);
    const airM=(M.covAntiair!=null?M.covAntiair:1)*(stageProf.fly?1.6:1);
    const frM=(M.covFront!=null?M.covFront:1);
    const hlM=(M.covHeal!=null?M.covHeal:1)*(stageProf.boss?1.3:1);
    const bsM=(M.covBoss!=null?M.covBoss:1)*(stageProf.boss?1.5:1);
    const sCov=(Math.min(nAoe,2)*0.65*W.covAoe*aoeM)
      +(Math.min(nAir,2)*0.65*W.covAntiair*airM)
      +(Math.min(nFront,2)*0.65*W.covFront*frM)
      +(Math.min(nHeal,1)*W.covHeal*hlM)
      +(Math.min(nBoss,2)*0.55*W.covBoss*bsM);

    // 6) Ressonância
    const sReso=(arr.length===6&&schs.length===1&&typeof RESONANCE!=="undefined"&&RESONANCE[schs[0]]&&RESONANCE[schs[0]].on)
      ?W.resoBonus*(M.resoBonus!=null?M.resoBonus:1):0;

    // 7) Grimório
    let sGrim=0;
    if(grimW>0){
      const cov=new Set();
      let gSum=0;
      for(let i=0;i<arr.length;i++)for(let j=i;j<arr.length;j++){
        const m1=missingMap.get(arr[i]+"|"+arr[j])||[];
        for(const it of m1){
          const parts=it.split(":"),k=parts[0]+":"+parts[1];
          if(!cov.has(k)){cov.add(k);gSum+=Number(parts[2])}
        }
      }
      sGrim=(gSum/100)*grimW;
    }

    // 8) Prioridade
    let sPrio=0;
    if(prio==="evoluidos"){
      for(const id of arr)sPrio+=(lvCache[id]/maxLv)*W.prioBonus;
    }else if(prio==="precisa"){
      for(const id of arr)sPrio+=(1-lvCache[id]/(maxLv+1))*W.prioBonus;
    }

    return sPow+sPairs+sReacts+sLin+sCov+sReso+sGrim+sPrio-sSolo-sMany-pen;
  };

  const solveOne=(cands,forcedSch)=>{
    const arr=[...lockSet].sort();
    // 1) Guloso determinístico (desempate por id)
    while(arr.length<targetN){
      let bestId=null,bestSc=-1e18;
      for(const id of cands){
        if(arr.includes(id))continue;
        arr.push(id);
        const sc=scoreDeck(arr,forcedSch);
        arr.pop();
        if(sc>bestSc||(sc===bestSc&&bestId&&id<bestId)){bestSc=sc;bestId=id}
      }
      if(!bestId)break;
      arr.push(bestId);
    }
    // 2) Refino por trocas 1×1 até convergir (máx. 12 passagens)
    let curSc=scoreDeck(arr,forcedSch);
    for(let iter=0;iter<12;iter++){
      let bestSwap=null,bestSc=curSc+1e-6;
      for(let i=0;i<arr.length;i++){
        if(lockSet.has(arr[i]))continue;
        const old=arr[i];
        for(const id of cands){
          if(arr.includes(id))continue;
          arr[i]=id;
          const sc=scoreDeck(arr,forcedSch);
          if(sc>bestSc||(Math.abs(sc-bestSc)<1e-6&&bestSwap&&id<bestSwap.id)){
            bestSc=sc;bestSwap={i,id};
          }
        }
        arr[i]=old;
      }
      if(!bestSwap)break;
      arr[bestSwap.i]=bestSwap.id;
      curSc=bestSc;
    }
    // Ordena cartas por poder desc (empate por id) para exibição limpa
    arr.sort((a,b)=>(powCache[b]-powCache[a])||(a<b?-1:1));
    return {cards:arr,score:curSc,valid:isHardValid(arr,forcedSch)};
  };

  const buildWhy=cards=>{
    const schCnt={};
    for(const id of cards){const s=C[id].s;schCnt[s]=(schCnt[s]||0)+1}
    const schs=Object.keys(schCnt).sort();
    const pairs=[];
    for(let i=0;i<schs.length;i++)for(let j=i;j<schs.length;j++){
      const a=schs[i],b=schs[j];
      if(a===b&&schCnt[a]<2)continue;
      const key=a<b?a+b:b+a,fid=RES[2][key];
      if(!fid)continue;
      const react=a===b?null:(AUTODECK_REACT9[Object.keys(AUTODECK_REACT9).find(k=>AUTODECK_REACT9[k].schools.join("")===key)]
        ||(typeof REACT_PAIR!=="undefined"&&REACT_PAIR[key]&&REACT_PAIR[key].on?{n:REACT_PAIR[key].n}:null));
      pairs.push({key,fid,fn:C[fid]?C[fid].n:fid,react:react?react.n:null});
    }
    const reactions=[];
    for(const rk of allReacts){
      if(deckCanTriggerReaction(cards,rk,fxCache)){
        const nd=reactionNeeds(rk);
        if(nd)reactions.push(nd.n);
      }
    }
    const linCnt={};
    for(const id of cards)for(const tg of heroTags(id))linCnt[tg]=(linCnt[tg]||0)+1;
    const lineages=[];
    for(const tg of LINEAGE_ORD){
      const cnt=linCnt[tg]||0,th=LINEAGE_META[tg].th;
      const tier=cnt>=th[2]?4:cnt>=th[1]?3:cnt>=th[0]?2:0;
      if(tier)lineages.push({id:tg,n:LINEAGE_META[tg].n,ico:LINEAGE_META[tg].ico,cnt,tier});
    }
    const resoSch=(cards.length===6&&schs.length===1&&typeof RESONANCE!=="undefined"&&RESONANCE[schs[0]]&&RESONANCE[schs[0]].on)?schs[0]:null;
    const resonance=resoSch?{sch:resoSch,n:RESONANCE[resoSch].n}:null;

    // Pontos fracos
    const weaknesses=[];
    const nAir=cards.filter(id=>fxCache[id].includes("antiair")).length;
    const nAoe=cards.filter(id=>fxCache[id].includes("aoe")).length;
    const nFront=cards.filter(id=>roleCache[id]==="V").length;
    const nHeal=cards.filter(id=>fxCache[id].includes("heal")||fxCache[id].includes("shield")||fxCache[id].includes("barrier")).length;
    if(nAir===0)weaknesses.push("Sem dano em voadores");
    if(nAoe===0)weaknesses.push("Sem dano em área");
    if(nFront===0)weaknesses.push("Sem Vanguarda na frente");
    else if(nFront===1)weaknesses.push("Apenas 1 Vanguarda na frente");
    if(nHeal===0)weaknesses.push("Sem cura, escudo nem barreira");
    if(schs.length>=3)weaknesses.push(schs.length+" escolas: duplas mais espalhadas");
    for(const s of schs)if(schCnt[s]===1)weaknesses.push(SCH[s].n+" sem par para fusão");

    return {pairs,reactions,lineages,resonance,weaknesses};
  };

  // Resolve melhor montagem + até 2 alternativas diferentes (para "Outra opção")
  const solutions=[];
  const seenKeys=new Set();
  const pushSol=sol=>{
    if(!sol||!sol.valid)return;
    const k=sol.cards.slice().sort().join(",");
    if(seenKeys.has(k))return;
    seenKeys.add(k);
    solutions.push({cards:sol.cards,score:Math.round(sol.score*10)/10,why:buildWhy(sol.cards)});
  };

  if(goal==="reso"){
    for(const s of resoSchools){
      const subPool=pool.filter(id=>C[id].s===s);
      pushSol(solveOne(subPool,s));
    }
    // Se só 1 escola válida e tem extras, gera variantes excluindo 1 carta não-fixa da 1ª
    if(solutions.length===1){
      const s=C[solutions[0].cards[0]].s;
      const subPool=pool.filter(id=>C[id].s===s);
      for(const dropId of solutions[0].cards){
        if(lockSet.has(dropId)||solutions.length>=3)continue;
        const alt=subPool.filter(id=>id!==dropId);
        if(alt.length>=targetN)pushSol(solveOne(alt,s));
      }
    }
  }else{
    const main=solveOne(pool,null);
    pushSol(main);
    if(solutions.length){
      // Gera alternativas banindo 1 herói não-fixo da solução principal (do menor ao maior poder)
      const byWeak=[...solutions[0].cards].filter(id=>!lockSet.has(id)).sort((a,b)=>(powCache[a]-powCache[b])||(a<b?-1:1));
      for(const dropId of byWeak){
        if(solutions.length>=3)break;
        const altPool=pool.filter(id=>id!==dropId);
        if(altPool.length>=targetN)pushSol(solveOne(altPool,null));
      }
    }
  }

  if(!solutions.length){
    return {err:"Não foi possível montar um deck que cumpra todas as regras ao mesmo tempo."};
  }
  solutions.sort((a,b)=>(b.score-a.score)||(a.cards.join(",")<b.cards.join(",")?-1:1));
  const top3=solutions.slice(0,3);
  return {cards:top3[0].cards,score:top3[0].score,why:top3[0].why,options:top3};
}
