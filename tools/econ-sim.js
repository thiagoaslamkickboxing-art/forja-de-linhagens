// Simulação de economia de baús — Forja de Linhagens (GDD 7 e 7.1).
// Uso: node tools/econ-sim.js [sementes]   (compara o sistema antigo "atual" com o altar "novo")
// ESC=n vitórias extras de Escalada/dia após o Reino 2 (puxam da mesma bolsa); ESCC=moedas por vitória (100, ESC_COINS).
// Variáveis para testar variantes: BAG=30,9,1 LEG=200 TP=30 TO=180 MINST=0 (Madeira no altar) TM=15 W=0 (sem peso) SKIP=0 (sem gastar gemas) NPD=0.5 (metade do ritmo de fases) ONLY=1 (só o novo)
// CHESTS e PITY_* são lidos de src/data/economy.js. As recompensas de fase/calendário/missões e os heróis-base (H)
// continuam copiados aqui (os heróis-base agora vêm do ROSTER): se mudarem no jogo, atualize.
// Demais valores copiados do jogo em 29/11/2026. Premissas de comportamento marcadas HIP.
const SEEDS=+process.argv[2]||300, DAYS=+(process.env.DAYS||60); // DAYS=n simula n dias (o padrão 60 mantém as metas do GDD)
let seed=1;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
// CHESTS (cartas, moedas, chances, mínimo) e a garantia do Baú de Ouro vêm DIRETO do jogo (src/data/economy.js),
// sem cópia: mudou lá, a simulação já usa o valor novo.
const {CHESTS,PITY_FIRST,PITY_MAX,UPC,UPG,REPLAY_COIN_MULT,FORGE_L,LEG_EARLY_REALM,LEG_WIN_CHANCE,upCardsBase,upGold,LV_SOFT,WIN_SPEEDUP_MIN}=(()=>{
  const fs=require("fs"),path=require("path"),vm=require("vm");
  const src=fs.readFileSync(path.join(__dirname,"..","src","data","economy.js"),"utf8");
  return vm.runInNewContext(src+"\n;({CHESTS,PITY_FIRST,PITY_MAX,UPC,UPG,REPLAY_COIN_MULT,FORGE_L,LEG_EARLY_REALM,LEG_WIN_CHANCE,upCardsBase,upGold,LV_SOFT,WIN_SPEEDUP_MIN})",{},{filename:"src/data/economy.js"});
})();
const PASS_CFG=(()=>{
  const fs=require("fs"),path=require("path"),vm=require("vm");
  const src=fs.readFileSync(path.join(__dirname,"..","src","data","pass.js"),"utf8");
  return vm.runInNewContext(src+"\n;({PASS_TIERS,PASS_XP_TIER,PASS_PRICE,PASS_DAY_CAP,PASS_EXTRA_XP,PASS_EXTRA_MAX,PASS_XP,PASS_FREE,PASS_PREM})",{},{filename:"src/data/pass.js"});
})();
// Cartas e evolução (src/meta/altar.js openChest e src/meta/progress.js cardsNeed). RAR[r].k copiado de src/data/heroes.js.
const RAR_K={C:1,R:0.55,E:0.3,L:0.15};
const UPGM=(process.env.UPGM||"1,1,1,1,1,1,1,1,1").split(",").map(Number); // UPGM: multiplicador do custo por nível (9 valores)
// CAP10=1 simula a regra antiga (nível máximo 10). Sem ela, evolução sem limite (custos de upCardsBase/upGold).
const CAP=process.env.CAP10==="1"?10:1e9;
const cardsNeed=(r,lv)=>lv>=CAP?0:Math.max(1,Math.ceil(upCardsBase(lv)*RAR_K[r]));
const upCost=lv=>upGold(lv)*(UPGM[lv-1]||1);
const RAR_OF={};
// heróis-base por escola e raridade (GDD 3.1): lidos DIRETO do ROSTER (src/data/heroes.js).
// OLD37=1 usa a lista antiga de 37 (antes dos 11 heróis de 30/11/2026), para comparar antes/depois.
const H_GAME=(()=>{
  const fs=require("fs"),path=require("path"),vm=require("vm");
  const utilSrc=fs.readFileSync(path.join(__dirname,"..","src","core","util.js"),"utf8");
  const src=fs.readFileSync(path.join(__dirname,"..","src","data","heroes.js"),"utf8");
  const ros=vm.runInNewContext(utilSrc+"\n"+src+"\n;ROSTER",{},{filename:"src/data/heroes.js"});
  const h={};for(const r of ros)if(r[1]===1){const s=r[2],rr=r[12];((h[s]=h[s]||{C:[],R:[],E:[],L:[]})[rr]).push(r[0])}
  return h;
})();
const H_OLD={F:{C:["piro","alquimista"],R:["anao","brasa"],E:["dragonesa"],L:["arqueiraF"]},G:{C:["crio","yeti"],R:["lanceira","bardo"],E:["rainha","sentinela"],L:["golemante"]},
 L:{C:["cleriga","novica"],R:["cacadora"],E:["paladino","arcanjo"],L:["serafina"]},N:{C:["druida","domadora"],R:["elfa","cogumelos"],E:["urso"],L:["ent"]},
 R:{C:["xama","gnoma"],R:["monge","grifo"],E:["tempestade"],L:["runas"]},S:{C:["ladino","mercador"],R:["necro"],E:["corvos","lanterna"],L:["sombra"]}};
