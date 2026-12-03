function drawChest(t,size){
  const el=document.createElement("canvas"),S=size*2,k=CHESTS[t].col;el.width=el.height=S;el.style.width=el.style.height=size+"px";el.className="ico";
  const c=el.getContext("2d");c.scale(S,S);c.lineWidth=0.035;c.strokeStyle="#141b18";c.lineJoin="round";
  const g=c.createLinearGradient(0,0.2,0,0.9);g.addColorStop(0,k[0]);g.addColorStop(1,k[1]);
  c.fillStyle="#0006";c.beginPath();c.ellipse(0.5,0.88,0.4,0.06,0,0,7);c.fill();
  c.beginPath();c.rect(0.12,0.46,0.76,0.4);c.fillStyle=g;c.fill();c.stroke();
  c.beginPath();c.moveTo(0.12,0.46);c.quadraticCurveTo(0.12,0.16,0.5,0.16);c.quadraticCurveTo(0.88,0.16,0.88,0.46);c.closePath();c.fillStyle=k[0];c.fill();c.stroke();
  c.fillStyle=k[2];for(const x of[0.2,0.72]){c.beginPath();c.rect(x,0.19,0.08,0.67);c.fill();c.stroke()}
  c.beginPath();c.rect(0.12,0.43,0.76,0.06);c.fill();c.stroke();
  c.beginPath();c.rect(0.43,0.4,0.14,0.18);c.fillStyle="#e4b548";c.fill();c.stroke();c.fillStyle=t==="l"?"#d79bff":"#141b18";c.beginPath();c.arc(0.5,0.48,t==="l"?0.04:0.025,0,7);c.fill();
  return el;
}
let mSub="day",aCat="bat";
function countReadyDaily(){
  const q=quests();let r=0,all=0;
  q.ids.forEach((qi,i)=>{const m=QUESTS[qi],p=Math.min(m.n,q.prog[m.k]||0);if(q.done[i])all++;else if(p>=m.n)r++});
  if(!q.done.b&&all>=3)r++;
  return r;
}
function countReadyWeekly(){
  const wq=weeklyQuests();let r=0,all=0;
  WEEKLY_Q.forEach((m,i)=>{const p=Math.min(m.n,wq.prog[m.k]||0);if(wq.done[i])all++;else if(p>=m.n)r++});
  if(!wq.done.b&&all>=WEEKLY_Q.length)r++;
  if(weekSchool()&&!wq.done.sw&&weekSchoolProg()>=WEEK_SCH.winsGoal)r++;
  return r;
}
function countReadyAch(cat){
  let r=0;
  for(const a of ACH){
    if(cat&&a.cat!==cat)continue;
    const cl=P.ach[a.id]||0;if(cl>=3)continue;
    const val=a.v();
    for(let lv=cl;lv<3;lv++)if(val>=a.g[lv])r++;
  }
  return r;
}
function countReadyRealmChests(){
  let r=0;
  for(let ri=0;ri<REALMS.length;ri++){
    const tot=realmStars(ri);
    for(const[needSt]of REALM_CHESTS)if(!P.rChests[ri+"_"+needSt]&&tot>=needSt)r++;
  }
  return r;
}
function renderQuests(){
  const rDay=countReadyDaily(),rWk=countReadyWeekly(),rAch=countReadyAch(),rCal=calReady()?1:0;
  $("msDay").textContent=rDay||"";$("msWk").textContent=rWk||"";$("msAch").textContent=rAch||"";$("msCal").textContent=rCal||"";
  $("tmN").textContent=(rDay+rWk+rAch+rCal)||"";
  const tfN=$("tfN");if(tfN)tfN.textContent=countReadyRealmChests()||"";
  document.querySelectorAll(".mTabs button[data-mt]").forEach(b=>b.setAttribute("aria-selected",b.dataset.mt===mSub));
  const box=$("quests"),head=$("mSecHead"),sub=$("mSecSub"),cats=$("aCats");
  box.textContent="";cats.hidden=mSub!=="ach";
  const misIcoKey=k=>k==="fuse"||k==="fus"?"ico_mis_fusao":k==="chest"||k==="bau"?"ico_mis_bau":k==="hero"||k==="upg"||k==="summon"?"ico_mis_heroi":"ico_mis_vitoria";
  const row=(title,subT,prog,goal,done,label,onClaim,icoKey)=>{
    const el=document.createElement("div");el.className="qs"+(done?" done":"");const tx=document.createElement("div");tx.className="tx";
    const nm=document.createElement("div");nm.className="nm";
    if(icoKey&&typeof uiIcoEl==="function")nm.appendChild(uiIcoEl(icoKey,"misIco"));
    nm.append(title);
    const mt=document.createElement("div");mt.className="mt";mt.textContent=subT;
    const pb=document.createElement("div");pb.className="pb";const i=document.createElement("i");i.style.width=Math.min(100,prog/Math.max(1,goal)*100)+"%";pb.appendChild(i);tx.append(nm,mt,pb);
    const b=document.createElement("button");b.className="btn go";b.textContent=done?"Resgatado":label;b.disabled=done||prog<goal;
    b.onclick=()=>{if(b.disabled)return;onClaim();persist();sfx("discover");renderHome()};el.append(tx,b);box.appendChild(el)};

  if(mSub==="day"){
    head.firstElementChild.textContent="Missões de hoje";sub.textContent="Renova em "+fmtMidnight();sub.dataset.cd="day";
    const q=quests();let all=0;
    q.ids.forEach((qi,i)=>{const m=QUESTS[qi],p=Math.min(m.n,q.prog[m.k]||0);if(q.done[i])all++;
      row(m.t,p+"/"+m.n,p,m.n,!!q.done[i],"+"+m.c+" moedas",()=>{q.done[i]=1;P.coins+=m.c;if(typeof passAddXp==="function")passAddXp(PASS_XP.daily,"quest");hToast("+"+m.c+" moedas!")},misIcoKey(m.k))});
    row("Bônus do dia","Resgate as três missões para ganhar um Baú de Prata e 5 gemas",all,3,!!q.done.b,"Prata + 5 gemas",()=>{q.done.b=1;P.gems+=5;if(typeof passAddXp==="function")passAddXp(PASS_XP.dailyBonus,"quest");hToast(chestToast("p",grantChest("p"))+" +5 gemas.")},"ico_mis_bau");
  }else if(mSub==="wk"){
    head.firstElementChild.textContent="Missões semanais";sub.textContent="Renova em "+fmtNextMonday();sub.dataset.cd="wk";
    const wq=weeklyQuests();let all=0;
    const wsS=weekSchool();
    if(wsS){const nmS=SCH[wsS].n,pS=weekSchoolProg();
      row("Escola da Semana: "+nmS,weekSchoolBonusText()+" Missão: vença "+WEEK_SCH.winsGoal+" fases com "+WEEK_SCH.minDeck+"+ heróis de "+nmS+" no deck ("+pS+"/"+WEEK_SCH.winsGoal+").",pS,WEEK_SCH.winsGoal,!!wq.done.sw,"Baú da Escola",()=>{
        wq.done.sw=1;P.chests.e=(P.chests.e||0)+1;persist(true);openChest("e",wsS)},"ico_sch_"+wsS);
      const last=$("quests").lastElementChild;if(last){last.classList.add("qsWeek");last.style.setProperty("--wsc",SCH[wsS].c)}
    }
    WEEKLY_Q.forEach((m,i)=>{const p=Math.min(m.n,wq.prog[m.k]||0);if(wq.done[i])all++;
      row(m.t,p+"/"+m.n,p,m.n,!!wq.done[i],"+"+m.g+" gemas",()=>{wq.done[i]=1;P.gems+=m.g;if(typeof passAddXp==="function")passAddXp(PASS_XP.weekly,"quest");hToast("+"+m.g+" gemas!")},misIcoKey(m.k))});
    row("Bônus semanal","Complete todas as 5 missões da semana para ganhar um Baú de Ouro",all,WEEKLY_Q.length,!!wq.done.b,"Baú de Ouro",()=>{wq.done.b=1;hToast(chestToast("o",grantChest("o")))},"ico_mis_bau");
  }else if(mSub==="ach"){
    const totDone=ACH.reduce((s,a)=>s+(P.ach[a.id]||0),0);
    head.firstElementChild.textContent="Conquistas ("+totDone+"/"+(ACH.length*3)+")";sub.textContent="Permanentes · Bronze, Prata e Ouro";delete sub.dataset.cd;
    cats.textContent="";
    for(const ct of ACH_CATS){
      const b=document.createElement("button");b.setAttribute("aria-selected",aCat===ct.id);
      const em=document.createElement("em");em.textContent=countReadyAch(ct.id)||"";
      b.append(ct.n,em);b.onclick=()=>{aCat=ct.id;renderQuests()};cats.appendChild(b);
    }
    const tNames=["Bronze","Prata","Ouro"];
    const list=ACH.filter(a=>a.cat===aCat);
    list.sort((a,b)=>{
      const ca=P.ach[a.id]||0,cb=P.ach[b.id]||0;
      const ra=ca<3&&a.v()>=a.g[ca]?1:0,rb=cb<3&&b.v()>=b.g[cb]?1:0;
      if(ra!==rb)return rb-ra;
      if((ca>=3)!==(cb>=3))return ca>=3?1:-1;
      return 0;
    });
    for(const a of list){
      const cl=P.ach[a.id]||0,val=a.v(),doneAll=cl>=3,lv=doneAll?2:cl,goal=a.g[lv],rew=a.r[lv],can=!doneAll&&val>=goal;
      const el=document.createElement("div");el.className="ach t"+(lv+1)+(doneAll?" done":"");
      const tx=document.createElement("div");tx.className="tx";
      const nm=document.createElement("div");nm.className="nm";
      const tr=document.createElement("span");tr.className="tr t"+(lv+1);
      if(typeof uiIcoEl==="function")tr.appendChild(uiIcoEl(["ico_ach_bronze","ico_ach_prata","ico_ach_ouro"][lv],"achIco"));
      tr.append(doneAll?"Ouro ✓":tNames[lv]);
      nm.append(a.n,tr);
      const mt=document.createElement("div");mt.className="mt";
      mt.textContent=a.d+" · "+Math.min(val,goal).toLocaleString("pt-BR")+"/"+goal.toLocaleString("pt-BR")+" ("+a.g.map(x=>x.toLocaleString("pt-BR")).join(" / ")+")";
      const pb=document.createElement("div");pb.className="pb";const i=document.createElement("i");i.style.width=Math.min(100,val/Math.max(1,goal)*100)+"%";pb.appendChild(i);
      tx.append(nm,mt,pb);
      const btn=document.createElement("button");btn.className="btn go";
      if(doneAll){btn.textContent="Completa";btn.disabled=true}
      else{btn.append("+",String(rew)," ",curIco("g"));btn.disabled=!can}
      btn.onclick=()=>{if(btn.disabled)return;P.ach[a.id]=cl+1;P.gems+=rew;persist();sfx("gem");hToast(a.n+" ("+tNames[lv]+"): +"+rew+" gemas!");renderHome()};
      el.append(tx,btn);box.appendChild(el);
    }
  }else if(mSub==="cal"){
    const cal=calState(),ready=calReady();
    head.firstElementChild.textContent="";
    if(typeof uiIcoEl==="function")head.firstElementChild.appendChild(uiIcoEl("ico_calendario","calIco"));
    head.firstElementChild.append(" Calendário de Entrada (7 dias)");
    sub.textContent=ready?"Recompensa de hoje disponível!":"Próximo dia em "+fmtMidnight();
    if(!ready)sub.dataset.cd="day";else delete sub.dataset.cd;
    const note=document.createElement("div");note.className="pMod";
    note.innerHTML="<b>Sem perder progresso:</b> se você faltar um dia, o calendário continua exatamente de onde parou. Dias resgatados: <b>"+(P.st.logins||0)+"</b>.";
    const grid=document.createElement("div");grid.className="calGrid";
    CAL_REWS.forEach((cr,idx)=>{
      const got=idx<cal.step,isNow=idx===cal.step&&ready;
      const d=document.createElement("div");d.className="calDay"+(cr.day===7?" d7":"")+(got?" got":isNow?" now":"");
      const tx=document.createElement("div");
      const dn=document.createElement("div");dn.className="dn";dn.textContent="Dia "+cr.day;
      const dr=document.createElement("div");dr.className="dr";dr.textContent=cr.lbl;
      tx.append(dn,dr);
      const ico=cr.chest?drawChest(cr.chest,cr.day===7?42:34):curIco(cr.gems?"g":"c");
      const btn=document.createElement("button");btn.className="btn go";
      btn.textContent=got?"Resgatado":isNow?"Resgatar":(idx===cal.step?"Volte amanhã":"Bloqueado");
      btn.disabled=!isNow;
      btn.onclick=()=>{
        if(btn.disabled)return;
        if(cr.coins)P.coins+=cr.coins;
        if(cr.gems)P.gems+=cr.gems;
        const calRes=cr.chest?grantChest(cr.chest):null;
        cal.last=today();cal.step++;
        if(cal.step>=7){cal.step=0;cal.cycles=(cal.cycles||0)+1}
        track("logins");persist();sfx(cr.day===7?"win":"discover");
        hToast("Dia "+cr.day+": "+cr.lbl+"!"+(calRes?" "+chestToast(cr.chest,calRes):""));renderHome();
      };
      if(cr.day===7)d.append(ico,tx,btn);else d.append(dn,ico,dr,btn);
      grid.appendChild(d);
    });
    box.append(note,grid);
  }
}
document.querySelectorAll(".mTabs button[data-mt]").forEach(b=>b.onclick=()=>{mSub=b.dataset.mt;renderQuests()});
