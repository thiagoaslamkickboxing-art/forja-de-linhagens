/* ================= progresso ================= */
const LS="forja-progresso-v2";
function defaultGyro(){try{return !(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches)}catch(e){return true}}
let P={v:SAVE_VER,legacySchools:[],xp:0,stars:{},rChests:{},chal:{medals:{},dailyDay:0,weeklyWk:0,weeklyStep:0,weeklyHp:100,weeklyDone:0,puzzles:{},bossWk:0,bossWkGot:{},bossBest:{},oneHpDay:0,speedTop:[]},found:{},foundR:{},bestRar:{},best:0,coins:0,gems:0,bosses:{},heroes:{},deck:[],decks:[{name:"Deck 1",cards:[]},{name:"Deck 2",cards:[]},{name:"Deck 3",cards:[]}],activeDeck:0,chests:{m:0,p:0,o:0,l:0},altar:[],altarLast:0,altarWait:null,bag:null,legCtr:0,plvRew:1,devSeed:0,nick:"",devUsed:0,arch:{own:{F:{lv:1,xp:0}},sel:"F"},esc:null,pass:null,cos:{back:"padrao",lvlFrame:"padrao",own:[]},cid:makeBlankCid(),tut:0,gd:{},pity:0,pityL:0,q:null,wq:null,cal:{step:0,last:0,cycles:0},st:{},ach:{},shop:null,codes:[],cfg:{godVid:"first",introVid:"first",sfxVol:1,fxq:"alto",gyro:defaultGyro()}};
let docRef=null,saving=false,dirty=false;
function mergeP(s){
  if(!s||typeof s!=="object")return;
  const srcVer=Math.floor(Number(s.v)||0);
  const isLegacySave=srcVer<3; // migração de escolas só para saves anteriores à v3
  P.v=SAVE_VER;
  if(!Array.isArray(P.legacySchools))P.legacySchools=[];
  if(Array.isArray(s.legacySchools)){
    for(const sc of s.legacySchools)if(SCH[sc]&&!P.legacySchools.includes(sc))P.legacySchools.push(sc);
  }
  if(isLegacySave&&s.heroes&&typeof s.heroes==="object"){
    for(const k in s.heroes)if(C[k]&&C[k].tier===1&&C[k].s&&!P.legacySchools.includes(C[k].s))P.legacySchools.push(C[k].s);
  }
  P.xp=Math.max(P.xp,Math.floor(Number(s.xp)||0));P.best=Math.max(P.best,Math.floor(Number(s.best)||0));
  for(const k in (s.stars||{})){
    const v=Math.min(3,Math.floor(Number(s.stars[k])||0));if(v<=0)continue;
    if(/^[0-5]$/.test(k)){const nk=k+"-10";P.stars[nk]=Math.max(P.stars[nk]||0,v)}
    else if(/^[0-5]-(?:[1-9]|10)(?:-h)?$/.test(k))P.stars[k]=Math.max(P.stars[k]||0,v);
  }
  for(const k in (s.rChests||{}))if(s.rChests[k]&&/^[0-5]_(?:10|20|30)$/.test(k))P.rChests[k]=1;
  if(s.chal&&typeof s.chal==="object"){
    const sc=s.chal,dc=ensureChalState();
    for(const k in (sc.medals||{}))dc.medals[k]=Math.max(dc.medals[k]||0,Math.min(3,Math.floor(Number(sc.medals[k])||0)));
    dc.dailyDay=Math.max(dc.dailyDay||0,Math.floor(Number(sc.dailyDay)||0));
    dc.oneHpDay=Math.max(dc.oneHpDay||0,Math.floor(Number(sc.oneHpDay)||0));
    dc.weeklyDone=Math.max(dc.weeklyDone||0,Math.floor(Number(sc.weeklyDone)||0));
    if(Number(sc.weeklyWk)===weekId()){dc.weeklyWk=weekId();dc.weeklyStep=Math.max(dc.weeklyStep||0,Math.min(2,Math.floor(Number(sc.weeklyStep)||0)));dc.weeklyHp=Math.max(1,Math.min(100,Math.floor(Number(sc.weeklyHp)||100)))}
    for(const k in (sc.puzzles||{}))if(sc.puzzles[k])dc.puzzles[k]=1;
    if(Number(sc.bossWk)===weekId()){dc.bossWk=weekId();for(const k in (sc.bossWkGot||{}))if(sc.bossWkGot[k])dc.bossWkGot[k]=1}
    for(const k in (sc.bossBest||{})){const t=Number(sc.bossBest[k]);if(t>0)dc.bossBest[k]=dc.bossBest[k]?Math.min(dc.bossBest[k],t):t}
    if(Array.isArray(sc.speedTop)){
      const all=[...dc.speedTop,...sc.speedTop.filter(x=>x&&Number(x.t)>0).map(x=>({t:Number(x.t),d:Number(x.d)||0}))];
      all.sort((a,b)=>a.t-b.t);
      dc.speedTop=all.slice(0,10);
    }
  }
  const hasFR=!!(s.foundR&&typeof s.foundR==="object");
  for(const k in (s.found||{}))if(C[k]){P.found[k]=1;if(C[k].tier>1&&C[k].tier<5&&!hasFR){(P.foundR[k]||(P.foundR[k]={})).C=1}}
  if(hasFR)for(const k in s.foundR)if(C[k]&&C[k].tier>1&&s.foundR[k]&&typeof s.foundR[k]==="object"){const o=P.foundR[k]||(P.foundR[k]={});for(const r of [...RAR_ORD,"D"])if(s.foundR[k][r]){o[r]=1;P.found[k]=1}}
  P.coins=Math.max(P.coins,Math.floor(Number(s.coins)||0));
  P.gems=Math.max(P.gems,Math.floor(Number(s.gems)||0));
  for(const k in (s.bosses||{}))if(s.bosses[k])P.bosses[k]=1;
  for(const k in (s.heroes||{}))if(C[k]&&C[k].tier===1){const h=s.heroes[k]||{},o=P.heroes[k]||{lv:1,cards:0};P.heroes[k]={lv:Math.max(o.lv,Math.min(LV_HARD,Math.max(1,Math.floor(Number(h.lv)||1)))),cards:Math.max(o.cards,Math.floor(Number(h.cards)||0))}}
  for(const k of CHEST_ORD)P.chests[k]=Math.max(P.chests[k]||0,Math.floor(Number((s.chests||{})[k])||0));
  if(Array.isArray(s.altar))P.altar=s.altar.filter(c=>c&&CHEST_TIME[c.t]).slice(0,ALTAR_SLOTS).map(c=>({t:c.t,at:Number(c.at)||Date.now(),end:Number(c.end)||0}));
  P.altarLast=Math.max(0,Number(s.altarLast)||0);
  P.altarWait=(s.altarWait==="o"||s.altarWait==="l")?s.altarWait:null;
  if(s.bag&&Array.isArray(s.bag.seq)&&s.bag.seq.every(k=>CHEST_BAG[k]!=null))P.bag={seq:s.bag.seq.slice(0,200),i:Math.max(0,Math.floor(Number(s.bag.i)||0))};
  P.legCtr=Math.max(0,Math.floor(Number(s.legCtr)||0));
  // v11: último nível do jogador já recompensado. Saves antigos começam no nível atual (sem retroativo).
  {const lvOf=x=>{let l=1;while(x>=25*l*(l+1))l++;return l};const sr=srcVer>=11?Math.floor(Number(s.plvRew)||0):lvOf(Math.floor(Number(s.xp)||0));P.plvRew=Math.max(Math.floor(Number(P.plvRew)||1),sr,1)}
  P.devSeed=Math.max(0,Math.floor(Number(s.devSeed)||0));
  // Sem depender de meta/ranking.js (carrega depois; uma constante dele ainda não existe aqui e abortaria a mescla)
  P.nick=typeof s.nick==="string"?String(s.nick).replace(/[^\p{L}\p{N} _.\-]/gu,"").replace(/\s+/g," ").trim().slice(0,16):(P.nick||"");
  P.devUsed=(Number(s.devUsed)||0)?1:0; // ranking: conta marcada pelo código "tudo liberado"
  if(s.esc&&typeof s.esc==="object"){ // Escalada (v5): fica a versão com mais partidas jogadas; 1ª vez e recordes somam
    const se=s.esc,cur=escState(),sn=(Math.floor(Number(se.w)||0))+(Math.floor(Number(se.l)||0)),cn=cur.w+cur.l;
    const first={...cur.first};for(const k in (se.first||{}))if(se.first[k]&&Number(k)>=2&&Number(k)<=ESC_LEAGUES.length)first[k]=1;
    const maxLg=Math.max(cur.maxLg,Math.floor(Number(se.maxLg)||1));
    if(sn>=cn){P.esc={pts:Math.max(0,Math.floor(Number(se.pts)||0)),maxLg,season:Math.floor(Number(se.season)||0),seasonMax:Math.floor(Number(se.seasonMax)||1),first,w:Math.floor(Number(se.w)||0),l:Math.floor(Number(se.l)||0),hist:Array.isArray(se.hist)?se.hist.filter(h=>h&&h.lg>=1&&h.lg<=ESC_LEAGUES.length).map(h=>({s:Math.floor(Number(h.s)||0),lg:Math.floor(Number(h.lg))})).slice(-12):[],lastReward:null}}
    else{cur.first=first;cur.maxLg=maxLg}
    escState();
  }
  if(Array.isArray(s.deck)&&s.deck.length)P.deck=s.deck.map(String);
  if(Array.isArray(s.decks)){
    P.decks=[0,1,2].map(i=>{
      const d=s.decks[i];
      if(d&&typeof d==="object"){
        const nm=String(d.name||("Deck "+(i+1))).trim().slice(0,20)||("Deck "+(i+1));
        const cards=Array.isArray(d.cards)?d.cards.map(String):[];
        const o={name:nm,cards};if(ARCH[d.arch])o.arch=d.arch; // v10: Arquiteto do deck
        return o;
      }
      return{name:"Deck "+(i+1),cards:[]};
    });
    if(s.activeDeck!=null){const ad=Math.floor(Number(s.activeDeck));if(ad>=0&&ad<=2)P.activeDeck=ad}
  }else if(Array.isArray(s.deck)&&s.deck.length){
    P.decks[0]={name:(P.decks[0]&&P.decks[0].name)||"Deck 1",cards:s.deck.map(String)};
    P.activeDeck=0;
  }
  // Arquitetos (v10): own por união; por Arquiteto fica o maior nível (e o XP desse nível; empate = maior XP)
  if(!P.arch||typeof P.arch!=="object")P.arch={own:{F:{lv:1,xp:0}},sel:"F"};
  if(!P.arch.own||typeof P.arch.own!=="object")P.arch.own={};
  if(s.arch&&typeof s.arch==="object"){
    for(const k in (s.arch.own||{})){
      if(!ARCH[k])continue;const h=s.arch.own[k]||{},o=P.arch.own[k];
      const lv=Math.max(1,Math.min(ARCH_LV.max,Math.floor(Number(h.lv)||1))),xp=Math.max(0,Math.floor(Number(h.xp)||0));
      if(!o||lv>o.lv)P.arch.own[k]={lv,xp};else if(lv===o.lv)o.xp=Math.max(o.xp||0,xp);
    }
    if(ARCH[s.arch.sel])P.arch.sel=s.arch.sel;
  }
  if(s.tut)P.tut=1;P.pity=Math.max(P.pity,Math.floor(Number(s.pity)||0));
  P.pityL=Math.max(P.pityL||0,Math.min(FUSION_PITY_MAX,Math.max(0,Math.floor(Number(s.pityL)||0))));
  for(const k in (s.bestRar||{}))if(C[k]&&RAR[s.bestRar[k]])updateBestRar(k,s.bestRar[k]);
  syncBestRar();
  if(s.q&&typeof s.q==="object"&&Array.isArray(s.q.ids)&&Number(s.q.day)>=((P.q&&P.q.day)||0))P.q={day:Number(s.q.day),ids:s.q.ids.map(Number).filter(i=>QUESTS[i]).slice(0,3),prog:{...(s.q.prog||{})},done:{...(s.q.done||{})}};
  if(s.wq&&typeof s.wq==="object"&&Number(s.wq.wk)>=((P.wq&&P.wq.wk)||0))P.wq={wk:Number(s.wq.wk),prog:{...(s.wq.prog||{})},done:{...(s.wq.done||{})}};
  if(s.cal&&typeof s.cal==="object"){const sc=s.cal;if((Number(sc.last)||0)>=(P.cal.last||0))P.cal={step:Math.max(0,Math.min(6,Math.floor(Number(sc.step)||0))),last:Math.floor(Number(sc.last)||0),cycles:Math.max(P.cal.cycles||0,Math.floor(Number(sc.cycles)||0))}}
  for(const k in (s.st||{}))P.st[k]=Math.max(P.st[k]||0,Math.floor(Number(s.st[k])||0));
  for(const k in (s.ach||{}))P.ach[k]=Math.max(P.ach[k]||0,Math.min(3,Math.floor(Number(s.ach[k])||0)));
  if(s.shop&&typeof s.shop==="object"&&Number(s.shop.day)>=((P.shop&&P.shop.day)||0))P.shop={day:Number(s.shop.day),ref:Math.min(3,Math.max(0,Math.floor(Number(s.shop.ref)||0))),bought:{...(s.shop.bought||{})}};
  if(Array.isArray(s.codes))P.codes=[...new Set([...P.codes,...s.codes.map(String)])];
  if(s.cfg&&typeof s.cfg==="object"){
    if(!P.cfg||typeof P.cfg!=="object")P.cfg={godVid:"first",introVid:"first",musicVol:0.8,sfxVol:1,fxq:"alto",gyro:defaultGyro()};
    if(s.cfg.godVid==="always"||s.cfg.godVid==="first"||s.cfg.godVid==="off")P.cfg.godVid=s.cfg.godVid;
    if(s.cfg.introVid==="always"||s.cfg.introVid==="first"||s.cfg.introVid==="off")P.cfg.introVid=s.cfg.introVid;
    if(s.cfg.musicVol!=null&&!isNaN(Number(s.cfg.musicVol)))P.cfg.musicVol=Math.max(0,Math.min(1,Number(s.cfg.musicVol)));
    if(s.cfg.sfxVol!=null&&!isNaN(Number(s.cfg.sfxVol)))P.cfg.sfxVol=Math.max(0,Math.min(1,Number(s.cfg.sfxVol)));
    if(s.cfg.fxq==="alto"||s.cfg.fxq==="medio"||s.cfg.fxq==="baixo")P.cfg.fxq=s.cfg.fxq;
    if(typeof s.cfg.gyro==="boolean")P.cfg.gyro=s.cfg.gyro;
  }
  // Passe da Forja (v8): mesma temporada faz união de resgates (anti-duplicação); temporada mais nova vence
  if(s.pass&&typeof s.pass==="object"){
    const sp=s.pass,cur=P.pass&&typeof P.pass==="object"?P.pass:null;
    const sS=Math.max(0,Math.floor(Number(sp.s)||0)),cS=cur?Math.max(0,Math.floor(Number(cur.s)||0)):0;
    const normArr=a=>Array.isArray(a)?[...new Set(a.map(n=>Math.floor(Number(n))).filter(n=>n>=1&&n<=PASS_TIERS))].sort((x,y)=>x-y):[];
    if(!cur||sS>cS){
      P.pass={s:sS,xp:Math.max(0,Math.floor(Number(sp.xp)||0)),day:Math.max(0,Math.floor(Number(sp.day)||0)),dayXp:Math.max(0,Math.floor(Number(sp.dayXp)||0)),fc:normArr(sp.fc),pc:normArr(sp.pc),prem:sp.prem?1:0,extra:Math.max(0,Math.min(PASS_EXTRA_MAX,Math.floor(Number(sp.extra)||0)))};
    }else if(sS===cS){
      const spDay=Math.max(0,Math.floor(Number(sp.day)||0)),cDay=Math.max(0,Math.floor(Number(cur.day)||0));
      P.pass={
        s:cS,
        xp:Math.max(Math.floor(Number(cur.xp)||0),Math.floor(Number(sp.xp)||0)),
        day:Math.max(cDay,spDay),
        dayXp:spDay>cDay?Math.max(0,Math.floor(Number(sp.dayXp)||0)):spDay<cDay?Math.max(0,Math.floor(Number(cur.dayXp)||0)):Math.max(Math.floor(Number(cur.dayXp)||0),Math.floor(Number(sp.dayXp)||0)),
        fc:normArr([...(cur.fc||[]),...(sp.fc||[])]),
        pc:normArr([...(cur.pc||[]),...(sp.pc||[])]),
        prem:(cur.prem||sp.prem)?1:0,
        extra:Math.max(Math.floor(Number(cur.extra)||0),Math.min(PASS_EXTRA_MAX,Math.floor(Number(sp.extra)||0)))
      };
    }
  }
  // Cosméticos (v8): união de possuídos; mantém equipado se válido
  if(!P.cos||typeof P.cos!=="object")P.cos={back:"padrao",lvlFrame:"padrao",own:[]};
  if(s.cos&&typeof s.cos==="object"){
    const own=new Set([...(Array.isArray(P.cos.own)?P.cos.own:[]),...(Array.isArray(s.cos.own)?s.cos.own:[])].map(String));
    P.cos.own=[...own];
    if(s.cos.back==="padrao"||own.has("back:"+s.cos.back))P.cos.back=s.cos.back;
    if(s.cos.lvlFrame==="padrao"||own.has("lvlFrame:"+s.cos.lvlFrame))P.cos.lvlFrame=s.cos.lvlFrame;
  }
  // Guias vistos (v12): união dos ids; saves antigos com progresso não repetem o que já conhecem
  if(!P.gd||typeof P.gd!=="object"||Array.isArray(P.gd))P.gd={};
  if(s.gd&&typeof s.gd==="object")for(const k in s.gd)if(s.gd[k]&&/^[a-z0-9_]{1,12}$/.test(k))P.gd[k]=1;
  if(srcVer<12&&hasRealProgress(s))guidesMigrate(P);
  // Cidadela (v13): cada prédio começa no estágio 1; mescla mantém o maior estágio, obra ativa válida e contadores
  if(!P.cid||typeof P.cid!=="object")P.cid=makeBlankCid();
  if(!P.cid.b||typeof P.cid.b!=="object")P.cid.b={};
  if(!P.cid.n||typeof P.cid.n!=="object")P.cid.n={diario:0,semanal:0};
  for(const id of CID_ORDER)P.cid.b[id]=Math.max(1,Math.min(4,Math.floor(Number(P.cid.b[id])||1)));
  if(s.cid&&typeof s.cid==="object"){
    if(s.cid.b&&typeof s.cid.b==="object"){
      for(const id of CID_ORDER){
        const sv=Math.max(1,Math.min(4,Math.floor(Number(s.cid.b[id])||1)));
        P.cid.b[id]=Math.max(P.cid.b[id]||1,sv);
      }
    }
    if(s.cid.n&&typeof s.cid.n==="object"){
      P.cid.n.diario=Math.max(P.cid.n.diario||0,Math.floor(Number(s.cid.n.diario)||0));
      P.cid.n.semanal=Math.max(P.cid.n.semanal||0,Math.floor(Number(s.cid.n.semanal)||0));
    }
    const ob=s.cid.obra;
    if(ob&&typeof ob==="object"&&CID_B[ob.id]){
      const to=Math.floor(Number(ob.to)||0),end=Number(ob.end)||0;
      if(to>=2&&to<=4&&end>0&&(P.cid.b[ob.id]||1)<to){
        if(!P.cid.obra||end<P.cid.obra.end){
          P.cid.obra={id:ob.id,to,end,minutes:Math.max(1,Math.floor(Number(ob.minutes)||1)),chest:(ob.chest&&CHESTS[ob.chest])?ob.chest:null};
        }
      }
    }
  }
}
