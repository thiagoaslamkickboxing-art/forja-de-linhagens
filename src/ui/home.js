let _lastPlvl=0;
function renderHome(){
  const lv=plvl(),a=need(lv),b=need(lv+1);
  $("hLvl").textContent=lv;$("hXp").style.width=Math.round((P.xp-a)/(b-a)*100)+"%";
  if(_lastPlvl>0&&lv>_lastPlvl){
    const bdg=document.querySelector("#home .lvl .badge");
    if(bdg){
      bdg.classList.remove("lvl-pop");void bdg.offsetWidth;bdg.classList.add("lvl-pop");
      if(typeof burstAt==="function")burstAt(bdg,{n:36,col:["#ffd86b","#fff4c0","#ff8c2a"],spd:240,star:true,life:1.0});
      if(window.MENUFX&&window.MENUFX.on&&bdg.getBoundingClientRect){const rc=bdg.getBoundingClientRect();window.MENUFX.claim(rc.left+rc.width/2,rc.top+rc.height/2,"#ffd86b")}
    }
  }
  _lastPlvl=lv;
  $("hXpT").textContent="";const xb=document.createElement("b");xb.textContent=(P.xp-a)+"/"+(b-a)+" XP";$("hXpT").append(xb," · próximo nível: "+plvlNextRew());
  let nx="";for(let l=lv+1;l<=12&&!nx;l++){const u=unlocksAt(l);if(u.length)nx="Nível "+l+" libera: "+u.join(", ")+"."}
  $("hNext").textContent=nx||"Todas as fusões liberadas. Cada nível dá "+plvlNextRew()+".";
  {const ce=$("hCoins"),ge=$("hGems");
    if(ce.textContent!==""&&ce.textContent!==String(P.coins)){const p=ce.parentElement;if(p){p.classList.remove("val-pop");void p.offsetWidth;p.classList.add("val-pop")}}
    if(ge.textContent!==""&&ge.textContent!==String(P.gems)){const p=ge.parentElement;if(p){p.classList.remove("val-pop");void p.offsetWidth;p.classList.add("val-pop")}}
    ce.textContent=P.coins;ge.textContent=P.gems;
  }
  if(typeof grimBtnRefresh==="function"){grimBtnN=-1;grimBtnRefresh()}{const gs=$("hGrimSub");if(gs&&!$("hGrim").classList.contains("hasNew"))gs.textContent="Versões descobertas: "+foundVerCount()+"/"+(FUSED.length*RAR_ORD.length)}renderHeroes();renderChests();renderShop();renderQuests();
  if(typeof renderPass==="function")renderPass();
  {const bdg=document.querySelector("#home .lvl .badge");if(bdg)bdg.classList.toggle("cos-t1",!!(P.cos&&P.cos.lvlFrame==="t1"))}
  {const nx=nextOpenStage(),ps=$("tPlayS");if(ps)ps.textContent=nx?("Fase "+(nx.r+1)+"-"+nx.s):""}
  renderRealmMap();renderChallenges();
  if(typeof renderCitadel==="function")renderCitadel();
}
const mBgCv=$("menuBgFx"),mBgCtx=mBgCv.getContext("2d");
const mRedMQ=window.matchMedia?window.matchMedia("(prefers-reduced-motion: reduce)"):null;
let mBgW=0,mBgH=0,mBgDp=1,mEmbers=[],mFlies=[],mBgTime=0,mBgShown=false;
function mReduced(){return !!(mRedMQ&&mRedMQ.matches)}
function forgePos(){
  const fb=$("cidB_forja");
  if(fb&&fb.offsetParent&&$("home")&&$("home").dataset.tab==="F"){
    const rc=fb.getBoundingClientRect();
    if(rc.width>0&&rc.height>0)return[rc.left+rc.width*0.5,rc.top+rc.height*0.44,Math.min(rc.width,rc.height)*2.2];
  }
  const iw=1080,ih=1920,sc2=Math.max(mBgW/iw,mBgH/ih),dw=iw*sc2,dh=ih*sc2;
  const ox=(mBgW-dw)/2,oy=(mBgH-dh)/2;
  return[ox+dw*0.415,oy+dh*0.515,Math.min(dw,dh)];
}
function spawnEmber(init){
  const[fx,fy,sc2]=forgePos();
  const spread=Math.max(18,sc2*0.045);
  return{
    x:fx+(Math.random()-.5)*spread,
    y:init?fy-Math.random()*mBgH*0.42:fy+(Math.random()-.5)*12,
    vx:(Math.random()-.5)*14,
    vy:-(22+Math.random()*36)*(mReduced()?0.45:1),
    life:init?Math.random()*3.5:2.2+Math.random()*2.6,
    max:4.2,
    r:1.3+Math.random()*2.3,
    ph:Math.random()*6.283,
    hot:Math.random()
  };
}
function spawnFly(){
  const side=Math.random();
  let x,y;
  if(side<0.38){x=Math.random()*mBgW*0.24;y=mBgH*(0.15+Math.random()*0.78)}
  else if(side<0.76){x=mBgW*(0.76+Math.random()*0.24);y=mBgH*(0.15+Math.random()*0.78)}
  else{x=mBgW*(0.1+Math.random()*0.8);y=mBgH*(0.74+Math.random()*0.22)}
  return{x,y,vx:(Math.random()-.5)*10,vy:(Math.random()-.5)*8,r:1.5+Math.random()*2.2,ph:Math.random()*6.283,sp:1.2+Math.random()*1.8};
}
function initMenuBgFx(){
  const w=window.innerWidth||360,h=window.innerHeight||640;
  mBgDp=Math.min(2,window.devicePixelRatio||1);
  mBgW=w;mBgH=h;
  mBgCv.width=Math.round(w*mBgDp);mBgCv.height=Math.round(h*mBgDp);
  const nE=mReduced()?7:28,nF=mReduced()?5:18;
  mEmbers=[];for(let i=0;i<nE;i++)mEmbers.push(spawnEmber(true));
  mFlies=[];for(let i=0;i<nF;i++)mFlies.push(spawnFly());
}
function showMenuBg(fade){
  const el=$("menuBg");if(!el)return;
  if(!mBgW)initMenuBgFx();
  if(fade){el.classList.remove("in");void el.offsetWidth;requestAnimationFrame(()=>el.classList.add("in"))}
  else el.classList.add("in");
  mBgShown=true;
}
function stepMenuBg(dt){
  if(!document.body.classList.contains("home")||$("menuTabBg").classList.contains("on"))return;
  if(!mBgW)initMenuBgFx();
  const c=mBgCtx,red=mReduced();
  mBgTime+=dt;
  c.setTransform(mBgDp,0,0,mBgDp,0,0);
  c.clearRect(0,0,mBgW,mBgH);
  c.globalCompositeOperation="lighter";
  // brilho pulsante na forja central
  const[fx,fy,sc2]=forgePos();
  const pulse=red?0.78:(0.72+0.2*Math.sin(mBgTime*2.1)+0.08*Math.sin(mBgTime*5.7));
  const rad=Math.max(70,sc2*0.18)*(0.94+0.08*pulse);
  const gr=c.createRadialGradient(fx,fy,2,fx,fy,rad);
  gr.addColorStop(0,`rgba(255,235,165,${0.44*pulse})`);
  gr.addColorStop(0.35,`rgba(255,148,48,${0.26*pulse})`);
  gr.addColorStop(0.7,`rgba(220,76,20,${0.09*pulse})`);
  gr.addColorStop(1,"rgba(220,76,20,0)");
  c.fillStyle=gr;c.beginPath();c.arc(fx,fy,rad,0,6.283);c.fill();
  // brasas subindo da forja
  for(let i=0;i<mEmbers.length;i++){
    const p=mEmbers[i];
    p.life-=dt;
    if(p.life<=0||p.y<-20){mEmbers[i]=spawnEmber(false);continue}
    p.x+=(p.vx+Math.sin(mBgTime*2.4+p.ph)*12)*dt;
    p.y+=p.vy*dt;
    const al=Math.min(1,p.life/0.9,Math.max(0,(p.max-p.life)/0.35))*0.9;
    const col=p.hot>0.45?"255,212,110":"255,126,42";
    const eg=c.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r*3.4);
    eg.addColorStop(0,`rgba(255,248,210,${al})`);
    eg.addColorStop(0.35,`rgba(${col},${al*0.75})`);
    eg.addColorStop(1,`rgba(${col},0)`);
    c.fillStyle=eg;c.beginPath();c.arc(p.x,p.y,p.r*3.4,0,6.283);c.fill();
  }
  // vaga-lumes suaves nas bordas
  const spd=red?0.35:1;
  for(const f of mFlies){
    f.x+=(f.vx+Math.sin(mBgTime*0.9+f.ph)*7)*dt*spd;
    f.y+=(f.vy+Math.cos(mBgTime*0.7+f.ph)*6)*dt*spd;
    if(f.x<-16)f.x=mBgW+14;else if(f.x>mBgW+16)f.x=-14;
    if(f.y<mBgH*0.08)f.y=mBgH*0.92;else if(f.y>mBgH*0.96)f.y=mBgH*0.14;
    const glow=0.22+0.55*(0.5+0.5*Math.sin(mBgTime*f.sp+f.ph));
    const fg=c.createRadialGradient(f.x,f.y,0,f.x,f.y,f.r*4.2);
    fg.addColorStop(0,`rgba(255,252,210,${glow})`);
    fg.addColorStop(0.35,`rgba(220,242,132,${glow*0.6})`);
    fg.addColorStop(1,"rgba(180,230,110,0)");
    c.fillStyle=fg;c.beginPath();c.arc(f.x,f.y,f.r*4.2,0,6.283);c.fill();
  }
  c.globalCompositeOperation="source-over";
}
window.addEventListener("resize",()=>{if(document.body.className!=="game")initMenuBgFx()});
if(mRedMQ&&mRedMQ.addEventListener)mRedMQ.addEventListener("change",initMenuBgFx);
function goHome(){G=null;if(typeof PVPS!=="undefined")PVPS=null;if($("pvpHud"))$("pvpHud").hidden=true;sel=null;openLinTip=null;if($("linTip"))$("linTip").classList.remove("on");$("over").classList.remove("on");$("pause").classList.remove("on");$("tipc").classList.remove("on");$("pre").classList.remove("on");document.body.className="home";renderHome();applyMenuTabBg($("home").dataset.tab);showMenuBg(true);startMenuMusic();if(typeof guideArm==="function")guideArm()}