if(process.env.NOWT==="1"){delete H_GAME.W;delete H_GAME.T} // NOWT=1: sem Ar/Terra (compara com antes da Fase B)
const H=process.env.OLD37==="1"?H_OLD:H_GAME;
const ALL_L=Object.values(H).flatMap(x=>x.L);
for(const s in H)for(const r in H[s])for(const id of H[s][r])RAR_OF[id]=r;
// cópia de REALM_UNLOCK (src/data/realms.js). Fase B: Reino 3 libera R+W e Reino 4 libera G+T. OLD37=1 usa a lista antiga.
const unlockedSchools=ph=>{const s=["N","L"];if(ph>=10)s.push("S");if(ph>=20){s.push("R");if(H.W)s.push("W")}if(ph>=30){s.push("G");if(H.T)s.push("T")}if(ph>=40)s.push("F");return s};
const stageWaves=s=>s===10?10:Math.min(10,5+Math.ceil(s/2));
const cMult=s=>s===6?3:(s===4||s===8)?2:1;
const PROFILES={casual:{wpd:4,sess:[20*60],newPerDay:1,inf:0},medio:{wpd:10,sess:[12.5*60,20*60],newPerDay:2.5,inf:1},intenso:{wpd:20,sess:[8.5*60,13*60,20*60],newPerDay:4,inf:1}};
// NOVO [P]
// Cidadela (Etapa 9, 15/12/2026). CID=1 liga as obras dos prédios da Fase 1. Valores lidos de src/data/citadel.js (CID_B),
// ou de CIDCFG=<arquivo.json> com {id:{vals,cost,minutes,chest}} para testar candidatos. CIDPRI=last: o jogador só constrói
// com o que sobra depois de evoluir (padrão: constrói antes de evoluir, o pior caso para a evolução).
// Requisitos que o sim não modela (HIP): foundVer e escLg passam a contar como atendidos quando a campanha chega na fase
// CIDPX_<kind>_<estágio> (padrão: estágio 2 = fase 10, 3 = fase 30, 4 = fase 50).
const CID_CFG=(()=>{
  const fs=require("fs"),path=require("path"),vm=require("vm");
  if(process.env.CIDCFG)return JSON.parse(fs.readFileSync(process.env.CIDCFG,"utf8"));
  const src=fs.readFileSync(path.join(__dirname,"..","src","data","citadel.js"),"utf8");
  const B=vm.runInNewContext(src+"\n;CID_B",{},{filename:"src/data/citadel.js"});
  const o={};for(const id in B)o[id]={kind:B[id].req.kind,lv:B[id].req.lv,vals:B[id].req.vals,cost:B[id].cost,minutes:B[id].minutes,chest:B[id].chest};
  return o;
})();
const E=process.env,bagS=(E.BAG||"30,9,1").split(",").map(Number);
const T={m:+(E.TM||15),p:+(E.TP||30),o:+(E.TO||180),l:480},SPEED=10,GEM_PER_MIN=0.2,SLOTS=4,LEG_EVERY=+(E.LEG||200),WEIGHT=E.W!=="0",SKIP=E.SKIP!=="0",BAG=[...Array(bagS[0]).fill("m"),...Array(bagS[1]).fill("p"),...Array(bagS[2]).fill("o")];

