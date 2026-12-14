/* ================= cenário ================= */
const cv=$("cv"),ctx=cv.getContext("2d");
let W=0,H=0,cw=60,fh=60,wh=20,eH=200,bg=null;
function resize(){const r=$("stage").getBoundingClientRect();if(r.width<10||r.height<10)return;dpr=Math.min(3,window.devicePixelRatio||1);W=r.width;H=r.height;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);cw=W/LANES;fh=Math.min(cw*0.95,H*0.165);wh=(typeof HUDA!=="undefined"&&HUDA.ok)?Math.max(20,Math.min(fh*0.62,cw/1.75)):Math.max(20,fh*0.34);eH=H-FROWS*fh-wh;if(G)buildBg()}
new ResizeObserver(resize).observe($("stage"));
const sc=y=>y>=EROWS?1:0.6+0.4*Math.max(0,Math.min(1,y/EROWS));
function SY(y){if(y>=EROWS)return eH+(y-EROWS)*fh;const t=y/EROWS;return eH*t*(0.5+0.5*t)}
const SX=(x,y)=>W/2+(x-2)*cw*sc(y);
function unSY(py){if(py>=eH)return EROWS+(py-eH)/fh;const v=Math.max(0,py/eH);return EROWS*(-0.5+Math.sqrt(0.25+2*v))}
function rng(seed){return()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const WOOD={forest:["#9a7246","#6b4a2a"],swamp:["#7a6a4c","#4c4030"],sand:["#c9a56b","#8a6a3c"],snow:["#a9b8c4","#6f8191"],lava:["#5a4a46","#2e2422"],abyss:["#5d5080","#352b52"]};
function buildBg(){
  if(W<20||H<20||!G)return;
  const name=battleTheme(),th=TH[name],wd=WOOD[name];
  G.bgTh=name;
  // Carregamento preguiçoso: reino atual + pré-carrega o próximo reino
  const bgIm=loadBg(BG[name],()=>{if(G&&battleTheme()===name)buildBg()});
  const nxtIdx=(BOSS_ORDER.indexOf(name)+1)%BOSS_ORDER.length;
  loadBg(BG[BOSS_ORDER[nxtIdx]]);
  bg=document.createElement("canvas");bg.width=cv.width;bg.height=cv.height;
  const b=bg.getContext("2d");b.scale(dpr,dpr);const R=rng(11+G.idx*7);
  const lane=(c,w,col)=>{b.fillStyle=col;b.beginPath();const ys=[];for(let y=-1.5;y<=EROWS+0.001;y+=0.25)ys.push(y);ys.forEach((y,i)=>{const X=SX(c-w,y),Y=SY(y);i?b.lineTo(X,Y):b.moveTo(X,Y)});for(let i=ys.length-1;i>=0;i--){const y=ys[i];b.lineTo(SX(c+w,y),SY(y))}b.closePath();b.fill()};
  let g;
  if(bgIm){
    // Imagem de fundo em modo "cover" centralizada sem distorcer
    const sc2=Math.max(W/bgIm.width,H/bgIm.height),dw=bgIm.width*sc2,dh=bgIm.height*sc2;
    b.drawImage(bgIm,(W-dw)/2,(H-dh)/2,dw,dh);
    // Gradiente escuro (0 -> BG_OVERLAY_ALPHA de cima para baixo)
    g=b.createLinearGradient(0,0,0,H);
    g.addColorStop(0,"rgba(0,0,0,0)");
    g.addColorStop(1,`rgba(0,0,0,${BG_OVERLAY_ALPHA})`);
    b.fillStyle=g;b.fillRect(0,0,W,H);
    // Guias semitransparentes das 5 colunas
    for(let c=0;c<LANES;c++){
      lane(c,0.42,"rgba(8,14,12,0.22)");
      b.strokeStyle="rgba(255,244,210,0.16)";b.lineWidth=1.2;
      b.beginPath();
      for(let y=-0.8;y<=EROWS+0.001;y+=0.35){const X=SX(c-0.44,y),Y=SY(y);y===-0.8?b.moveTo(X,Y):b.lineTo(X,Y)}
      b.stroke();
      b.beginPath();
      for(let y=-0.8;y<=EROWS+0.001;y+=0.35){const X=SX(c+0.44,y),Y=SY(y);y===-0.8?b.moveTo(X,Y):b.lineTo(X,Y)}
      b.stroke();
    }
    const fy=eH;b.fillStyle="#00000077";b.fillRect(0,fy-3,W,6);
    g=b.createLinearGradient(0,eH,0,eH+FROWS*fh);g.addColorStop(0,"rgba(28,20,14,0.72)");g.addColorStop(1,"rgba(18,12,8,0.84)");b.fillStyle=g;b.fillRect(0,eH,W,FROWS*fh);
  }else{
    // Fallback procedural atual (quando imagem falha ou ainda não carregou)
    g=b.createLinearGradient(0,0,0,eH);g.addColorStop(0,th.out);g.addColorStop(0.3,th.b2);g.addColorStop(1,th.g);b.fillStyle=g;b.fillRect(0,0,W,eH+2);
    b.globalAlpha=0.22;for(let i=0;i<40;i++){const y=R()*EROWS,s=sc(y);b.fillStyle=R()<0.5?th.b1:th.b2;b.beginPath();b.ellipse(SX(R()*5-0.5,y),SY(y),cw*0.5*s,fh*0.18*s,0,0,7);b.fill()}b.globalAlpha=1;
    for(let c=0;c<LANES;c++){lane(c,0.44,th.r[0]);lane(c,0.4,th.r[1]);lane(c,0.24,th.r[2]+"55")}
    for(let i=0;i<70;i++){const y=R()*EROWS,c=Math.floor(R()*6)-0.5,s=sc(y),X=SX(c+(R()-.5)*0.12,y),Y=SY(y);
      if(R()<0.5){b.fillStyle=th.peb[0];b.beginPath();b.ellipse(X,Y,4.5*s,3*s,0,0,7);b.fill();b.fillStyle=th.peb[1];b.beginPath();b.ellipse(X-1*s,Y-1*s,2.6*s,1.6*s,0,0,7);b.fill()}
      else{b.strokeStyle=th.light?"#6a7f5a":"#4f8a4f";b.lineWidth=1.6*s;b.beginPath();for(let k=-1;k<=1;k++){b.moveTo(X,Y);b.lineTo(X+k*3*s,Y-6*s)}b.stroke()}}
    g=b.createLinearGradient(0,0,0,eH*0.4);g.addColorStop(0,th.out);g.addColorStop(1,th.out+"00");b.fillStyle=g;b.fillRect(0,0,W,eH*0.4);
    b.fillStyle=th.out;for(let x=-10;x<W+20;x+=18+R()*16){const h=10+R()*18;b.beginPath();b.moveTo(x-12,0);b.lineTo(x,h);b.lineTo(x+12,0);b.closePath();b.fill()}
    const fy=eH;b.fillStyle="#00000055";b.fillRect(0,fy-3,W,6);
    g=b.createLinearGradient(0,eH,0,eH+FROWS*fh);g.addColorStop(0,"#3a2c1e");g.addColorStop(1,"#241a10");b.fillStyle=g;b.fillRect(0,eH,W,FROWS*fh);
  }
  for(let r=0;r<FROWS;r++)for(let c=0;c<LANES;c++){
    const x=c*cw+3,y=eH+r*fh+3,w=cw-6,h=fh-6,rad=Math.min(10,fh*0.14);
    b.save();if(bgIm)b.globalAlpha=0.84;
    b.fillStyle="#0007";b.beginPath();b.roundRect?b.roundRect(x+1,y+3,w,h,rad):b.rect(x+1,y+3,w,h);b.fill();
    const pg=b.createLinearGradient(0,y,0,y+h);pg.addColorStop(0,wd[0]);pg.addColorStop(1,wd[1]);
    b.fillStyle=pg;b.beginPath();b.roundRect?b.roundRect(x,y,w,h,rad):b.rect(x,y,w,h);b.fill();
    b.strokeStyle="#00000040";b.lineWidth=1;for(let k=1;k<3;k++){b.beginPath();b.moveTo(x+4,y+h*k/3);b.lineTo(x+w-4,y+h*k/3);b.stroke()}
    b.strokeStyle="#ffffff30";b.lineWidth=1.5;b.beginPath();b.moveTo(x+rad,y+1);b.lineTo(x+w-rad,y+1);b.stroke();
    b.fillStyle="#00000030";for(const[px2,py2]of[[x+5,y+5],[x+w-5,y+5],[x+5,y+h-5],[x+w-5,y+h-5]]){b.beginPath();b.arc(px2,py2,1.6,0,7);b.fill()}
    b.restore();
    if(G.blocked&&G.blocked.has(c)){
      b.fillStyle="#1c090bcc";b.beginPath();b.roundRect?b.roundRect(x,y,w,h,rad):b.rect(x,y,w,h);b.fill();
      b.strokeStyle="#e0604a88";b.lineWidth=2;b.beginPath();b.moveTo(x+8,y+8);b.lineTo(x+w-8,y+h-8);b.moveTo(x+w-8,y+8);b.lineTo(x+8,y+h-8);b.stroke();
      b.strokeStyle="#e0604aaa";b.lineWidth=1.5;b.beginPath();b.roundRect?b.roundRect(x+1,y+1,w-2,h-2,rad):b.rect(x+1,y+1,w-2,h-2);b.stroke();
    }
  }
  // muralha
  const wy=eH+FROWS*fh;
  if(typeof wallBgArt==="function"&&wallBgArt(b,wy)){}else{
  g=b.createLinearGradient(0,wy,0,H);g.addColorStop(0,"#9aa29b");g.addColorStop(1,"#596159");b.fillStyle=g;b.fillRect(0,wy,W,H-wy);
  b.strokeStyle="#00000035";b.lineWidth=1;for(let row=0;row<2;row++){const yy=wy+(row+1)*(H-wy)/2;b.beginPath();b.moveTo(0,yy);b.lineTo(W,yy);b.stroke();for(let x=(row%2)*14;x<W;x+=28){b.beginPath();b.moveTo(x,yy-(H-wy)/2);b.lineTo(x,yy);b.stroke()}}
  b.fillStyle="#b9c1ba";b.strokeStyle="#2b302c";b.lineWidth=1.5;const mw=cw*0.22;for(let x=mw*0.3;x<W;x+=mw*1.9){b.beginPath();b.rect(x,wy-wh*0.42,mw,wh*0.42);b.fill();b.stroke()}
  b.fillStyle="#2b302c";b.fillRect(0,wy-1,W,2);
  }
  // vinheta
  const v=b.createRadialGradient(W/2,H*0.55,Math.min(W,H)*0.35,W/2,H*0.55,Math.max(W,H)*0.8);v.addColorStop(0,"#0000");v.addColorStop(1,"#0009");b.fillStyle=v;b.fillRect(0,0,W,H);
}
function rr(x,y,w,h,r){ctx.beginPath();ctx.roundRect?ctx.roundRect(x,y,w,h,r):ctx.rect(x,y,w,h)}
const SUP_AURA=new Map();
function getSupAura(rad){
  const sz=Math.max(24,Math.round(rad*2/8)*8);
  if(SUP_AURA.has(sz))return SUP_AURA.get(sz);
  const cv2=document.createElement("canvas");cv2.width=cv2.height=sz;
  const g=cv2.getContext("2d"),cx=sz/2,r=sz*0.48;
  const rg=g.createRadialGradient(cx,cx,r*0.08,cx,cx,r);
  rg.addColorStop(0,"rgba(255,253,235,0.92)");
  rg.addColorStop(0.45,"rgba(255,220,115,0.52)");
  rg.addColorStop(0.82,"rgba(255,184,61,0.16)");
  rg.addColorStop(1,"rgba(255,184,61,0)");
  g.fillStyle=rg;g.beginPath();g.arc(cx,cx,r,0,7);g.fill();
  // Borda com leve brilho arco-íris prismático em segmentos leves
  const cols=["#ffe680","#ff9ee0","#8fe8ff","#b6ff9e","#ffd27a","#c79bff"];
  g.lineWidth=Math.max(2,sz*0.028);
  for(let i=0;i<cols.length;i++){
    const a0=i*(Math.PI*2/cols.length),a1=(i+1)*(Math.PI*2/cols.length);
    g.strokeStyle=cols[i];g.globalAlpha=0.55;
    g.beginPath();g.arc(cx,cx,r*0.86,a0,a1);g.stroke();
  }
  g.globalAlpha=1;
  SUP_AURA.set(sz,cv2);return cv2;
}
function drawUnit(u,x,y,ghost){
  const c=C[u.cls],L=c.look,now=performance.now()/1000,schc=SCH[c.s].c,ur=u.rar||"C",rarc=u.minion?"#6ee7ff":(RAR[ur]?RAR[ur].c:"#fff0a6"),sup=!u.minion&&c.tier>=2&&(ur==="S"||c.tier===5),leg=!u.minion&&c.tier>=2&&(ur==="L"||sup);
  if(!ghost&&u.shakeT>0)x+=Math.sin(now*68)*6*(u.shakeT/0.28);
  ctx.globalAlpha=ghost?0.9:1;
  const base=y+fh*0.36;
  ctx.beginPath();ctx.ellipse(x,base,cw*0.36,fh*0.12,0,0,7);ctx.fillStyle="#0008";ctx.fill();
  ctx.beginPath();ctx.ellipse(x,base-2,cw*(u.minion?0.28:0.34),fh*(u.minion?0.09:0.11),0,0,7);ctx.fillStyle=rarc+"44";ctx.fill();ctx.lineWidth=u.minion?2:2.4;ctx.strokeStyle=rarc;ctx.stroke();
  if(u.minion){
    const mcol=schc,bob=Math.sin(now*4+u.col)*2;
    // Anel/brilho da cor da escola do invocador por baixo
    ctx.save();
    ctx.globalAlpha=0.45+0.18*Math.sin(now*4.5+u.col);
    const mgr=ctx.createRadialGradient(x,base-2,cw*0.04,x,base-2,cw*0.36);
    mgr.addColorStop(0,mcol+"aa");mgr.addColorStop(0.65,mcol+"44");mgr.addColorStop(1,mcol+"00");
    ctx.fillStyle=mgr;ctx.beginPath();ctx.ellipse(x,base-2,cw*0.36,fh*0.13,0,0,7);ctx.fill();
    ctx.globalAlpha=0.85;ctx.strokeStyle=mcol;ctx.lineWidth=2;ctx.setLineDash([4,3]);
    ctx.beginPath();ctx.ellipse(x,base-2,cw*0.30,fh*0.10,0,0,7);ctx.stroke();ctx.setLineDash([]);
    ctx.restore();
    const mim=MIMG[u.mKind];
    if(mim){
      // Escala ~75% de um herói nível 1 (1.12 * 0.75 = 0.84) + aparência levemente translúcida
      const hpx=fh*0.84*(1+u.pop*0.2),art=artCanvas("m_"+u.mKind+"_"+C[u.cls].s,mim,hpx*dpr,mcol),aw=art.width/dpr,ah=art.height/dpr,pd=art.pad/dpr;
      const p=u.atk>0?1-u.atk/0.3:-1,sw=p>=0?Math.sin(p*Math.PI):0,lunge=u.mKind==="torreta"?0:-sw*fh*0.14;
      ctx.save();ctx.globalAlpha=0.84;ctx.translate(x,base+lunge+bob*0.4+pd*0.35);ctx.scale(u.face||1,1);
      ctx.drawImage(art,-aw/2,-ah+pd,aw,ah);
      ctx.restore();
    }else{
      const szm=fh*0.72*(1+u.pop*0.2),col=(u.mKind==="lobo"||u.mKind==="broto")?"#86d957":u.mKind==="esqueleto"?"#c06bd9":u.mKind==="salamandra"?"#ff8a3c":u.mKind==="querubim"?"#ffe27a":u.mKind==="falcao"?"#bff6ea":u.mKind==="totem"?"#c48a4a":"#8fd3ff";
      ctx.save();ctx.globalAlpha=0.85;ctx.translate(x,base-fh*0.3+bob-(u.mKind==="falcao"?fh*0.25:0));
      ctx.fillStyle=col+"cc";ctx.strokeStyle=mcol;ctx.lineWidth=2;
      ctx.beginPath();ctx.arc(0,0,szm*0.34,0,7);ctx.fill();ctx.stroke();
      ctx.fillStyle="#141b18";ctx.font=`700 ${Math.max(12,szm*0.38)}px "Alegreya Sans",sans-serif`;ctx.textAlign="center";ctx.textBaseline="middle";
      ctx.fillText(u.mKind==="lobo"?"🐺":u.mKind==="esqueleto"?"☠":u.mKind==="broto"?"🌱":u.mKind==="golem"?"🧊":u.mKind==="salamandra"?"🦎":u.mKind==="querubim"?"👼":u.mKind==="falcao"?"🦅":u.mKind==="totem"?"🗿":"⚡",0,1);
      ctx.restore();
    }
    if(u.hp<u.mhp){const bw=cw*0.48,bx=x-bw/2,by=y-fh*0.58;rr(bx-1,by-1,bw+2,5,2.5);ctx.fillStyle="#000b";ctx.fill();rr(bx,by,bw*Math.max(0,u.hp/u.mhp),3,1.5);ctx.fillStyle=mcol;ctx.fill()}
    ctx.globalAlpha=1;return;
  }
  ctx.beginPath();ctx.ellipse(x,base-2,cw*0.28,fh*0.085,0,0,7);ctx.lineWidth=1.2;ctx.strokeStyle=schc;ctx.stroke();
  if((c.tier>=3||leg)&&!u.down){ctx.globalAlpha*=0.4+0.25*Math.sin(now*3+u.col);ctx.beginPath();ctx.ellipse(x,base-2,cw*0.42,fh*0.15,0,0,7);ctx.lineWidth=sup?3.2:leg?2.8:2.4;ctx.strokeStyle=sup?`hsl(${(now*90+u.col*45)%360} 92% 76%)`:leg?"#ffb83d":rarc;ctx.stroke();ctx.globalAlpha=ghost?0.9:1}
  if(sup&&!u.down){
    const pulse=0.92+0.12*Math.sin(now*Math.PI*2/1.5+u.col),rad=fh*0.86,ac=getSupAura(rad*dpr),dw=rad*2*pulse;
    ctx.save();ctx.translate(x,base-fh*0.48);ctx.rotate(now*0.75);ctx.globalAlpha=(ghost?0.8:1)*(0.78+0.18*Math.sin(now*Math.PI*2/1.5));
    ctx.drawImage(ac,-dw/2,-dw/2,dw,dw);ctx.restore();ctx.globalAlpha=ghost?0.9:1;
  }else if(leg&&!u.down){ctx.globalAlpha=(ghost?0.9:1)*(0.45+0.2*Math.sin(now*3.5+u.col));const gr=ctx.createRadialGradient(x,base-fh*0.48,fh*0.05,x,base-fh*0.48,fh*0.72);gr.addColorStop(0,"#ffb83daa");gr.addColorStop(0.6,"#ffe27a44");gr.addColorStop(1,"#ffb83d00");ctx.fillStyle=gr;ctx.beginPath();ctx.arc(x,base-fh*0.48,fh*0.72,0,7);ctx.fill();ctx.globalAlpha=ghost?0.9:1}
  if(typeof drawUnitAuraBack==="function")drawUnitAuraBack(u,c,ur,x,base,cw,fh,now,ghost);
  const sz=fh*1.32*(1+u.pop*0.2),im=artSrc(c,ur);
  if(im){
    const spRec=typeof resolveHeroFx==="function"?resolveHeroFx(c.id,ur,c):null;
    const spS=(spRec&&spRec.spS)||1,spX=((spRec&&spRec.spX)||0)*fh,spY=((spRec&&spRec.spY)||0)*fh;
    const ar=ur==="S"?"L":ur,own=!!((c.tier>=2&&c.tier<5&&IMG[c.id+"_"+ar])||IMG[c.id]);
    const hpx=fh*(1.12+0.07*(c.tier-1))*spS*(1+u.pop*0.2),glow=sup?"#fff4b8":leg?"#ffb83d":(c.tier>=2&&!(c.tier>=4&&own)?rarc:""),art=artCanvas(artKey(c,ur),im,hpx*dpr,glow),aw=art.width/dpr,ah=art.height/dpr,pd=art.pad/dpr;
    if(u.down){ctx.save();ctx.translate(x+spX,base+spY-fh*0.1);ctx.rotate(-1.4);ctx.globalAlpha=0.5;ctx.filter="grayscale(1)";ctx.drawImage(art,-aw/2,-ah+pd,aw,ah);ctx.restore();ctx.filter="none";ctx.globalAlpha=1;ctx.fillStyle="#ffffffcc";ctx.font=`700 ${fh*0.2}px "Alegreya Sans",sans-serif`;ctx.textAlign="center";ctx.fillText("z",x+cw*0.2,y-fh*0.25+Math.sin(now*2)*3);return}
    const idle=Math.sin(now*2.2+u.col*1.7+u.r)*0.025,p=u.atk>0?1-u.atk/0.3:-1,sw=p>=0?Math.sin(p*Math.PI):0;
    const lunge=c.role==="V"?-sw*fh*0.2:0,lean=c.role==="V"?0:-sw*0.1;
    if(c.tier>=4&&!own&&!leg){ctx.globalAlpha=0.5+0.2*Math.sin(now*3);const gr=ctx.createRadialGradient(x+spX,base+spY-hpx*0.45,0,x+spX,base+spY-hpx*0.45,hpx*0.7);gr.addColorStop(0,rarc+"aa");gr.addColorStop(1,rarc+"00");ctx.fillStyle=gr;ctx.beginPath();ctx.arc(x+spX,base+spY-hpx*0.45,hpx*0.7,0,7);ctx.fill();ctx.globalAlpha=ghost?0.9:1}
    const hA=ghost?null:heroAnim(artKey(c,ur));
    if(hA){
      // Animação quadro a quadro: laço parado defasado por herói; golpe novo quando u.atkN muda (só visual)
      const hk=artKey(c,ur);
      if(u._hK!==hk){u._hK=hk;u._hN=u.atkN||0;u._hAs=-99}
      const A=hA.atk&&hA.atk.ready?hA.atk:null,aDur=A?A.meta.frames.length/A.meta.fps:0;
      if((u.atkN||0)!==u._hN){u._hN=u.atkN||0;if(A&&now-u._hAs>aDur*0.6)u._hAs=now}
      const el=now-u._hAs,pk=(A&&el>=0&&el<aDur)?A:hA.idle,m=pk.meta,nf=m.frames.length;
      const fi=pk===A?Math.min(nf-1,Math.floor(el*m.fps)):Math.floor((now+u.col*0.37+u.r*0.53)*m.fps)%nf;
      const fr=m.frames[fi],s2=hpx/(m.refH||m.pivot.y);
      ctx.save();ctx.translate(x+spX,base+spY+lunge);ctx.scale(u.face||1,1);
      ctx.drawImage(pk.img,fr.x,fr.y,fr.w,fr.h,-m.pivot.x*s2,-m.pivot.y*s2,fr.w*s2,fr.h*s2);
      ctx.restore();
    }else{
    ctx.save();ctx.translate(x+spX,base+spY+lunge+pd*0.4);ctx.rotate(lean*(u.face||1));ctx.scale((u.face||1)*(1-idle*0.5),1+idle);
    ctx.drawImage(art,-aw/2,-ah+pd,aw,ah);
    if(sw>0.2&&c.role!=="V"){ctx.globalAlpha=sw*0.55;ctx.fillStyle=`hsl(${c.h2} 95% 72%)`;ctx.beginPath();ctx.arc(aw*0.3,-ah*0.62,hpx*0.14*sw,0,7);ctx.fill();ctx.globalAlpha=1}
    ctx.restore();
    }
    if(c.tier>=4&&!own){ctx.strokeStyle="#ffe9a3";ctx.lineWidth=2.5;ctx.beginPath();ctx.ellipse(x,base-hpx*1.02+Math.sin(now*2)*2,hpx*0.16,hpx*0.045,0,0,7);ctx.stroke()}
    if(!u.minion&&typeof PAIR_OF!=="undefined"&&PAIR_OF[u.cls]&&!own){
      const fs=Math.max(10,fh*0.2),bx=x+cw*0.26,by=base-hpx*0.78;
      ctx.save();ctx.beginPath();ctx.arc(bx,by,fs*0.62,0,7);ctx.fillStyle="#0b120fcc";ctx.fill();ctx.lineWidth=1.2;ctx.strokeStyle="#ffe9a3aa";ctx.stroke();
      ctx.font=`700 ${fs}px "Alegreya Sans",sans-serif`;ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(FAMILY[u.cls]==="fr"?"🛡":"🏹",bx,by+0.5);ctx.restore();
    }
  }else{
  if(u.down){
    ctx.save();ctx.translate(x,base-fh*0.12);ctx.rotate(-1.35);ctx.globalAlpha=0.55;ctx.filter="grayscale(1)";
    ctx.drawImage(sprite(L,c.h,c.h2,sz,false,0),-sz/2,-sz*0.58,sz,sz);ctx.restore();ctx.filter="none";ctx.globalAlpha=1;
    ctx.fillStyle="#ffffffcc";ctx.font=`700 ${fh*0.2}px "Alegreya Sans",sans-serif`;ctx.textAlign="center";ctx.fillText("z",x+cw*0.2,y-fh*0.25+Math.sin(now*2)*3);
    return;
  }
  const idle=Math.sin(now*2.2+u.col*1.7+u.r)*0.02;
  const p=u.atk>0?1-u.atk/0.3:-1,sw=p>=0?Math.sin(p*Math.PI):0,a=L.a;
  const melee=a==="machado"||a==="martelo"||a==="maca"||a==="espada"||a==="foice",jab=a==="punhos"||a==="adaga"||a==="lanca",cast=a==="cajado"||a==="orbe"||a==="livro";
  const lunge=c.role==="V"?-sw*fh*0.18:0;
  ctx.save();ctx.translate(x,base+lunge);ctx.scale(u.face||1,1);
  const bh=sz*(1+idle);
  ctx.drawImage(sprite(L,c.h,c.h2,sz,false,1),-sz/2,-0.92*bh+sz*0.02,sz,bh);
  const hx=0.22*sz,hy=-0.24*sz-idle*sz*0.5;
  let ang=Math.sin(now*2+u.col)*0.04,ax=0;
  if(p>=0){if(melee)ang=sw*1.15-Math.sin(p*Math.PI*2)*0.3;else if(cast)ang=-sw*0.5;else if(jab)ax=sw*sz*0.15;else{ang=-sw*0.14;ax=-sw*sz*0.05}}
  ctx.translate(hx+ax,hy);ctx.rotate(ang);ctx.translate(-hx,-hy);
  ctx.drawImage(sprite(L,c.h,c.h2,sz,false,2),-sz/2,-sz*0.92-idle*sz*0.5,sz,sz);
  if(cast&&sw>0.2){ctx.globalAlpha=sw*0.6;ctx.fillStyle=`hsl(${c.h2} 90% 70%)`;ctx.beginPath();ctx.arc(hx,hy-(a==="cajado"?0.4:0.17)*sz,sz*0.13*sw,0,7);ctx.fill()}
  ctx.restore();
  }
  if(typeof drawUnitAuraFront==="function")drawUnitAuraFront(u,c,ur,x,base,cw,fh,now,ghost);
  ctx.globalAlpha=ghost?0.9:1;
  if(u.stun>0){ctx.fillStyle="#ffe55c";for(let i=0;i<3;i++){const a2=now*6+i*2.094;ctx.beginPath();ctx.arc(x+Math.cos(a2)*cw*0.22,y-fh*0.62+Math.sin(a2)*fh*0.06,2.5,0,7);ctx.fill()}}
  if(G.sancT>0){ctx.strokeStyle="#ffe9a399";ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y-fh*0.1,fh*0.5,0,7);ctx.stroke()}
  // marca ✦ sobre o herói Supremo
  if(sup&&!u.down){
    const sy=y-fh*0.92+Math.sin(now*Math.PI*2/1.5)*2.5;
    ctx.font=`700 ${Math.max(13,fh*0.27)}px "Alegreya Sans",sans-serif`;ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.lineWidth=3;ctx.strokeStyle="#5c3800cc";ctx.strokeText("✦",x,sy);
    ctx.fillStyle="#fff7cc";ctx.fillText("✦",x,sy);
    ctx.textBaseline="alphabetic";
  }
  // gemas de nível
  const n=c.tier,gs=Math.max(3.5,fh*0.07);
  for(let i=0;i<n;i++){const gx=x+(i-(n-1)/2)*gs*2.3,gy=base+fh*0.06;ctx.beginPath();ctx.moveTo(gx,gy-gs);ctx.lineTo(gx+gs,gy);ctx.lineTo(gx,gy+gs);ctx.lineTo(gx-gs,gy);ctx.closePath();ctx.fillStyle=rarc;ctx.fill();ctx.lineWidth=1.2;ctx.strokeStyle="#141b18";ctx.stroke()}
  if(u.hp<u.mhp&&!ghost){const bw=cw*0.6,bx=x-bw/2,by=y-fh*0.78;rr(bx-1,by-1,bw+2,6,3);ctx.fillStyle="#000b";ctx.fill();rr(bx,by,bw*Math.max(0,u.hp/u.mhp),4,2);ctx.fillStyle=u.hp/u.mhp>0.5?"#7bd957":u.hp/u.mhp>0.25?"#f2c14e":"#e0604a";ctx.fill()}
  // Fase B: escudo de pedra (barra ocre acima da vida), provocação e invisibilidade
  if(u.shield>0&&!ghost){const bw=cw*0.6,bx=x-bw/2,by=y-fh*0.86;rr(bx-1,by-1,bw+2,5,2.5);ctx.fillStyle="#000b";ctx.fill();rr(bx,by,bw*Math.min(1,u.shield/(u.mhp*0.3)),3,1.5);ctx.fillStyle="#e0b27a";ctx.fill()}
  if(u.tauntT>0&&!ghost){ctx.strokeStyle="#c48a4acc";ctx.lineWidth=2;ctx.setLineDash([3,3]);ctx.beginPath();ctx.ellipse(x,base-2,cw*0.4,fh*0.13,0,0,7);ctx.stroke();ctx.setLineDash([])}
  ctx.globalAlpha=1;
}
function drawEnemy(e,now,reachCol){
  // Fase B: Levitar desenha o inimigo erguido, com um redemoinho de vento no chão
  if(e.liftT>0){
    const s0=sc(e.y),x0=SX(e.x,e.y),y0=SY(e.y)+fh*0.32*s0;
    ctx.save();ctx.strokeStyle="#bff6eacc";ctx.lineWidth=2;
    for(let i=0;i<2;i++){ctx.beginPath();ctx.ellipse(x0,y0-i*fh*0.08*s0,fh*(0.3-i*0.08)*s0,fh*(0.09-i*0.02)*s0,0,now*5+i,now*5+i+4.2);ctx.stroke()}
    ctx.translate(0,-fh*0.3*s0+Math.sin(now*7+e.x)*2);
    drawEnemy0(e,now,reachCol);ctx.restore();return;
  }
  drawEnemy0(e,now,reachCol);
}
function drawEnemy0(e,now,reachCol){
  const s=sc(e.y),x=SX(e.x,e.y),y=SY(e.y),p=e.lk.split(","),sz=fh*1.18*e.sz*s;
  const feet=y+fh*0.32*s,moving=e.y<e.lim-0.01&&e.stunT<=0,bob=moving?Math.abs(Math.sin(e.walk))*sz*0.05:0,tilt=moving?Math.sin(e.walk)*0.08:0,lunge=e.fight>0?Math.sin(e.fight/0.25*Math.PI)*fh*0.15*s:0,k=e.hitT>0?1.1:1;
  ctx.beginPath();ctx.ellipse(x,feet+(e.fly?fh*0.25*s:0),sz*0.26,sz*0.07,0,0,7);ctx.fillStyle="#0007";ctx.fill();
  if(e.sent){ctx.save();ctx.strokeStyle="#ff4d3d";ctx.lineWidth=2.6;ctx.setLineDash([6,4]);ctx.lineDashOffset=-now*24;ctx.beginPath();ctx.ellipse(x,feet,sz*0.44,sz*0.15,0,0,7);ctx.stroke();ctx.setLineDash([]);ctx.font="bold "+Math.max(11,sz*0.22)+"px sans-serif";ctx.textAlign="center";ctx.fillStyle="#ff6b5a";ctx.fillText("⚔",x,feet-sz*1.08);ctx.restore()} // envio do adversário (PvP)
  if(reachCol){
    const flyOff=e.fly?fh*0.25*s:0;
    ctx.save();
    ctx.fillStyle=reachCol;ctx.globalAlpha=RANGE_STYLE.enemyFillAlpha;
    ctx.beginPath();ctx.ellipse(x,feet-sz*0.44-flyOff,sz*0.34,sz*0.46,0,0,7);ctx.fill();
    ctx.strokeStyle=reachCol;ctx.globalAlpha=RANGE_STYLE.enemyStrokeAlpha;ctx.lineWidth=1.8;
    ctx.beginPath();ctx.ellipse(x,feet-sz*0.44-flyOff,sz*0.34,sz*0.46,0,0,7);ctx.stroke();
    ctx.restore();
  }
  if(e.slowT>0){ctx.fillStyle="#bfeaff66";ctx.beginPath();ctx.ellipse(x,feet,sz*0.32,sz*0.1,0,0,7);ctx.fill()}
  if(e.shatter>0){ctx.strokeStyle="#9eeeff";ctx.lineWidth=2.2;ctx.beginPath();ctx.ellipse(x,feet,sz*0.38,sz*0.13,0,0,7);ctx.stroke()}
  if(e.eclipseT>0){ctx.strokeStyle="#e8a8ff";ctx.lineWidth=2.4;ctx.beginPath();ctx.ellipse(x,feet,sz*0.4,sz*0.14,0,0,7);ctx.stroke()}
  if(e.weakT>0){ctx.strokeStyle="#b98cff";ctx.lineWidth=2;ctx.setLineDash([4,4]);ctx.lineDashOffset=now*20;ctx.beginPath();ctx.ellipse(x,feet,sz*0.36,sz*0.12,0,0,7);ctx.stroke();ctx.setLineDash([])}
  if(e.healK){ctx.strokeStyle=`rgb(123 255 176 / ${0.35+0.25*Math.sin(now*5)})`;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,feet,sz*0.42,sz*0.14,0,0,7);ctx.stroke()}
  const ek=enemyArtKey(e),eim=IMG[ek]||IMG[EART[e.k]];
  const anPack=ENEMY_ANIM[ek];
  const activeAn=anPack?((e.animSt==="atk"&&anPack.atk&&anPack.atk.ready)?anPack.atk:(anPack.walk&&anPack.walk.ready?anPack.walk:null)):null;
  ctx.save();
  if(activeAn){
    const flyOff=e.fly?fh*0.25*s+Math.sin(now*6+e.x)*3:0;
    ctx.translate(x,feet-flyOff);
    ctx.scale(k,k);
    const meta=activeAn.meta,nFr=meta.frames.length;
    const fi=e.animSt==="atk"
      ?Math.min(nFr-1,Math.max(0,Math.floor((e.animT||0)*meta.fps)))
      :(moving?(Math.floor((e.animT||0)*meta.fps)%nFr):0);
    const fr=meta.frames[fi]||meta.frames[0],piv=meta.pivot||{x:fr.w/2,y:fr.h};
    const scA=(sz*1.08)/meta.frameH;
    const dw=fr.w*scA,dh=fr.h*scA;
    if(e.hitT>0)ctx.filter="brightness(2.2) saturate(0.2)";
    ctx.drawImage(activeAn.img,fr.x,fr.y,fr.w,fr.h,-piv.x*scA,-piv.y*scA,dw,dh);
    if(e.hitT>0)ctx.filter="none";
  }else{
    ctx.translate(x,feet-bob+lunge-(e.fly?fh*0.25*s+Math.sin(now*6+e.x)*3:0));ctx.rotate(tilt);ctx.scale(k,k);
    if(e.fly&&!IMG.e_f){const fl=Math.sin(now*14+e.x)*0.5;ctx.fillStyle="#3a2a4a";ctx.strokeStyle="#141b18";ctx.lineWidth=1.5;for(const sd of[-1,1]){ctx.beginPath();ctx.moveTo(sd*sz*0.08,-sz*0.45);ctx.lineTo(sd*sz*0.48,-sz*(0.7+fl*0.2));ctx.lineTo(sd*sz*0.36,-sz*0.4);ctx.lineTo(sd*sz*0.44,-sz*0.3);ctx.closePath();ctx.fill();ctx.stroke()}}
    if(eim){const hpx=sz*0.95,tint=IMG[ek]?"":(e.k==="s"?"hue-rotate(200deg)":e.k==="h"?"hue-rotate(60deg) brightness(1.15)":e.k==="l"?"hue-rotate(-40deg)":""),art=artCanvas(ek,eim,hpx*dpr,e.boss?"#ff3b2a":"",tint),aw=art.width/dpr,ah=art.height/dpr,pd=art.pad/dpr;ctx.drawImage(art,-aw/2,-ah+pd,aw,ah)}
    else ctx.drawImage(sprite({r:p[0],c:p[1],a:p[2],b:false,t:e.boss?3:1},e.eh,e.boss?45:0,sz,true,0),-sz/2,-sz*0.92,sz,sz);
    if(e.shield&&!eim){const sr=sz*0.16;ctx.beginPath();ctx.moveTo(-sr,-sz*0.42);ctx.lineTo(sr,-sz*0.42);ctx.lineTo(sr,-sz*0.2);ctx.lineTo(0,-sz*0.08);ctx.lineTo(-sr,-sz*0.2);ctx.closePath();ctx.fillStyle="#c9d1d6";ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle="#141b18";ctx.stroke();ctx.fillStyle="#5a7fb0";ctx.fillRect(-sr*0.2,-sz*0.4,sr*0.4,sz*0.28)}
  }
  ctx.restore();
  if(e.stunT>0){ctx.fillStyle="#ffe55c";for(let i=0;i<3;i++){const a=now*6+i*2.094;ctx.beginPath();ctx.arc(x+Math.cos(a)*sz*0.2,feet-sz*0.95+Math.sin(a)*sz*0.05,2.4,0,7);ctx.fill()}}
  if(e.hp<e.max||e.boss){const bw=sz*(e.boss?0.8:0.5),by=feet-sz*(e.boss?1.02:0.98)-(e.fly?fh*0.25*s:0);rr(x-bw/2-1,by-1,bw+2,5,2.5);ctx.fillStyle="#000b";ctx.fill();rr(x-bw/2,by,bw*Math.max(0,e.hp/e.max),3,1.5);ctx.fillStyle=e.boss?"#e4b548":"#e0604a";ctx.fill()}
  // Ícones de status flutuando sobre o inimigo (até 3 lado a lado, balanço leve; MARCA gira lentamente)
  const stKeys=[];
  if(e.markT>0)stKeys.push("st_mark");
  if(e.stunT>0)stKeys.push("st_stun");
  if(e.liftT>0)stKeys.push("st_lift");
  if(e.burnT>0)stKeys.push("st_burn");
  if(e.slowT>0)stKeys.push(e.slowF>=0.45?"st_frost":"st_slow");
  if(e.poisT>0)stKeys.push("st_poison");
  if(e.weakT>0)stKeys.push("st_weaken");
  if(e.fractT>0)stKeys.push("st_fract");
  if(e.doomT>0||e.boneDoomT>0||e.lootDoomT>0)stKeys.push("st_doom");
  if(e.chillT>0)stKeys.push("st_chill");
  if(e.noHealT>0)stKeys.push("st_noheal");
  if(e.prisImT>0||e.iceImT>0)stKeys.push("st_immune");
  if(e.lumenT>0)stKeys.push("st_lumen");
  if(e.umbraT>0)stKeys.push("st_umbra");
  if(e.mk){
    let topS=null,topSeq=-1;
    for(const s2 of REACT_PAIR_ORD)if(e.mk[s2]>0){const sq=(e.mkAt&&e.mkAt[s2])||0;if(sq>topSeq){topSeq=sq;topS=s2}}
    if(topS){
      const mkKey=topS==="L"?"st_lumen":topS==="S"?"st_umbra":("mk_"+topS);
      if(!stKeys.includes(mkKey))stKeys.push(mkKey);
    }
  }
  const stSpr=stKeys.filter(k=>FXIMG[k]).slice(0,3);
  if(stSpr.length){
    const my=feet-sz*(e.boss?1.18:1.14)-(e.fly?fh*0.25*s:0),isz=Math.max(14,sz*0.28);
    ctx.save();ctx.globalCompositeOperation="lighter";
    for(let idx=0;idx<stSpr.length;idx++){
      const k=stSpr[idx],im=FXIMG[k],mx=x+(idx-(stSpr.length-1)/2)*(isz*1.08),bobS=Math.sin(now*4.2+e.x*2+idx*1.7)*2;
      ctx.save();ctx.translate(mx,my+bobS);
      if(k==="st_mark")ctx.rotate(now*1.4);
      const kk=isz/Math.max(im.width,im.height),sw=im.width*kk,sh=im.height*kk;
      ctx.drawImage(im,-sw/2,-sh/2,sw,sh);
      ctx.restore();
    }
    ctx.restore();
  }else{
    const mkIcos=[];
    if(e.lumenT>0)mkIcos.push(["☀","#ffe27a"]);
    if(e.umbraT>0)mkIcos.push(["☾","#c98dff"]);
    if(e.markT>0)mkIcos.push(["⌖","#ff9ee0"]);
    if(mkIcos.length){
      const my=feet-sz*(e.boss?1.15:1.1)-(e.fly?fh*0.25*s:0),fs=Math.max(10,sz*0.2);
      ctx.font=`700 ${fs}px "Alegreya Sans",sans-serif`;ctx.textAlign="center";ctx.textBaseline="middle";
      mkIcos.forEach((it,idx)=>{
        const mx=x+(idx-(mkIcos.length-1)/2)*(fs*1.05);
        ctx.beginPath();ctx.arc(mx,my,fs*0.58,0,7);ctx.fillStyle="#0b120fcc";ctx.fill();ctx.lineWidth=1;ctx.strokeStyle=it[1];ctx.stroke();
        ctx.fillStyle=it[1];ctx.fillText(it[0],mx,my+0.5);
      });
      ctx.textBaseline="alphabetic";
    }
  }
  // Fase B: ícones pequenos de Fratura (◆ ocre) e Cegueira (≈ areia), sem sprite próprio
  if(e.fractT>0||e.blindT>0){
    const ic=[];if(e.fractT>0)ic.push(["◆","#c48a4a"]);if(e.blindT>0)ic.push(["≈","#e6c98f"]);
    const fs=Math.max(9,sz*0.16),my=feet-sz*(e.boss?0.88:0.84)-(e.fly?fh*0.25*s:0);
    ctx.font=`700 ${fs}px "Alegreya Sans",sans-serif`;ctx.textAlign="center";ctx.textBaseline="middle";
    ic.forEach((it,idx)=>{const mx=x+sz*0.3+idx*fs*1.1;ctx.beginPath();ctx.arc(mx,my,fs*0.58,0,7);ctx.fillStyle="#0b120fcc";ctx.fill();ctx.lineWidth=1;ctx.strokeStyle=it[1];ctx.stroke();ctx.fillStyle=it[1];ctx.fillText(it[0],mx,my+0.5)});
    ctx.textBaseline="alphabetic";
  }
}
function drawShot(s){
  const cid=s.u&&!s.u.minion?s.u.cls:"";
  const customProj=cid==="fundeiro"||cid==="valquiria"||cid==="tufao"||cid==="fantasma"||cid==="pegaso";
  if(!customProj&&drawShotSprite(s))return;
  const x=SX(s.x,s.y),y=SY(s.y),tx=SX(s.t.x,s.t.y),ty=SY(s.t.y),ang=Math.atan2(ty-y,tx-x),k=(0.8+(s.big-1)*0.15)*fh/70*sc(s.y);
  ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.scale(k,k);const U=60;
  if(s.sup){
    const tg=ctx.createLinearGradient(-U*0.75,0,0,0);
    tg.addColorStop(0,"rgba(255,184,61,0)");tg.addColorStop(0.55,"rgba(255,226,122,0.55)");tg.addColorStop(1,"rgba(255,253,225,0.95)");
    ctx.strokeStyle=tg;ctx.lineWidth=U*0.14;ctx.lineCap="round";
    ctx.beginPath();ctx.moveTo(-U*0.72,0);ctx.lineTo(0,0);ctx.stroke();
    ctx.shadowColor="#ffe27a";ctx.shadowBlur=12;
  }else if(s.el!=="plain"){ctx.shadowColor=s.col;ctx.shadowBlur=8}
  if(cid==="fundeiro"){
    // Pedra de funda (só visual)
    ctx.fillStyle="#9b8b76";ctx.strokeStyle="#3d3124";ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(U*0.12,-U*0.02);ctx.lineTo(U*0.06,-U*0.11);ctx.lineTo(-U*0.09,-U*0.08);ctx.lineTo(-U*0.12,U*0.04);ctx.lineTo(-U*0.02,U*0.11);ctx.lineTo(U*0.10,U*0.07);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle="#cbbca6";ctx.beginPath();ctx.arc(U*0.02,-U*0.03,U*0.035,0,7);ctx.fill();
  }else if(cid==="valquiria"||cid==="pegaso"){
    // Lança arremessada (gelo para Valquíria, dourada/branca para Pégaso)
    const ice=cid==="valquiria",L=U*0.56;
    ctx.strokeStyle=ice?"#7fd0f8":"#e8cf86";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-L/2,0);ctx.lineTo(L/2-U*0.08,0);ctx.stroke();
    ctx.fillStyle=ice?"#d8f6ff":"#fff7d6";ctx.strokeStyle=ice?"#4aa3d8":"#d4a238";ctx.lineWidth=1.5;
    ctx.beginPath();ctx.moveTo(L/2+U*0.12,0);ctx.lineTo(L/2-U*0.08,-U*0.08);ctx.lineTo(L/2-U*0.03,0);ctx.lineTo(L/2-U*0.08,U*0.08);ctx.closePath();ctx.fill();ctx.stroke();
  }else if(cid==="tufao"){
    // Mini tornado girando
    const spin=(performance.now()/90)%6.283;
    ctx.strokeStyle="#d2f8ff";ctx.lineWidth=2.5;ctx.lineCap="round";
    for(let i=0;i<3;i++){const rx=U*(0.14-i*0.09),ry=U*(0.13-i*0.03),ox=Math.sin(spin+i*2.1)*U*0.03;ctx.globalAlpha=0.85-i*0.2;ctx.beginPath();ctx.ellipse(rx,ox,U*0.045,ry,0,0,7);ctx.stroke()}
  }else if(cid==="fantasma"){
    // Lâmina espectral
    ctx.fillStyle="#c99bff";ctx.strokeStyle="#eef6ff";ctx.lineWidth=1.4;
    ctx.beginPath();ctx.moveTo(U*0.24,0);ctx.lineTo(-U*0.04,-U*0.08);ctx.lineTo(-U*0.16,0);ctx.lineTo(-U*0.04,U*0.08);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.strokeStyle="#8ef0ff88";ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(-U*0.16,0);ctx.lineTo(-U*0.42,0);ctx.stroke();
  }else if(s.form==="arrow"){const L=U*0.42;ctx.strokeStyle="#c9a66b";ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(-L/2,0);ctx.lineTo(L/2,0);ctx.stroke();ctx.fillStyle=s.el==="plain"?"#dfe6ea":s.col;ctx.beginPath();ctx.moveTo(L/2+U*0.1,0);ctx.lineTo(L/2-U*0.03,-U*0.06);ctx.lineTo(L/2-U*0.03,U*0.06);ctx.closePath();ctx.fill();ctx.strokeStyle="#ece2c6";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-L/2,0);ctx.lineTo(-L/2-U*0.07,-U*0.05);ctx.moveTo(-L/2,0);ctx.lineTo(-L/2-U*0.07,U*0.05);ctx.stroke()}
  else if(s.el==="ice"){ctx.fillStyle="#a8e4ff";ctx.beginPath();ctx.moveTo(U*0.17,0);ctx.lineTo(0,-U*0.07);ctx.lineTo(-U*0.12,0);ctx.lineTo(0,U*0.07);ctx.closePath();ctx.fill();ctx.strokeStyle="#fff";ctx.lineWidth=1;ctx.stroke()}
  else if(s.el==="bolt"){ctx.strokeStyle="#ffe55c";ctx.lineWidth=3;ctx.lineJoin="round";ctx.beginPath();ctx.moveTo(U*0.14,0);for(let i=1;i<=4;i++)ctx.lineTo(U*(0.14-i*0.11),(i%2?1:-1)*U*0.1*Math.random());ctx.stroke()}
  else{const R=U*(s.el==="fire"?0.12:0.09);ctx.fillStyle=s.col;if(s.el==="fire"){ctx.beginPath();ctx.moveTo(-R*0.5,-R*0.85);ctx.lineTo(-R*2.8,0);ctx.lineTo(-R*0.5,R*0.85);ctx.closePath();ctx.fill()}ctx.beginPath();ctx.arc(0,0,R,0,7);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle=s.el==="fire"?"#fff2b0":"#fff";ctx.beginPath();ctx.arc(R*0.2,0,R*0.45,0,7);ctx.fill()}
  ctx.restore();
}
const P2=(x,y)=>[SX(x,y),SY(y)];
function cellOf(px,py){if(py<eH||py>=eH+FROWS*fh)return null;const c=Math.floor(px/cw),r=Math.floor((py-eH)/fh);if(c<0||c>=LANES||r<0||r>=FROWS)return null;return[c,r]}
const cellC=(c,r)=>[c*cw+cw/2,eH+r*fh+fh/2];
