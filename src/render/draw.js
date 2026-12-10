function draw(){
  ctx.setTransform(dpr,0,0,dpr,0,0);
  if(G.godFx){
    const gf=G.godFx,p=1-gf.t/gf.max,zm=1+0.06*Math.sin(p*Math.PI);
    ctx.translate(W/2,H/2);ctx.scale(zm,zm);ctx.translate(-W/2,-H/2);
  }
  if(G.shake>0&&FXQ.shake>0)ctx.translate((Math.random()-.5)*8*FXQ.shake*G.shake/0.35,(Math.random()-.5)*8*FXQ.shake*G.shake/0.35);
  if(bg)ctx.drawImage(bg,0,0,W,H);else ctx.clearRect(0,0,W,H);
  const now=performance.now()/1000,th=TH[G.bgTh||G.ph.th];
  for(const d of G.decals){const[x,y]=P2(d.x,d.y),s=sc(d.y);ctx.globalAlpha=Math.min(1,d.t)*0.5;ctx.fillStyle=d.el==="fire"?"#140d08":d.el==="ice"?"#d4f1ff":"#4f8f35";ctx.beginPath();ctx.ellipse(x,y,d.r*cw*s,d.r*fh*0.4*s,0,0,7);ctx.fill()}
  ctx.globalAlpha=1;
  // armadilhas (ARM)
  for(const tr of G.traps){
    const[x,y]=P2(tr.col,tr.y),s=sc(tr.y);
    const tim=FXIMG[trapFxKey(tr)];
    if(tim){drawTrapSprite(tr,tim,x,y,s,now);continue}
    const r=cw*0.28*s*(1+tr.pop*0.25);
    const col=tr.kind==="mina_gelo"?"#9eeeff":tr.kind==="poca"?"#86d957":tr.kind==="runa"?"#ffe55c":tr.kind==="selo"?"#ffe27a":tr.kind==="mina_vento"?SCH.W.c:tr.kind==="areia_movedica"?SCH.T.c:(tr.sch==="F"?"#ff8a3c":"#c06bd9");
    ctx.fillStyle=col+"44";ctx.strokeStyle=col;ctx.lineWidth=2;
    ctx.beginPath();ctx.ellipse(x,y,r,r*0.48,0,0,7);ctx.fill();ctx.stroke();
    ctx.fillStyle=col;ctx.font=`700 ${Math.max(10,r*0.9)}px "Alegreya Sans",sans-serif`;ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.fillText(tr.kind==="mina_gelo"?"❄":tr.kind==="poca"?"☣":tr.kind==="runa"?"⚡":tr.kind==="selo"?"✠":tr.kind==="mina_vento"?"≈":tr.kind==="areia_movedica"?"▦":"▲",x,y);
    ctx.textBaseline="alphabetic";
  }
  // Poças no chão: lava (MAGMA), espinho (ESPINHEIRO) e incendio (Ressonância F)
  if(G.pools)for(const p of G.pools){
    const[x,y]=P2(p.col,p.y),s=sc(p.y),al=Math.min(1,p.t/0.4),r=cw*0.34*s*(1+p.pop*0.2);
    const pKey=p.kind==="espinho"?"chao_espinho":p.kind==="incendio"?"chao_incendio":"poca_lava";
    const im=FXIMG[pKey];
    if(im){
      const L=cw*0.95*s*(1+p.pop*0.2),k=L/im.width;
      ctx.save();
      if(FXART[pKey]&&FXART[pKey].add)ctx.globalCompositeOperation="lighter";
      ctx.globalAlpha=0.9*al;
      ctx.drawImage(im,x-im.width*k/2,y-im.height*k/2,im.width*k,im.height*k);
      ctx.restore();continue;
    }
    ctx.save();ctx.globalAlpha=0.75*al;
    const gr=ctx.createRadialGradient(x,y,1,x,y,r);
    if(p.kind==="espinho"){gr.addColorStop(0,"#b8f08a");gr.addColorStop(0.5,"#4a8c3a");gr.addColorStop(1,"#1a381400")}
    else{gr.addColorStop(0,"#ffd27a");gr.addColorStop(0.45,"#ff6a1a");gr.addColorStop(1,"#5a1a0800")}
    ctx.fillStyle=gr;ctx.beginPath();ctx.ellipse(x,y,r,r*0.42,0,0,7);ctx.fill();ctx.restore();
  }
  if(G.barriers)for(const b of G.barriers){
    const[x0,y]=P2(b.col,b.y),s=sc(b.y),w=cw*0.82*s*(1+b.pop*0.15),h=fh*0.42*s,bone=b.kind==="ossos";
    const fr=b.max>0?Math.max(0,Math.min(1,b.hp/b.max)):1,stage=fr>0.66?0:fr>0.33?1:2; // 3 estágios de rachadura
    const x=x0+(b.hitT>0?(Math.random()-0.5)*w*0.06:0); // tremida ao apanhar (só visual)
    let top=y-h;
    const bIm=bone?FXIMG.barreira_ossos:FXIMG.barreira; // sem a arte: desenho simples abaixo
    if(bIm){const im=bIm,k=(w*1.1)/im.width,iw=im.width*k,ih=im.height*k;ctx.save();ctx.fillStyle="#0005";ctx.beginPath();ctx.ellipse(x,y+h*0.1,w*0.55,h*0.22,0,0,7);ctx.fill();ctx.drawImage(im,x-iw/2,y-ih*0.85,iw,ih);ctx.restore();top=y-ih*0.85}
    else{
      ctx.save();
      ctx.fillStyle="#0006";ctx.beginPath();ctx.ellipse(x,y+h*0.12,w*0.55,h*0.22,0,0,7);ctx.fill();
      ctx.fillStyle=bone?"#d9cfb4":"#a8743c";ctx.strokeStyle=bone?"#5a5040":"#3a2410";ctx.lineWidth=2;
      rr(x-w/2,y-h,w,h,Math.min(6,h*0.25));ctx.fill();ctx.stroke();
      ctx.fillStyle=bone?"#efe8d4":"#c48a4a";for(let i=0;i<3;i++){rr(x-w/2+3+i*(w-6)/3,y-h+3,(w-6)/3-3,h*0.38,3);ctx.fill()}
      ctx.restore();
    }
    if(stage>0){ // rachaduras por cima (sprite ou desenho)
      ctx.save();ctx.strokeStyle=bone?"#4a4234":"#2a1808";ctx.lineWidth=Math.max(1.2,1.6*s);ctx.lineCap="round";ctx.beginPath();
      ctx.moveTo(x-w*0.18,y-h*0.95);ctx.lineTo(x-w*0.08,y-h*0.55);ctx.lineTo(x-w*0.2,y-h*0.2);
      if(stage>1){ctx.moveTo(x+w*0.22,y-h*0.8);ctx.lineTo(x+w*0.12,y-h*0.45);ctx.lineTo(x+w*0.25,y-h*0.1);ctx.moveTo(x-w*0.08,y-h*0.55);ctx.lineTo(x+w*0.12,y-h*0.45)}
      ctx.stroke();ctx.restore();
    }
    // barra de vida curta acima da pedra
    const bw=w*0.62,bh=Math.max(3,4*s),bx=x0-bw/2,by=top-bh-3;
    ctx.save();ctx.fillStyle="#000a";ctx.fillRect(bx-1,by-1,bw+2,bh+2);
    ctx.fillStyle=bone?"#e8e0cc":fr>0.33?"#e0b27a":"#ff7a4a";ctx.fillRect(bx,by,bw*fr,bh);
    if(b.hitT>0){ctx.fillStyle="#fff8";ctx.fillRect(bx,by,bw*fr,bh)}
    ctx.restore();
  }
  // prévia da próxima onda
  if(!G.inWave&&G.next){const pv=preview(G.next);ctx.font=`700 ${Math.max(12,fh*0.2)}px "Alegreya Sans",sans-serif`;ctx.textAlign="left";ctx.textBaseline="middle";
    for(let c=0;c<LANES;c++){const o=pv[c];if(!o.n)continue;const y=SY(0.5),x=SX(c,0.5),hot=o.n>=Math.max(4,G.next.list.length*0.3);
      const lab="×"+o.n,w=fh*0.36+ctx.measureText(lab).width+12;rr(x-w/2,y-fh*0.2,w,fh*0.4,fh*0.2);ctx.fillStyle=hot?"#5a1d0ecc":"#000b";ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle=o.top==="boss"?"#ffb83d":hot?"#ff7a5c":"#ffffff55";ctx.stroke();
      const k=o.top,F=FOES[G.ph.th],lk=k==="g"?F.g:(k==="r"||k==="m")?F.r:k==="b"?F.b:k==="boss"?F.boss:XL[k],pp=lk[0].split(",");
      const isz=fh*0.42,pk=enemyArtKey(k),pim=IMG[pk]||IMG[EART[k]];if(pim){const a2=artCanvas("pv"+pk,pim,isz*0.9*dpr,"",""),aw=a2.width/dpr,ah=a2.height/dpr;ctx.drawImage(a2,x-w/2+4+(isz-aw)/2,y-ah/2,aw,ah)}else ctx.drawImage(sprite({r:pp[0],c:pp[1],a:pp[2],b:false,t:1},lk[1],0,isz,true,0),x-w/2+2,y-isz*0.58,isz,isz);
      ctx.fillStyle="#fff";ctx.fillText(lab,x-w/2+fh*0.36+6,y+1)}
    ctx.textBaseline="alphabetic";
    if(G.next.pat!=="linha"){ctx.font=`700 ${Math.max(12,fh*0.19)}px "Alegreya Sans",sans-serif`;ctx.textAlign="center";const t="Próxima: "+PATN[G.next.pat];ctx.lineWidth=4;ctx.strokeStyle="#000c";ctx.strokeText(t,W/2,SY(1.5));ctx.fillStyle="#ffd24a";ctx.fillText(t,W/2,SY(1.5))}
  }
  const moving=drag&&drag.moved;
  const reachPv=activeReachPreview();
  if(reachPv)drawReachOverlay(reachPv,now);
  if(moving){for(const u of G.units){if(u===drag.u)continue;const ok=!fusionOf(drag.u,u).err,[x,y]=cellC(u.col,u.r);rr(x-cw/2+3,y-fh/2+3,cw-6,fh-6,8);ctx.lineWidth=2;ctx.strokeStyle=ok?"#e4b548":"#ffffff40";ctx.setLineDash(ok?[6,4]:[]);ctx.lineDashOffset=FXQ===FXQ_CFG.baixo?0:-now*14;ctx.stroke();ctx.setLineDash([])}}
  if(sel&&G.units.includes(sel)&&!moving){const[x,y]=cellC(sel.col,sel.r);rr(x-cw/2+2,y-fh/2+2,cw-4,fh-4,9);ctx.lineWidth=2.5;ctx.strokeStyle="#ffe9a3";ctx.stroke()}
  // entidades por profundidade
  const all=[];for(const e of G.enemies)all.push([e.y,e,0]);for(const u of G.units)if(!(moving&&drag.u===u))all.push([u.y,u,1]);
  all.sort((a,b)=>a[0]-b[0]);
  for(const it of all){if(it[2]){const[x,y]=cellC(it[1].col,it[1].r);drawUnit(it[1],x,y)}else{const e=it[1],inR=reachPv&&reachPv.bands.some(b=>enemyInReach(b,e));drawEnemy(e,now,inR?reachPv.colHex:null)}}
  if(G.mFade&&G.mFade.length){
    for(const mf of G.mFade){
      const al=Math.max(0,mf.t/mf.max),[fx,fy]=P2(mf.x,mf.y),mim=MIMG[mf.kind];
      ctx.save();ctx.globalAlpha=al*0.7;
      if(mim){const hpx=fh*0.84*(0.55+0.45*al),art=artCanvas("mf_"+mf.kind,mim,hpx*dpr,mf.col),aw=art.width/dpr,ah=art.height/dpr,pd=art.pad/dpr;ctx.drawImage(art,fx-aw/2,fy+fh*0.36-ah+pd-(1-al)*12,aw,ah)}
      ctx.strokeStyle=mf.col;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(fx,fy+fh*0.34,cw*0.34*(1.2-0.4*al),fh*0.11*(1.2-0.4*al),0,0,7);ctx.stroke();
      ctx.restore();
    }
  }
  for(const s of G.shots)drawShot(s);
  for(const a of G.arcs){ctx.globalAlpha=Math.min(1,a.t*6);
    if(a.beam){
      const[x,y]=P2(a.x,a.y),f=Math.max(0,Math.min(1,a.t/(a.max||0.75))),bw=cw*(0.55+0.55*(1-f));
      const bg2=ctx.createLinearGradient(x-bw/2,0,x+bw/2,0);
      bg2.addColorStop(0,"rgba(255,220,120,0)");bg2.addColorStop(0.32,`rgba(255,226,130,${0.55*f})`);bg2.addColorStop(0.5,`rgba(255,255,240,${0.95*f})`);bg2.addColorStop(0.68,`rgba(255,226,130,${0.55*f})`);bg2.addColorStop(1,"rgba(255,220,120,0)");
      ctx.fillStyle=bg2;ctx.fillRect(x-bw/2,0,bw,y+fh*0.2);
      if(a.boar&&MIMG.javali){ // javali do Senhor das Feras: sai da linha dos heróis e corre até o topo da coluna
        const im=MIMG.javali,k=1-f,yy=a.y+0.3-(a.y+1.2)*k,[bx,by]=P2(a.x,yy),s=sc(Math.max(0,yy)),h=fh*1.05*s,w=h*im.width/im.height;
        ctx.globalAlpha=Math.min(1,a.t*5);ctx.drawImage(im,bx-w/2,by-h*0.85,w,h);
      }
    }
    else if(a.glow){const[x,y]=P2(a.x,a.y),s=sc(a.y),rad=Math.max(10,a.r*fh*s*(1.25-0.4*(a.t/(a.max||0.65)))),al=Math.max(0,Math.min(1,a.t/(a.max||0.65)));const gr=ctx.createRadialGradient(x,y,2,x,y,rad);gr.addColorStop(0,`hsla(${a.h},95%,86%,${0.82*al})`);gr.addColorStop(0.45,`hsla(${a.h},90%,60%,${0.42*al})`);gr.addColorStop(1,`hsla(${a.h},90%,50%,0)`);ctx.fillStyle=gr;ctx.beginPath();ctx.arc(x,y,rad,0,7);ctx.fill()}
    else if(a.ring){const[x,y]=P2(a.x,a.y),s=sc(a.y);ctx.fillStyle=`hsl(${a.h} 85% 70% / .18)`;ctx.strokeStyle=`hsl(${a.h} 85% 75%)`;ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(x,y,Math.max(1,a.r*cw*s*(1-a.t*2)),Math.max(1,a.r*fh*0.55*s*(1-a.t*2)),0,0,7);ctx.fill();ctx.stroke()}
    else if(a.slash){const[x,y]=P2(a.x,a.y),s=sc(a.y);ctx.strokeStyle="#fff";ctx.lineCap="round";ctx.lineWidth=fh*0.06;ctx.beginPath();ctx.arc(x,y,fh*0.32*s,Math.PI*0.15,Math.PI*0.85);ctx.stroke()}
    else{ctx.strokeStyle="#fff7b0";ctx.shadowColor="#ffe55c";ctx.shadowBlur=8;ctx.lineWidth=2.5;ctx.lineJoin="round";ctx.beginPath();const[x1,y1]=P2(a.x1,a.y1),[x2,y2]=P2(a.x2,a.y2);ctx.moveTo(x1,y1);for(let i=1;i<4;i++){const f=i/4;ctx.lineTo(x1+(x2-x1)*f+(Math.random()-.5)*cw*0.25,y1+(y2-y1)*f+(Math.random()-.5)*fh*0.25)}ctx.lineTo(x2,y2);ctx.stroke();ctx.shadowBlur=0}}
  ctx.globalAlpha=1;
  fxDraw();
  if(!th.light)ctx.globalCompositeOperation="lighter";
  if(!window.__gpuParts)for(const p of G.parts){ // com a camada GPU ligada (src/pixi/gpu-fx.js) as partículas vão para o WebGL
    const[x,y]=P2(p.x,p.y),pr=p.r*fh*sc(p.y);
    ctx.globalAlpha=Math.max(0,p.t/p.l);ctx.fillStyle=p.col;
    if(p.star){
      ctx.beginPath();ctx.moveTo(x,y-pr*1.6);ctx.lineTo(x+pr*0.45,y-pr*0.45);ctx.lineTo(x+pr*1.6,y);ctx.lineTo(x+pr*0.45,y+pr*0.45);ctx.lineTo(x,y+pr*1.6);ctx.lineTo(x-pr*0.45,y+pr*0.45);ctx.lineTo(x-pr*1.6,y);ctx.lineTo(x-pr*0.45,y-pr*0.45);ctx.closePath();ctx.fill();
    }else{ctx.beginPath();ctx.arc(x,y,pr,0,7);ctx.fill()}
  }
  ctx.globalCompositeOperation="source-over";ctx.globalAlpha=1;
  {const[col,vx,vy,n]=th.amb;ctx.fillStyle=col;for(let i=0;i<n;i++){const sx0=(Math.sin(i*91.7)*0.5+0.5)*W,sy0=(Math.sin(i*47.3)*0.5+0.5)*eH;const x=((sx0+vx*now*22+Math.sin(now*0.4+i)*14)%W+W)%W,y=((sy0+vy*now*22+Math.cos(now*0.5+i*2)*10)%eH+eH)%eH;ctx.globalAlpha=0.3+0.3*Math.sin(now*2+i*1.7);ctx.beginPath();ctx.arc(x,y,1.2+(i%3)*0.6,0,7);ctx.fill()}}
  ctx.globalAlpha=1;
  // muralha (artes do HUD: battle visual em render/hud-art.js); sem artes, a barra antiga
  if(!(typeof drawWallArt==="function"&&drawWallArt())){const wy=eH+FROWS*fh,bw=W*0.56,bx=(W-bw)/2,by=wy+(H-wy)/2-6,ml=G.maxLives||100,f=Math.max(0,G.lives/ml);rr(bx-2,by-2,bw+4,16,8);ctx.fillStyle=G.wallT>0?"#5a1d0e":"#1b1f1c";ctx.fill();rr(bx,by,bw*f,12,6);ctx.fillStyle=f>0.5?"#7bd957":f>0.25?"#f2c14e":"#e0604a";ctx.fill();ctx.font=`700 11px "Alegreya Sans",sans-serif`;ctx.textAlign="center";ctx.fillStyle="#fff";ctx.fillText(ml===1?("Muralha "+Math.ceil(G.lives)+"/1"):("Muralha "+Math.ceil(G.lives)+"%"),W/2,by+10)}
  for(const f of G.floats){const[x,y]=P2(f.x,f.y);ctx.globalAlpha=Math.min(1,f.t*2);ctx.font=`700 ${Math.max(13,fh*0.24)}px "Alegreya Sans",sans-serif`;ctx.textAlign="center";ctx.lineWidth=3;ctx.strokeStyle="#000a";ctx.strokeText(f.txt,x,y);ctx.fillStyle=f.col;ctx.fillText(f.txt,x,y);ctx.globalAlpha=1}
  if(moving){
    const cc=cellOf(drag.px,drag.py),t=cc&&unitAt(cc[0],cc[1]);
    if(cc){
      const[x,y]=cellC(cc[0],cc[1]),blk=G.blocked&&G.blocked.has(cc[0]);
      const fz0=(t&&t!==drag.u)?fusionOf(drag.u,t):null;
      const lockedDrag=blk||(G.inWave&&(!t||(fz0&&fz0.err)))||(fz0&&(fz0.errKind==="level"||fz0.errKind==="realm"));
      rr(x-cw/2+1,y-fh/2+1,cw-2,fh-2,10);
      ctx.strokeStyle=lockedDrag?"#e0604a":(fz0&&!fz0.err)?"#e4b548":(t&&t!==drag.u)?"#9fd3ff":"#fff";
      ctx.lineWidth=3;ctx.stroke();
    }
    drawUnit(drag.u,drag.px,drag.py-fh*0.3,true);
    if(!t&&cc&&G.inWave&&!(G.blocked&&G.blocked.has(cc[0]))){
      const[cx2,cy2]=cellC(cc[0],cc[1]),nm="Reorganize na preparação";
      ctx.font=`700 ${Math.max(11,fh*0.18)}px "Alegreya Sans",sans-serif`;
      const w=ctx.measureText(nm).width+16,lx=Math.min(W-w/2-4,Math.max(w/2+4,cx2)),ly=Math.max(14,cy2-fh*0.95);
      rr(lx-w/2,ly-12,w,24,8);ctx.fillStyle="#3a1c18";ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle="#ff7a5c";ctx.stroke();
      ctx.fillStyle="#ffd2c8";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(nm,lx,ly);ctx.textBaseline="alphabetic";
    }else if(t&&t!==drag.u){
      const fz=fusionOf(drag.u,t),[cx2,cy2]=cellC(cc[0],cc[1]);
      ctx.font=`700 ${Math.max(12,fh*0.2)}px "Alegreya Sans",sans-serif`;
      if(fz.errKind==="level"||fz.errKind==="realm"){
        const nm=fz.errKind==="level"?("🔒 Nível "+fz.needTier+" (conta Nv "+fz.needLv+")"):"🔒 Libera no Reino 6";
        const w=ctx.measureText(nm).width+18,lx=Math.min(W-w/2-4,Math.max(w/2+4,cx2)),ly=Math.max(14,cy2-fh*0.95);
        rr(lx-w/2,ly-13,w,26,8);ctx.fillStyle="#241a1a";ctx.fill();ctx.lineWidth=1.8;ctx.strokeStyle="#ff7a5c";ctx.stroke();
        ctx.fillStyle="#ffd8c8";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(nm,lx,ly);ctx.textBaseline="alphabetic";
      }else if(fz.divine){
        if(fz.id)preloadGodVid(fz.id);
        const pre="✦ Fusão Divina ✦",f1=Math.max(13,fh*0.22);
        ctx.font=`700 ${f1}px "Alegreya Sans",sans-serif`;
        const w=ctx.measureText(pre).width+26,hh=32;
        const lx=Math.min(W-w/2-4,Math.max(w/2+4,cx2)),ly=Math.max(hh/2+4,cy2-fh*0.98);
        rr(lx-w/2,ly-hh/2,w,hh,10);ctx.fillStyle="#1f1608";ctx.fill();ctx.lineWidth=2.4;ctx.strokeStyle=`hsl(${(now*90)%360} 92% 74%)`;ctx.stroke();
        ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle="#fff3b0";ctx.fillText(pre,lx,ly+1);ctx.textBaseline="alphabetic";
      }else if(fz.id){
        const fc=C[fz.id],pre="→ "+fc.n,isz=Math.max(22,fh*0.38);
        const allSup=fz.probs[4]>=100;
        const rt=allSup?"✦ SUPREMO 100%!":(fz.pityReady?"★ Lendário+ garantido!":RAR_ORD.map((k,i)=>fz.probs[i]>0?(k+" "+fz.probs[i]+"%"):"").filter(Boolean).join(" · "));
        const f1=Math.max(12,fh*0.2),f2=Math.max(10,fh*0.16);
        ctx.font=`700 ${f1}px "Alegreya Sans",sans-serif`;const w1=ctx.measureText(pre).width;
        ctx.font=`700 ${f2}px "Alegreya Sans",sans-serif`;const w2=ctx.measureText(rt).width;
        const w=isz+Math.max(w1,w2)+20,hh=Math.max(34,isz+8);
        const lx=Math.min(W-w/2-4,Math.max(w/2+4,cx2)),ly=Math.max(hh/2+4,cy2-fh*0.98);
        const pvRar=allSup?"S":fz.pityReady?"L":(P.bestRar[fz.id]||RAR_ORD[fz.probs.indexOf(Math.max(...fz.probs))]||"C");
        rr(lx-w/2,ly-hh/2,w,hh,8);ctx.fillStyle="#ffe9a3";ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=allSup?`hsl(${(now*120)%360} 90% 62%)`:fz.pityReady?"#ffb83d":RAR[pvRar].c;ctx.stroke();
        const fim=artSrc(fc,pvRar);
        if(fim){const hfit=isz*Math.min(1,fim.height/fim.width),fa=artCanvas("pv_"+artKey(fc,pvRar),fim,hfit*dpr,"",""),aw=fa.width/dpr,ah=fa.height/dpr;ctx.drawImage(fa,lx-w/2+6+(isz-aw)/2,ly-ah/2,aw,ah)}
        else ctx.drawImage(sprite(fc.look,fc.h,fc.h2,isz,false,0),lx-w/2+6,ly-isz*0.58,isz,isz);
        ctx.textAlign="left";ctx.textBaseline="middle";
        ctx.font=`700 ${f1}px "Alegreya Sans",sans-serif`;ctx.fillStyle="#1b1a12";ctx.fillText(pre,lx-w/2+isz+10,ly-hh*0.2);
        ctx.font=`700 ${f2}px "Alegreya Sans",sans-serif`;ctx.fillStyle=(allSup||fz.pityReady)?"#9c5b00":"#4b3b18";ctx.fillText(rt,lx-w/2+isz+10,ly+hh*0.22);ctx.textBaseline="alphabetic";
      }else{
        const nm=t.minion?"Lacaio (fixo)":G.inWave?"Reorganize na preparação":(fz.errKind==="rar"||fz.errKind==="school"||fz.errKind==="pantheon"||fz.errKind==="max")?fz.err:"Trocar de lugar";
        const w=ctx.measureText(nm).width+16,lx=Math.min(W-w/2-4,Math.max(w/2+4,cx2)),ly=Math.max(14,cy2-fh*0.95);
        rr(lx-w/2,ly-12,w,24,8);ctx.fillStyle=(t.minion||G.inWave)?"#ffd2c4":"#cfe8ff";ctx.fill();ctx.fillStyle="#1b1a12";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(nm,lx,ly);ctx.textBaseline="alphabetic";
      }
    }
  }
  if(G.godFx){
    const gf=G.godFx,al=Math.max(0,Math.min(1,gf.t/gf.max)),[gx,gy]=P2(gf.x,gf.y);
    ctx.save();ctx.globalAlpha=0.42*al;ctx.fillStyle="#080512";ctx.fillRect(-10,-10,W+20,H+20);
    ctx.globalAlpha=0.85*al;ctx.strokeStyle="#fff4b8";ctx.lineWidth=3;
    for(let i=0;i<6;i++){const ang=now*1.8+i*Math.PI/3;ctx.beginPath();ctx.moveTo(gx,gy);ctx.lineTo(gx+Math.cos(ang)*W*0.9,gy+Math.sin(ang)*H*0.9);ctx.stroke()}
    ctx.restore();
  }
  if(G.supDim>0){ctx.fillStyle=`rgba(6,4,14,${0.58*(G.supDim/0.30)})`;ctx.fillRect(-10,-10,W+20,H+20)}
  if(G.aim){ctx.strokeStyle=`rgb(255 138 60 / ${0.5+0.3*Math.sin(now*6)})`;ctx.lineWidth=4;ctx.strokeRect(2,2,W-4,H-4)}
  if(G.banner){const b=G.banner,al=Math.max(0,Math.min(1,b.t*3,((b.max||1.3)-b.t)*6));ctx.globalAlpha=al;let fs=Math.min(W*0.11,fh*0.8);ctx.font=`700 ${fs}px "Grenze Gotisch",serif`;const bw=ctx.measureText(b.txt).width;if(bw>W*0.9){fs*=W*0.9/bw;ctx.font=`700 ${fs}px "Grenze Gotisch",serif`}ctx.textAlign="center";ctx.lineWidth=6;ctx.strokeStyle="#000c";const by=eH*0.45;ctx.strokeText(b.txt,W/2,by);ctx.fillStyle=b.col;ctx.fillText(b.txt,W/2,by);ctx.globalAlpha=1}
  if(G.archSpeech){
    const sp=G.archSpeech,el=(performance.now()-(sp.t0||0))/1000,dur=2.4;
    if(el>=dur)G.archSpeech=null;
    else{
      const al=Math.max(0,Math.min(1,el*5,(dur-el)*2.5));
      ctx.save();ctx.globalAlpha=al;
      const fs=Math.max(11,Math.min(14,W*0.034));
      ctx.font=`700 ${fs}px "Alegreya Sans",sans-serif`;
      const txt="“"+sp.txt+"”",tw=Math.min(W-28,ctx.measureText(txt).width+22),bh=fs+16,bx=W/2-tw/2,by=Math.max(10,eH*0.12);
      rr(bx,by,tw,bh,10);ctx.fillStyle="#0e1412e6";ctx.fill();ctx.lineWidth=1.8;ctx.strokeStyle=sp.col||"#ffe27a";ctx.stroke();
      ctx.fillStyle="#f7f1e0";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(txt,W/2,by+bh/2+0.5,tw-16);
      ctx.restore();
    }
  }
  if(G.flash>0){ctx.fillStyle=`rgb(208 60 50 / ${G.flash*0.5})`;ctx.fillRect(-10,-10,W+20,H+20)}
  if(window.GPUFX&&window.GPUFX.on)window.GPUFX.frame(); // camada WebGL (beta, ?pixi=1)
}

