/* ================= "juice" da interface: partículas, flash, contadores, vibração ================= */
// Só visual: nada aqui lê ou muda P/G além do que já foi decidido. Com "Efeitos: Baixo" (body.fx-low) ou
// prefers-reduced-motion, tudo vira o comportamento antigo (sem partículas, sem flash, sem vibração).
let juiceWarned=false;
function juiceWarn(e){if(!juiceWarned){juiceWarned=true;console.warn("[juice] efeito de interface falhou e foi pulado:",e)}}
function fxRich(){
  if(document.body.classList.contains("fx-low"))return false;
  try{return !(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches)}catch(e){return true}
}
function haptic(p){try{if(fxRich()&&navigator.vibrate)navigator.vibrate(p)}catch(e){}}
// camada de partículas por cima de tudo (pointer-events:none), criada no primeiro uso
const JZ={cv:null,cx:null,ps:[],raf:0,last:0,dp:1};
function juiceResize(){if(!JZ.cv)return;JZ.dp=Math.min(2,window.devicePixelRatio||1);JZ.cv.width=Math.round(innerWidth*JZ.dp);JZ.cv.height=Math.round(innerHeight*JZ.dp)}
function juiceCanvas(){
  if(JZ.cv)return JZ.cv;
  const cv=document.createElement("canvas");cv.id="juiceFx";cv.setAttribute("aria-hidden","true");
  document.body.appendChild(cv);JZ.cv=cv;JZ.cx=cv.getContext("2d");juiceResize();
  window.addEventListener("resize",juiceResize);return cv;
}
// Explosão de partículas no ponto (x,y) da tela (px CSS). o: {n,col,spd,up,grav,life,size,star}
function burst(x,y,o){
  try{
    o=o||{};if(!fxRich())return;juiceCanvas();
    if(!G&&window.MENUFX&&window.MENUFX.on)window.MENUFX.burst(x,y,Array.isArray(o.col)?o.col[0]:o.col);
    const n=o.n||24,cols=[].concat(o.col||"#ffd66b");
    for(let i=0;i<n;i++){
      const a=Math.random()*6.283,s=(o.spd||220)*(0.35+Math.random()*0.75);
      JZ.ps.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-(o.up==null?60:o.up),g:o.grav==null?380:o.grav,life:0,max:(o.life||0.9)*(0.6+Math.random()*0.6),r:(o.size||3)*(0.6+Math.random()*0.8),c:cols[i%cols.length],star:!!o.star&&Math.random()<0.5});
    }
    if(JZ.ps.length>500)JZ.ps.splice(0,JZ.ps.length-500);
    if(!JZ.raf){JZ.last=performance.now();JZ.raf=requestAnimationFrame(juiceTick)}
  }catch(e){juiceWarn(e)}
}
function burstAt(el,o){try{if(!el||!el.getBoundingClientRect)return;const r=el.getBoundingClientRect();if(!r.width)return;burst(r.left+r.width/2,r.top+r.height/2,o)}catch(e){juiceWarn(e)}}
function juiceTick(t){
  try{
    const dt=Math.min(0.05,Math.max(0,(t-JZ.last)/1000)),c=JZ.cx,dp=JZ.dp;JZ.last=t;
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,JZ.cv.width,JZ.cv.height);c.setTransform(dp,0,0,dp,0,0);
    c.globalCompositeOperation="lighter";
    JZ.ps=JZ.ps.filter(p=>(p.life+=dt)<p.max);
    for(const p of JZ.ps){
      p.vy+=p.g*dt;p.vx*=0.985;p.x+=p.vx*dt;p.y+=p.vy*dt;
      const k=1-p.life/p.max;c.globalAlpha=k;c.fillStyle=p.c;
      if(p.star){
        const s=p.r*2.2*k+1;c.save();c.translate(p.x,p.y);c.rotate(p.life*4);c.beginPath();
        c.moveTo(0,-s);c.lineTo(s*0.22,-s*0.22);c.lineTo(s,0);c.lineTo(s*0.22,s*0.22);c.lineTo(0,s);c.lineTo(-s*0.22,s*0.22);c.lineTo(-s,0);c.lineTo(-s*0.22,-s*0.22);c.closePath();c.fill();c.restore();
      }else{c.beginPath();c.arc(p.x,p.y,p.r*(0.4+0.6*k),0,6.283);c.fill()}
    }
    c.globalAlpha=1;c.globalCompositeOperation="source-over";
    JZ.raf=JZ.ps.length?requestAnimationFrame(juiceTick):0;
  }catch(e){JZ.raf=0;JZ.ps=[];juiceWarn(e)}
}
// Clarão de tela inteira
function flash(col,dur){
  try{
    if(!fxRich())return;dur=dur||0.45;
    const d=document.createElement("div");d.className="jFlash";d.style.background=col||"#fff";d.style.animationDuration=dur+"s";
    document.body.appendChild(d);setTimeout(()=>d.remove(),dur*1000+80);
  }catch(e){juiceWarn(e)}
}
// Conta de `from` até `to` no texto do elemento (termina no valor certo mesmo se o rAF não rodar)
function countUp(el,from,to,dur,fmt){
  if(!el)return;fmt=fmt||(v=>String(v));
  if(!fxRich()||from===to){el.textContent=fmt(to);return}
  const t0=performance.now(),D=(dur||0.8)*1000;el.textContent=fmt(from);
  const st=n=>{const k=Math.min(1,(n-t0)/D),e=1-Math.pow(1-k,3);el.textContent=fmt(Math.round(from+(to-from)*e));if(k<1)requestAnimationFrame(st)};
  requestAnimationFrame(st);setTimeout(()=>{el.textContent=fmt(to)},D+120);
}
// Reinicia uma animação CSS de classe (ex.: "lvPop")
function replayClass(el,cls){if(!el)return;el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls)}
// Estrelas da tela de fim de fase entram uma a uma
function animOverStars(){
  try{
    const os=$("oStars");if(!os||!fxRich())return;
    [...os.children].forEach((s,i)=>{
      s.classList.add("stPop");s.style.animationDelay=(0.25+i*0.32)+"s";
      if(s.tagName==="SPAN"&&s.textContent==="★")setTimeout(()=>{sfx("star");burstAt(s,{n:16,col:["#ffd66b","#fff2b0"],spd:170,star:true,life:0.7})},370+i*320);
    });
  }catch(e){juiceWarn(e)}
}
// Evolução de carta: faíscas da forja no retrato
function lvUpFx(){
  try{
    sfx("lvup");haptic(25);if(!fxRich())return;
    const ic=$("heroIco");replayClass(ic,"lvPop");flash("#ffd66b40",0.35);
    burstAt(ic,{n:46,col:["#ffd66b","#ff9a3d","#fff2b0"],spd:260,star:true,life:1});
  }catch(e){juiceWarn(e)}
}
// Som de toque nos botões do menu e das janelas (na batalha os botões já têm som próprio)
document.addEventListener("click",e=>{
  try{
    const b=e.target&&e.target.closest&&e.target.closest("button");
    if(!b||b.disabled||b.dataset.nosfx!==undefined)return;
    if(!(document.body.classList.contains("home")||b.closest(".sheet")))return;
    sfx(b.closest(".tabs")?"ui_tab":"ui_tap");
  }catch(err){}
},true);