function run(prof,mode){
  const S={coins:0,gems:0,pity:0,owned:{},cards:{},lv:{},earned:0,spentUp:0,spentShop:0,ups:0,coinsD30:0,
    lvD30:0,allOwn:null,allMax:null,halfMax:null,cleared:0,stars:{},realmCh:{},wins:0,legCtr:0,bag:[],bi:0,
    altar:[],wait:[],lost:{m:0,p:0,o:0,l:0},opened:{m:0,p:0,o:0,l:0},firstL:null,allL:null,gemSpentSkip:0,gemSpentBuy:0,now:0,day:0,
    passXp:0,passPrem:0,passFc:0,passPc:0,passEx:0,passLv28:0};
  const USE_PASS=E.PASS==="1"&&mode==="novo";
  function passGive(rew){
    if(!rew)return;
    if(rew.coins)S.coins+=rew.coins;
    if(rew.gems)S.gems+=rew.gems;
    if(rew.chest)give(rew.chest,true);
    const giveCard=(rar,qty)=>{
      const sch=unlockedSchools(S.cleared);
      let pool=sch.flatMap(s=>rar?H[s][rar]:[...H[s].C,...H[s].R,...H[s].E]);
      if(!pool.length)pool=sch.flatMap(s=>H[s].R);
      const id=pool[Math.floor(rnd()*pool.length)];
      if(!id)return;
      let n=qty;if(!S.owned[id]){S.lv[id]=1;S.owned[id]=1;n--}
      S.cards[id]=(S.cards[id]||0)+Math.max(0,n);
    };
    if(rew.weekCards)giveCard(null,rew.weekCards);
    if(rew.cards)giveCard(rew.cards.rar,rew.cards.qty);
    if(rew.epicPick)giveCard("E",2);
  }
  function passStep(matchXp,questXp){
    if(!USE_PASS)return;
    S.passXp+=Math.min(PASS_CFG.PASS_DAY_CAP,matchXp)+questXp;
    if(!S.passPrem&&S.gems>=PASS_CFG.PASS_PRICE){S.gems-=PASS_CFG.PASS_PRICE;S.gemSpentBuy+=PASS_CFG.PASS_PRICE;S.passPrem=1}
    const lv=Math.min(PASS_CFG.PASS_TIERS,Math.floor(S.passXp/PASS_CFG.PASS_XP_TIER));
    while(S.passFc<lv){S.passFc++;passGive(PASS_CFG.PASS_FREE[S.passFc-1])}
    if(S.passPrem)while(S.passPc<lv){S.passPc++;passGive(PASS_CFG.PASS_PREM[S.passPc-1])}
    const ex=Math.min(PASS_CFG.PASS_EXTRA_MAX,Math.floor(Math.max(0,S.passXp-PASS_CFG.PASS_TIERS*PASS_CFG.PASS_XP_TIER)/PASS_CFG.PASS_EXTRA_XP));
    while(S.passEx<ex){S.passEx++;give("p",true)}
    if(S.day===28)S.passLv28=lv;
    if(S.day%28===0){S.passXp=0;S.passPrem=0;S.passFc=0;S.passPc=0;S.passEx=0}
  }
  const ownL=()=>ALL_L.filter(id=>S.owned[id]).length;
  function open(t){
    const ch=CHESTS[t];S.opened[t]++;S.coins+=ch.coins[0]+Math.floor(rnd()*(ch.coins[1]-ch.coins[0]+1));
    const roll=()=>{let tot=0;for(const k in ch.w)tot+=ch.w[k];let r=rnd()*tot;for(const k in ch.w){r-=ch.w[k];if(r<0)return k}return"C"};
    const rs=[];for(let i=0;i<ch.slots;i++)rs.push(roll());
    if(ch.min&&!rs.some(r=>"CREL".indexOf(r)>="CREL".indexOf(ch.min)))rs[0]=ch.min;
    if(t==="o"){const cap=ownL()?PITY_MAX:PITY_FIRST;S.pity++;if(rs.includes("L"))S.pity=0;else if(S.pity>=cap){rs[1]="L";S.pity=0}}
    const sch=unlockedSchools(S.cleared),allowNew=t!=="m";
    for(const r of rs){
      let pool=sch.flatMap(s=>H[s][r]);
      if(r==="L"&&!allowNew){const o=pool.filter(id=>S.owned[id]);pool=o.length?o:sch.flatMap(s=>H[s].E)}
      if(!pool.length)pool=sch.flatMap(s=>H[s].E);
      let id;
      if(mode==="novo"&&WEIGHT){const w=pool.map(x=>S.owned[x]?1:2),tot=w.reduce((a,b)=>a+b,0);let q=rnd()*tot;id=pool[pool.length-1];for(let i=0;i<pool.length;i++){q-=w[i];if(q<0){id=pool[i];break}}}
      else id=pool[Math.floor(rnd()*pool.length)];
      // cartas como no jogo: C 3-5, R 2-4, E 2-3, L 1; a 1ª cópia libera o herói (n-1 cartas)
      let n=r==="C"?3+Math.floor(rnd()*3):r==="R"?2+Math.floor(rnd()*3):r==="E"?2+Math.floor(rnd()*2):1;
      if(!S.owned[id]){S.lv[id]=1;n--}
      S.cards[id]=(S.cards[id]||0)+n;
      S.owned[id]=1;
    }
    const n=ownL();if(n>=1&&S.firstL===null)S.firstL=S.day;if(n>=3&&S.l3==null)S.l3=S.day;if(n>=ALL_L.length&&S.allL===null)S.allL=S.day;
  }
  // ----- altar (novo) -----
  function tickAltar(){ // avança: o mais antigo trancado começa quando nada está abrindo
    let changed=true;while(changed){changed=false;
      const op=S.altar.find(c=>c.st==="open");
      if(op&&op.ready<=S.now){op.st="ready";op.readyAt=op.ready;changed=true}
      if(!S.altar.some(c=>c.st==="open")){const nx=S.altar.find(c=>c.st==="lock");if(nx){const start=Math.max(S.now-0,lastReadyTime());nx.st="open";nx.ready=Math.max(start,nx.got)+T[nx.t];if(nx.ready<=S.now)changed=true}}
    }}
  function lastReadyTime(){let m=-1e9;for(const c of S.altar)if(c.st==="ready")m=Math.max(m,c.readyAt);return m}
  function collect(){ // jogador presente: abre os prontos
    tickAltar();
    for(const c of S.altar.filter(c=>c.st==="ready")){open(c.t);S.altar.splice(S.altar.indexOf(c),1)}
    while(S.wait.length&&S.altar.length<SLOTS)S.altar.push({t:S.wait.shift(),st:"lock",got:S.now});
    tickAltar();
  }
  function give(t,present){
    if(mode==="atual"||(E.MINST!=="0"&&t==="m")){open(t);return}
    if(present)collect();
    if(S.altar.length>=SLOTS&&present&&SKIP){ // HIP: gasta gemas para terminar o que está abrindo
      const op=S.altar.find(c=>c.st==="open");if(op){const cost=Math.ceil((op.ready-S.now)*GEM_PER_MIN);if(S.gems>=cost){S.gems-=cost;S.gemSpentSkip+=cost;op.ready=S.now;collect()}}
    }
    if(S.altar.length<SLOTS){S.altar.push({t,st:"lock",got:S.now});tickAltar();return}
    if((t==="o"||t==="l")&&S.wait.length<1){S.wait.push(t);return}
    S.lost[t]++;S.coins+=CHESTS[t].coins[0]+Math.floor(rnd()*(CHESTS[t].coins[1]-CHESTS[t].coins[0]+1));
  }
  function bagNext(){if(S.bi>=S.bag.length){S.bag=BAG.slice();for(let i=S.bag.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[S.bag[i],S.bag[j]]=[S.bag[j],S.bag[i]]}S.bi=0}return S.bag[S.bi++]}
  function realmStars(){ // REALM_CHESTS
    for(let r=0;r<6;r++){let tot=0;for(let s=1;s<=10;s++)tot+=S.stars[r*10+s]||0;
      for(const[need,ct]of[[10,"p"],[20,"p"],[30,"o"]])if(tot>=need&&!S.realmCh[r+"_"+need]){S.realmCh[r+"_"+need]=1;give(ct,true)}}}
  // ----- Cidadela (CID=1) -----
  const USE_CID=E.CID==="1";S.xp=0;S.cid={b:{},obra:null,spent:0,chest:{m:0,p:0,o:0,l:0},at:{}};
  for(const id in CID_CFG)S.cid.b[id]=1;
  const plvlOf=xp=>{let l=1;while(xp>=25*l*(l+1))l++;return l}; // need(l)=25(l-1)l (src/core/save.js)
  const pxDef={2:10,3:30,4:50};
  function cidReqOk(id,to){
    const c=CID_CFG[id],v=c.vals[to-2];
    if(id==="coliseu"&&S.cleared<20)return false; // escUnlocked: chefe do Reino 2 (cidLockReason)
    if(["torre","treino","jaula","arauto"].includes(id)&&S.cleared<10)return false; // realmDone(0)
    if(v==null)return true;
    if(c.kind==="archs"){const u=unlockedSchools(S.cleared);return u.length+(u.includes("F")?0:1)>=v} // archOwned: F sempre + escolas liberadas
    if(c.kind==="maxHeroLv")return Object.keys(S.owned).reduce((m,h)=>Math.max(m,S.lv[h]),1)>=v;
    if(c.kind==="diario")return (S.cidDays||0)>=v;   // HIP: diário feito todo dia depois do Reino 1 (como no resto do sim)
    if(c.kind==="semanal")return Math.floor((S.cidDays||0)/7)>=v; // HIP: semanal feito toda semana
    if(c.kind==="heroesLv")return Object.keys(S.owned).filter(h=>S.lv[h]>=(c.lv||5)).length>=v;
    if(c.kind==="plvl")return plvlOf(S.xp)>=v;
    if(c.kind==="stars")return Object.values(S.stars).reduce((a,b)=>a+b,0)>=v;
    return S.cleared>=+(E["CIDPX_"+c.kind+"_"+to]||pxDef[to]); // HIP: foundVer, escLg
  }
  function cidTick(){
    const ob=S.cid.obra;if(!ob||ob.end>S.now)return;
    S.cid.b[ob.id]=ob.to;S.cid.obra=null;(S.cid.at[ob.id+ob.to]=S.day);
    if(ob.chest){S.cid.chest[ob.chest]++;give(ob.chest,true)}
  }
  function cidStart(){
    if(!USE_CID)return;cidTick();if(S.cid.obra)return;
    let best=null;
    for(const id in CID_CFG){const st=S.cid.b[id];if(st>=4)continue;const c=CID_CFG[id],k=st-1;
      if(c.cost[k]==null||c.minutes[k]==null)continue;
      if(!cidReqOk(id,st+1)||S.coins<c.cost[k])continue;
      if(!best||c.cost[k]<best.cost)best={id,to:st+1,cost:c.cost[k],min:c.minutes[k],chest:c.chest[k]}}
    if(!best){ // CIDPRI=save (HIP): guarda o custo da próxima obra liberada e só evolui com o que passar disso
      S.cidRes=0;if(E.CIDPRI!=="save")return;
      for(const id in CID_CFG){const st=S.cid.b[id];if(st>=4)continue;const c=CID_CFG[id],k=st-1;
        if(c.cost[k]!=null&&cidReqOk(id,st+1))S.cidRes=S.cidRes?Math.min(S.cidRes,c.cost[k]):c.cost[k]}
      return}
    S.cidRes=0;
    S.coins-=best.cost;S.cid.spent+=best.cost;S.cid.obra={id:best.id,to:best.to,end:S.now+best.min,chest:best.chest};
  }
  let newBudget=0;
  for(let d=0;d<DAYS;d++){
    S.day=d+1;newBudget+=prof.newPerDay*(+(E.NPD||1));let dayWins=0;
    // calendário
    const cd=d%7;const CAL=[{c:100},{g:10},{c:150,ch:"m"},{g:15},{ch:"p"},{g:20,c:250},{g:30,ch:"o"}][cd];
    for(let si=0;si<prof.sess.length;si++){
      S.now=d*1440+prof.sess[si];
      if(mode==="novo")collect();
      if(USE_CID)cidTick();
      if(si===0){S.coins+=CAL.c||0;S.gems+=CAL.g||0;if(CAL.ch)give(CAL.ch,true);
        S.coins+=300;S.gems+=10; // desafio diário HIP: feito todo dia
        S.gems+=15; // conquistas HIP: ~2570 g em 90 conquistas, ~15 g/dia
      }
      const n=Math.round(prof.wpd/prof.sess.length);
      for(let k=0;k<n;k++){
        S.now+=6; // HIP: 6 min por partida
        let ph,first=false;
        if(newBudget>=1&&S.cleared<60){ph=++S.cleared;newBudget--;first=true}
        else{ph=1;for(let i=1;i<=S.cleared;i++)if((S.stars[i]||0)<3){ph=i;break};if(ph===1&&(S.stars[1]||0)>=3)ph=1+Math.floor(rnd()*Math.max(1,S.cleared))}
        const s=((ph-1)%10)+1,r=Math.floor((ph-1)/10)+1;
        const stars=first?(rnd()<1/3?3:2):3,prev=S.stars[ph]||0;S.stars[ph]=Math.max(prev,stars);
        S.xp+=stageWaves(s)*(5+2*Math.min(r-1,5)); // HIP: XP por onda de src/battle/step.js (G.idx = reino - 1)
        if(USE_CID&&S.cid.obra){S.cid.obra.end-=WIN_SPEEDUP_MIN;cidTick()} // cidSpeedup(CID_SPEEDUP_MIN) no finish.js
        S.coins+=(10*stageWaves(s)+30*stars)*cMult(s)*(first?1:(E.REPLAYC?+E.REPLAYC:REPLAY_COIN_MULT));S.wins++;dayWins++; // fase repetida (sempre com 3 estrelas aqui): REPLAY_COIN_MULT do jogo (REPLAYC sobrepõe)
        if(first&&s===10)S.gems+=15;
        if(stars===3&&prev<3)S.gems+=5;
        if(mode==="atual"){
          if(first)give(s===10?(r<3?"p":"o"):"m");else give("m");
          if(stars===3&&prev<3)give("m");
        }else{
          const op=S.altar.find(c=>c.st==="open");if(op)op.ready-=SPEED;
          if(first&&s===10)give(r<6?"o":"l",true);else give(bagNext(),true);
          // Baú Lendário por vitória: garantia LEG_EVERY a partir do Reino 6 (OLDLEG=1) ou, desde 03/12/2026, a partir do
          // Reino LEG_EARLY_REALM com chance LEG_WIN_CHANCE por vitória (src/data/economy.js)
          if(E.OLDLEG==="1"){if(S.cleared>=50){S.legCtr++;if(S.legCtr>=LEG_EVERY){S.legCtr=0;give("l",true)}}}
          else if(S.cleared>=(LEG_EARLY_REALM-1)*10){S.legCtr++;if(S.legCtr>=LEG_EVERY||rnd()<LEG_WIN_CHANCE){S.legCtr=0;give("l",true)}}
        }
        realmStars();
        if(dayWins===3)give("p",true),S.gems+=5; // bônus missão diária
      }
      if(mode==="novo"&&si===prof.sess.length-1&&+(E.ESC||0)>0&&S.cleared>=20){ // ESC=n: n vitórias extras de Escalada por dia (PROP, Fase A)
        for(let k=0;k<+E.ESC;k++){S.now+=7;S.coins+=+(E.ESCC||100);S.wins++;const op=S.altar.find(c=>c.st==="open");if(op)op.ready-=SPEED;give(bagNext(),true)}
        if(!S.escG){S.escG=1;S.gems+=0}
      }
      if(si===prof.sess.length-1&&prof.inf){S.now+=15;S.coins+=120;if(mode==="atual"){give("m");give("m")}else give("m",true)} // HIP: Infinito até a onda 12
      if(si===0)S.coins+=720*+(E.MISSC||1); // HIP: 3 missões diárias ~240 c (cópia de QUESTS em src/data/quests.js; MISSC multiplica)
    }
    if(cd===6){S.gems+=100+40;give("o",true);give("o",true)} // semanais + desafio semanal
    // HIP: Missão da Escola (03/12/2026) cumprida toda semana = 1 Baú da Escola, modelado como um Baú de Ouro (mesmas chances;
    // o direcionamento à escola não é modelado). NOSCH=1 desliga.
    if(cd===6&&E.NOSCH!=="1")give("o",true);
    if(USE_PASS){
      const mXp=dayWins*PASS_CFG.PASS_XP.win;
      const qXp=(dayWins>=3?(3*PASS_CFG.PASS_XP.daily+PASS_CFG.PASS_XP.dailyBonus):(Math.min(2,dayWins)*PASS_CFG.PASS_XP.daily))+(cd===6?5*PASS_CFG.PASS_XP.weekly:0);
      passStep(mXp,qXp);
    }
    // ----- gasto de moedas (HIP): loja diária de cartas e evolução gulosa -----
    if(S.cleared>=10)S.cidDays=(S.cidDays||0)+1;
    if(E.CIDPRI!=="last")cidStart();
    const res=Math.min(S.coins,S.cidRes||0);S.coins-=res; // reserva da obra (CIDPRI=save) fica fora da loja e da evolução
    if(E.SHOP!=="0"){ // 2 ofertas de Comum (18 cartas, 150) e 2 de Raro (5 cartas, 350) de heróis que o jogador tem
      for(const[r,q,pr]of[["C",18,150],["C",18,150],["R",5,350],["R",5,350]]){
        const own=Object.keys(S.owned).filter(id=>RAR_OF[id]===r&&S.lv[id]<CAP);if(!own.length||S.coins<pr)continue;
        const id=own[Math.floor(rnd()*own.length)];S.coins-=pr;S.spentShop+=pr;S.cards[id]+=q;
      }
    }
    for(let g=0;g<500;g++){ // evolui sempre o herói de menor nível que der (cartas e moedas)
      let best=null;for(const id in S.owned){const lv=S.lv[id];if(lv>=CAP)continue;const need=cardsNeed(RAR_OF[id],lv);if(S.cards[id]>=need&&S.coins>=upCost(lv)&&(!best||lv<S.lv[best]))best=id}
      if(!best)break;const lv=S.lv[best];S.cards[best]-=cardsNeed(RAR_OF[best],lv);S.coins-=upCost(lv);S.spentUp+=upCost(lv);S.lv[best]++;S.ups++;
    }
    // Forja Lendária (HIP): depois de evoluir, gasta o que passar de uma reserva de 3.000 moedas em cartas do Lendário de menor nível
    if(E.FORGE!=="0"&&FORGE_L){const fp=E.FP?+E.FP:FORGE_L.price;
      for(let n=0;n<30;n++){const ls=ALL_L.filter(id=>S.owned[id]&&S.lv[id]<CAP).sort((a,b)=>S.lv[a]-S.lv[b]);if(!ls.length)break;
        const pr=Math.round(fp*Math.pow(FORGE_L.mult,n));if(S.coins-pr<3000)break;S.coins-=pr;S.spentForge=(S.spentForge||0)+pr;S.cards[ls[0]]++;S.forged=(S.forged||0)+1}
      for(let g=0;g<200;g++){let best=null;for(const id in S.owned){const lv=S.lv[id];if(lv>=CAP)continue;const need=cardsNeed(RAR_OF[id],lv);if(S.cards[id]>=need&&S.coins>=upCost(lv)&&(!best||lv<S.lv[best]))best=id}
        if(!best)break;const lv=S.lv[best];S.cards[best]-=cardsNeed(RAR_OF[best],lv);S.coins-=upCost(lv);S.spentUp+=upCost(lv);S.lv[best]++;S.ups++}}
    S.coins+=res;
    if(E.CIDPRI==="last")cidStart();
    if(S.day===30){S.coinsD30=S.coins;S.lvD30=avgLv(S)}
    if(S.day===60)S.lvD60=avgLv(S);
    if([7,14,30,60,90,120].includes(S.day))(S.snapC=S.snapC||{})[S.day]={pl:plvlOf(S.xp),st:Object.values(S.stars).reduce((a,b)=>a+b,0),h5:Object.keys(S.owned).filter(h=>S.lv[h]>=5).length,cl:S.cleared,mx:Object.keys(S.owned).reduce((m,h)=>Math.max(m,S.lv[h]),1)};
    if(S.day===180||S.day===365){const l=ALL_L.filter(id=>S.owned[id]),c=Object.keys(RAR_OF).filter(id=>RAR_OF[id]==="C"&&S.owned[id]);S["snap"+S.day]={L:l.length?l.reduce((a,id)=>a+S.lv[id],0)/l.length:0,C:c.length?c.reduce((a,id)=>a+S.lv[id],0)/c.length:0,coins:S.coins}}
    {const ids=Object.keys(RAR_OF),own=ids.filter(id=>S.owned[id]).length,mx=ids.filter(id=>S.owned[id]&&S.lv[id]>=10).length; // marcos da coleção
     if(S.allOwn===null&&own===ids.length)S.allOwn=S.day;if(S.halfMax===null&&mx>=ids.length/2)S.halfMax=S.day;if(S.allMax===null&&mx===ids.length)S.allMax=S.day}
    if(mode==="atual")while(S.gems>=180){S.gems-=180;S.gemSpentBuy+=180;give("o")} // HIP: compra Ouro com toda gema
  }
  return S;
}
function pctD(a){const s=a.filter(x=>x!==null).sort((x,y)=>x-y);if(s.length<a.length*0.5)return">"+DAYS;return s[Math.floor(s.length/2)]+"(med)"}
function avgLv(S){const ids=Object.keys(S.owned);return ids.length?ids.reduce((a,id)=>a+S.lv[id],0)/ids.length:0}
const pct=(a,p)=>{const s=a.filter(x=>x!==null).sort((x,y)=>x-y);if(s.length<a.length*p+0.5)return">60";return s[Math.floor((a.length-1)*p)]};
for(const pn in PROFILES)for(const mode of(E.ONLY?["novo"]:["atual","novo"])){
  const R=[];for(let i=0;i<SEEDS;i++){seed=i*7919+13;R.push(run(PROFILES[pn],mode))}
  const avg=f=>Math.round(R.reduce((a,s)=>a+f(s),0)/R.length);
  const fl=R.map(s=>s.firstL),al=R.map(s=>s.allL),l3=R.map(s=>s.l3==null?null:s.l3);
  console.log([pn,mode,"1ºL p10/med/p90",pct(fl,.1),pct(fl,.5),pct(fl,.9),"3L",pct(l3,.1),pct(l3,.5),pct(l3,.9),ALL_L.length+"L",pct(al,.1),pct(al,.5),pct(al,.9),
   "abertos m/p/o/l",avg(s=>s.opened.m),avg(s=>s.opened.p),avg(s=>s.opened.o),avg(s=>s.opened.l),
   "perdidos m/p/o",avg(s=>s.lost.m),avg(s=>s.lost.p),avg(s=>s.lost.o),"moedas",avg(s=>s.coins),"gemas sobra",avg(s=>s.gems),"gemas pulo",avg(s=>s.gemSpentSkip),"fases",avg(s=>s.cleared),...(E.PASS==="1"&&mode==="novo"?["passe d28 nv",avg(s=>s.passLv28)]:[])].join(" | "));
  if(E.CARDS!=="0"){const a1=f=>(R.reduce((a,s)=>a+f(s),0)/R.length);
    console.log(["   moedas: ganhas",avg(s=>s.coins+s.spentUp+s.spentShop),"gastas evolução",avg(s=>s.spentUp),"gastas loja",avg(s=>s.spentShop),"saldo d30",avg(s=>s.coinsD30),"saldo d60",avg(s=>s.coins),
      "| nível médio d30",a1(s=>s.lvD30).toFixed(2),"d60",a1(s=>avgLv(s)).toFixed(2),"| evoluções",avg(s=>s.ups),"| dias p/ ter todos",pctD(R.map(s=>s.allOwn)),"| metade no nv10",pctD(R.map(s=>s.halfMax)),"| todos no nv10",pctD(R.map(s=>s.allMax)),"| d180 C/L/moedas",a1(s=>s.snap180?s.snap180.C:0).toFixed(1)+"/"+a1(s=>s.snap180?s.snap180.L:0).toFixed(1)+"/"+avg(s=>s.snap180?s.snap180.coins:0),"| d365 C/L/moedas",a1(s=>s.snap365?s.snap365.C:0).toFixed(1)+"/"+a1(s=>s.snap365?s.snap365.L:0).toFixed(1)+"/"+avg(s=>s.snap365?s.snap365.coins:0),"| nv médio d60",a1(s=>s.lvD60||0).toFixed(2),"| forjadas",avg(s=>s.forged||0),"| Lend. nv médio",a1(s=>{const l=ALL_L.filter(id=>s.owned[id]);return l.length?l.reduce((a,id)=>a+s.lv[id],0)/l.length:0}).toFixed(2)].join(" "));}
  if(E.CIDSNAP==="1"){const md=a=>{const s=a.slice().sort((x,y)=>x-y);return s[Math.floor(s.length/2)]};
    console.log("   marcos (mediana) dia: nível jogador / estrelas / heróis nv5+ / fases / maior herói",[7,14,30,60,90,120].filter(d=>d<=DAYS).map(d=>d+":"+md(R.map(s=>s.snapC[d].pl))+"/"+md(R.map(s=>s.snapC[d].st))+"/"+md(R.map(s=>s.snapC[d].h5))+"/"+md(R.map(s=>s.snapC[d].cl))+"/"+md(R.map(s=>s.snapC[d].mx))).join("  "));}
  if(E.CID==="1"){const md=a=>{const s=a.filter(x=>x!=null).sort((x,y)=>x-y);return s.length<a.length/2?">"+DAYS:s[Math.floor(s.length/2)]};
    console.log("   Cidadela: moedas gastas",avg(s=>s.cid.spent),"| baús m/p/o/l",["m","p","o","l"].map(k=>(R.reduce((a,s)=>a+s.cid.chest[k],0)/R.length).toFixed(1)).join("/"),
      "| dia (mediana) do estágio 2/3/4:",Object.keys(CID_CFG).map(id=>id+" "+[2,3,4].map(t=>md(R.map(s=>s.cid.at[id+t]==null?null:s.cid.at[id+t]))).join("/")).join("  "));}
}
