/* ================= aura elemental em 3 camadas (só visual) ================= */
// Liga apenas nos heróis marcados em CLEAN_ART (artes já sem efeitos desenhados no sprite).
// Receitas personalizadas por herói ficam em HERO_FX: { bg, gnd, front } (editável pelo Estúdio).
// Usa Math.random() e performance.now(): nunca toca na lógica da batalha nem em rnd() (PvP repetível).
const CLEAN_ART={
  dragoaArq:1
};
const HERO_FX={
  dragoaArq:{bg:"chama_anim",gnd:"",front:"escola"}
};

const AURA_GLOW_SCH={F:1,G:1,L:1,R:1,W:1,runa:1,pena:1};
const AURA_EXTRA_COL={mariposa:"#86d957",runa:"#6ff2ff",pena:"#ffe27a"};
const AURA_CFG={
  C:{rate:1.8,maxP:3, gRate:0,  gMax:0, ring:0, halo:0,    orb:0, burst:0, bgMul:0.0,  gndMul:0.0},
  R:{rate:4.2,maxP:6, gRate:3.0,gMax:4, ring:0, halo:0,    orb:0, burst:0, bgMul:0.55, gndMul:0.65},
  E:{rate:8.0,maxP:11,gRate:5.2,gMax:6, ring:1, halo:0.24, orb:0, burst:0, bgMul:0.82, gndMul:0.85},
  L:{rate:11.5,maxP:15,gRate:7.5,gMax:8,ring:2, halo:0.38, orb:7, burst:1, bgMul:1.05, gndMul:1.05}
};
const AURA_MAX_TOTAL=240; // teto global para 20+ heróis no campo
let _auraFrameT=-1,_auraFrameCount=0;

function auraSchoolsOf(c,frontOpt){
  if(frontOpt==="nenhum")return [];
  if(frontOpt==="elem4")return ["F","G","R","N"];
  if(frontOpt==="elem8")return ["F","G","L","N","R","S","T","W"];
  if(frontOpt==="mariposa"||frontOpt==="runa"||frontOpt==="pena")return [frontOpt];
  if(frontOpt&&frontOpt!=="escola"&&SCH[frontOpt])return [frontOpt];
  const s1=c.s;
  if(c.tier>=2&&c.tier<=4&&c.rec&&c.rec.length===2){
    const a=c.rec[0],b=c.rec[1];
    if(a&&b&&a!==b&&SCH[a]&&SCH[b])return [a,b];
  }
  return [s1];
}
function auraColOf(sch){return SCH[sch]?SCH[sch].c:(AURA_EXTRA_COL[sch]||"#ffffff")}

function auraQualityMul(){
  if(typeof FXQ==="undefined"||!FXQ)return 1;
  return FXQ.part<=0.5?0.3:FXQ.part<1?0.6:1;
}

function auraTierKey(ur,c){
  if(ur==="S"||ur==="D"||c.tier===5)return "L";
  return AURA_CFG[ur]?ur:"C";
}

function ensureUnitAura(u,rk,schools){
  let st=u._aura;
  const k=schools.join("");
  if(!st||st.rk!==rk||st.k!==k){
    st={rk,k,lastT:0,pAcc:0,gAcc:0,parts:[],gFx:[],orbs:[],bolts:[],evT:0.8+Math.random()*0.7};
    const cfg=AURA_CFG[rk];
    if(cfg.orb>0&&schools.length>0){
      const nOrb=schools.length>=4?Math.max(cfg.orb,schools.length):cfg.orb;
      for(let i=0;i<nOrb;i++){
        st.orbs.push({
          ang:(i/nOrb)*6.283185,
          hp:i/nOrb,
          spd:1.8+(i%3)*0.26,
          rise:0.38+(i%2)*0.14,
          szm:0.84+(i%3)*0.16,
          seed:i*1.73,
          si:i%schools.length
        });
      }
    }
    u._aura=st;
  }
  return st;
}

function auraPickSch(schools,idx){
  if(!schools.length)return "F";
  if(typeof idx==="number")return schools[idx%schools.length];
  return schools[Math.floor(Math.random()*schools.length)];
}

function drawAuraArtSprite(sch,x,y,sz,al,rot,flipX,qm,now){
  if(al<=0.01)return;
  const im=typeof FXIMG!=="undefined"?FXIMG["aura_"+sch]:null;
  const col=auraColOf(sch);
  if(im&&im.width>0&&im.height>0){
    const mx=im.width>im.height?im.width:im.height;
    const dw=(im.width/mx)*sz,dh=(im.height/mx)*sz;
    ctx.save();
    ctx.translate(x,y);
    if(AURA_GLOW_SCH[sch]&&qm>=0.6){
      ctx.save();
      ctx.globalCompositeOperation="lighter";
      ctx.globalAlpha=al*0.32;
      const r=sz*0.66,gr=ctx.createRadialGradient(0,0,r*0.1,0,0,r);
      gr.addColorStop(0,col);gr.addColorStop(1,col+"00");
      ctx.fillStyle=gr;ctx.beginPath();ctx.arc(0,0,r,0,6.2832);ctx.fill();
      ctx.restore();
    }
    ctx.rotate(rot);
    const flap=sch==="mariposa"?(0.42+0.58*Math.abs(Math.sin((now||0)*14+x))):1;
    ctx.scale((flipX?-1:1)*flap,1);
    ctx.globalAlpha=al;
    ctx.drawImage(im,-dw/2,-dh/2,dw,dh);
    ctx.restore();
    return;
  }
  ctx.save();
  ctx.globalCompositeOperation=sch==="S"?"source-over":"lighter";
  ctx.globalAlpha=al*0.85;
  ctx.fillStyle=col;
  ctx.beginPath();ctx.arc(x,y,Math.max(1.5,sz*0.28),0,6.2832);ctx.fill();
  ctx.restore();
}

function drawAuraSpark(sch,x,y,r,al){
  if(al<=0.01)return;
  const col=auraColOf(sch);
  ctx.save();
  ctx.globalCompositeOperation=sch==="S"?"source-over":"lighter";
  ctx.globalAlpha=al;
  const gr=ctx.createRadialGradient(x,y,r*0.1,x,y,r*2.0);
  gr.addColorStop(0,sch==="S"?"#1d072e":"#ffffff");
  gr.addColorStop(0.45,col);
  gr.addColorStop(1,col+"00");
  ctx.fillStyle=gr;
  ctx.beginPath();ctx.arc(x,y,r*2.0,0,6.2832);ctx.fill();
  ctx.restore();
}

// ==================== CAMADA 1: FUNDO (atrás do personagem) ====================
function drawAuraBgLayer(bgKey,x,base,fh,now,mul,alMul,seed){
  if(!bgKey||mul<=0.01)return;
  const im=typeof FXIMG!=="undefined"?FXIMG["bg_"+bgKey]:null;
  if(!im||!im.width)return;
  ctx.save();
  if(bgKey==="chama_anim"){
    // Tira horizontal de 18 quadros (extraída de vídeo Flow) em loop suave a 14 fps
    const nf=18,fw=im.width/nf,fh0=im.height;
    const fi=Math.floor((now*14+seed*3)%nf);
    const h=fh*1.32*mul,w=h*(fw/fh0);
    ctx.globalAlpha=Math.min(1,0.94*alMul);
    ctx.drawImage(im,fi*fw,0,fw,fh0,x-w/2,base-h+fh*0.04,w,h);
    if(mul>=0.95){
      ctx.globalCompositeOperation="lighter";
      ctx.globalAlpha=0.26*alMul;
      ctx.drawImage(im,fi*fw,0,fw,fh0,x-w*0.44,base-h*1.04+fh*0.04,w*0.88,h*1.04);
    }
  }else if(bgKey==="chama"){
    // Labareda grande pulsando e ondulando atrás do corpo
    const h=fh*1.18*mul,w=h*(im.width/im.height);
    const sx=1+0.06*Math.sin(now*6.5+seed),sy=0.92+0.12*Math.sin(now*8.2+seed*1.7);
    const sway=Math.sin(now*4.2+seed)*fh*0.03;
    ctx.translate(x+sway,base+fh*0.03);
    ctx.scale(sx,sy);
    ctx.globalAlpha=Math.min(1,0.88*alMul);
    ctx.drawImage(im,-w/2,-h,w,h);
    if(mul>=0.95){
      ctx.globalCompositeOperation="lighter";
      ctx.globalAlpha=0.35*alMul;
      ctx.scale(0.84,1.08);
      ctx.drawImage(im,-w/2,-h,w,h);
    }
  }else if(bgKey==="vapor"){
    // 3 nuvens de vapor subindo, expandindo e sumindo atrás do corpo
    const cnt=mul>=0.9?3:2;
    for(let i=0;i<cnt;i++){
      const p=(now*0.38+i/cnt+seed*0.13)%1;
      const sc=(0.55+p*0.65)*mul;
      const w=fh*0.95*sc,h=w*(im.height/im.width);
      const ox=Math.sin(p*6.28+i*2.1)*fh*0.16;
      const oy=-fh*(0.15+p*0.85);
      const a=Math.sin(p*3.1416)*0.68*alMul;
      ctx.globalAlpha=a;
      ctx.drawImage(im,x+ox-w/2,base+oy-h/2,w,h);
    }
  }else if(bgKey==="halo"){
    // Halo solar dourado girando atrás do tronco/cabeça
    const sz=fh*1.12*mul;
    const pulse=0.95+0.07*Math.sin(now*3.2+seed);
    ctx.translate(x,base-fh*0.58);
    ctx.rotate(now*0.55);
    ctx.scale(pulse,pulse);
    ctx.globalAlpha=0.86*alMul;
    ctx.drawImage(im,-sz/2,-sz/2,sz,sz);
  }else if(bgKey==="abismo"){
    // Vórtice sombrio girando atrás do corpo
    const sz=fh*1.18*mul;
    const pulse=0.92+0.09*Math.sin(now*3.8+seed);
    ctx.translate(x,base-fh*0.5);
    ctx.rotate(-now*0.9);
    ctx.scale(pulse,pulse);
    ctx.globalAlpha=0.86*alMul;
    ctx.drawImage(im,-sz/2,-sz/2,sz,sz);
  }else if(bgKey==="tempestade"){
    // Nuvem de tempestade pairando atrás/acima com clarão elétrico periódico
    const w=fh*1.28*mul,h=w*(im.height/im.width);
    const sway=Math.sin(now*2.2+seed)*fh*0.05;
    const bob=Math.sin(now*3.1+seed)*fh*0.03;
    const flash=(Math.sin(now*7.5+seed*3)>0.92)?1:0;
    ctx.translate(x+sway,base-fh*0.72+bob);
    ctx.globalAlpha=(flash?1:0.88)*alMul;
    ctx.drawImage(im,-w/2,-h/2,w,h);
    if(flash){
      ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.45*alMul;
      ctx.drawImage(im,-w/2,-h/2,w,h);
    }
  }else if(bgKey==="eclipse"){
    // Eclipse arcano girando suavemente atrás do herói
    const sz=fh*1.16*mul,pulse=0.94+0.07*Math.sin(now*2.8+seed);
    ctx.translate(x,base-fh*0.56);
    ctx.rotate(now*0.32);
    ctx.scale(pulse,pulse);
    ctx.globalAlpha=0.9*alMul;
    ctx.drawImage(im,-sz/2,-sz/2,sz,sz);
  }else if(bgKey==="asas"){
    // Asas douradas batendo suavemente atrás das costas
    const w=fh*1.48*mul,h=w*(im.height/im.width);
    const flapX=0.9+0.12*Math.sin(now*3.8+seed),flapY=0.96+0.06*Math.cos(now*3.8+seed);
    ctx.translate(x,base-fh*0.56);
    ctx.scale(flapX,flapY);
    ctx.globalAlpha=0.92*alMul;
    ctx.drawImage(im,-w/2,-h/2,w,h);
  }
  ctx.restore();
}

// ==================== CAMADA 2: CHÃO (na base dos pés) ====================
function drawAuraGndLayer(gndKey,x,base,cw,fh,now,mul,alMul,seed,frontPass){
  if(!gndKey||mul<=0.01)return;
  const im=typeof FXIMG!=="undefined"?FXIMG["gnd_"+gndKey]:null;
  if(!im||!im.width)return;
  ctx.save();
  if(gndKey==="mao"){
    // Mãos esqueléticas emergindo de baixo da linha dos pés com recorte (clip)
    const slots=mul>=0.95?[
      {ox:-cw*0.32,oy:2,sc:0.46,ph:0,flip:false,front:false},
      {ox:cw*0.34,oy:3,sc:0.44,ph:2.1,flip:true,front:false},
      {ox:-cw*0.16,oy:7,sc:0.38,ph:4.2,flip:true,front:true}
    ]:[
      {ox:-cw*0.3,oy:2,sc:0.42,ph:0,flip:false,front:false},
      {ox:cw*0.3,oy:4,sc:0.40,ph:2.5,flip:true,front:true}
    ];
    for(const sl of slots){
      if(sl.front!==frontPass)continue;
      const cyc=0.5+0.5*Math.sin(now*1.9+sl.ph+seed);
      const h=fh*sl.sc*mul,w=h*(im.width/im.height);
      const gy=base+sl.oy;
      const rise=(0.35+0.65*cyc)*h;
      ctx.save();
      ctx.beginPath();
      ctx.rect(x+sl.ox-w,gy-h*1.3,w*2,h*1.3);
      ctx.clip();
      ctx.translate(x+sl.ox,gy+h-rise);
      ctx.rotate(Math.sin(now*2.8+sl.ph)*0.09);
      if(sl.flip)ctx.scale(-1,1);
      ctx.globalAlpha=(0.6+0.38*cyc)*alMul;
      ctx.drawImage(im,-w/2,-h,w,h);
      ctx.restore();
    }
  }else if(gndKey==="raizes"){
    // Raízes/vinhas crescendo nos lados da base
    if(!frontPass){
      const h=fh*0.58*mul,w=h*(im.width/im.height);
      const sway=Math.sin(now*2.4+seed)*0.04;
      ctx.translate(x,base+fh*0.04);
      ctx.rotate(sway);
      ctx.globalAlpha=0.9*alMul;
      ctx.drawImage(im,-w/2,-h,w,h);
    }
  }else if(gndKey==="gelo"){
    // Estalagmites de gelo surgindo na base dos pés
    const sc=mul>=0.95?0.56:0.46;
    if(!frontPass){
      const h=fh*sc,w=h*(im.width/im.height);
      ctx.globalAlpha=0.88*alMul;
      ctx.drawImage(im,x-cw*0.32-w*0.5,base-h+fh*0.04,w,h);
      ctx.save();ctx.translate(x+cw*0.32,base+fh*0.04);ctx.scale(-1,1);
      ctx.drawImage(im,-w*0.5,-h,w,h);ctx.restore();
    }
  }else if(gndKey==="magma"){
    // Rochas de magma pulsando atrás dos pés
    if(!frontPass){
      const w=cw*0.92*mul,h=w*(im.height/im.width);
      const p=0.88+0.12*Math.sin(now*4.5+seed);
      ctx.globalAlpha=p*alMul;
      ctx.drawImage(im,x-w/2,base-h+fh*0.08,w,h);
    }
  }else if(gndKey==="veneno"){
    // Bolhas/poça tóxica borbulhando na base dos pés
    if(!frontPass){
      const w=cw*0.94*mul,h=w*(im.height/im.width);
      const sy=0.9+0.12*Math.sin(now*5.2+seed);
      ctx.translate(x,base+fh*0.06);
      ctx.scale(1,sy);
      ctx.globalAlpha=0.9*alMul;
      ctx.drawImage(im,-w/2,-h,w,h);
    }
  }else if(gndKey==="areia"){
    // Redemoinho de areia varrendo na frente dos pés
    if(frontPass){
      const w=cw*1.08*mul,h=w*(im.height/im.width);
      const ox=Math.sin(now*5.5+seed)*cw*0.08;
      const sx=0.92+0.1*Math.cos(now*6.2+seed);
      ctx.translate(x+ox,base+fh*0.06);
      ctx.scale(sx,1);
      ctx.globalAlpha=0.86*alMul;
      ctx.drawImage(im,-w/2,-h*0.72,w,h);
    }
  }
  ctx.restore();
}

function drawAuraGroundRing(sch,cx,base,cw,fh,strong,now,alMul){
  const col=auraColOf(sch);
  const rx=cw*(strong?0.43:0.38),ry=fh*(strong?0.148:0.125);
  const pulse=0.82+0.18*Math.sin(now*(strong?5.5:4));
  ctx.save();
  ctx.globalCompositeOperation=sch==="S"?"source-over":"lighter";
  ctx.globalAlpha=(strong?0.42:0.28)*pulse*alMul;
  ctx.lineWidth=Math.max(2.2,fh*(strong?0.052:0.038));
  ctx.strokeStyle=sch==="S"?"#3b0c5e":col;
  ctx.beginPath();ctx.ellipse(cx,base-2,rx,ry,0,0,6.2832);ctx.stroke();

  ctx.globalAlpha=(strong?0.82:0.58)*pulse*alMul;
  ctx.lineWidth=Math.max(1.2,fh*(strong?0.022:0.016));
  ctx.strokeStyle=sch==="F"?(strong?"#ffe27a":"#ff9b3d"):sch==="G"?"#e0f7ff":sch==="R"?"#ede6ff":col;
  if(sch==="T"){
    const w=(now*0.85)%1;
    ctx.globalAlpha=(1-w)*(strong?0.68:0.42)*alMul;
    ctx.beginPath();ctx.ellipse(cx,base-2,rx*(0.75+w*0.52),ry*(0.75+w*0.52),0,0,6.2832);ctx.stroke();
    ctx.globalAlpha=(strong?0.76:0.52)*alMul;
    ctx.setLineDash([fh*0.09,fh*0.06]);
    ctx.beginPath();ctx.ellipse(cx,base-2,rx,ry,0,0,6.2832);ctx.stroke();
  }else{
    const dash=sch==="W"?[fh*0.24,fh*0.12]:sch==="L"?[fh*0.06,fh*0.06]:[fh*0.14,fh*0.08];
    const spd=sch==="W"?1.05:sch==="R"?0.9:sch==="G"?0.22:0.48;
    ctx.setLineDash(dash);
    ctx.lineDashOffset=-now*fh*spd;
    ctx.beginPath();ctx.ellipse(cx,base-2,rx,ry,0,0,6.2832);ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.restore();
}

function stepUnitAura(u,c,ur,fh,now,fxRec){
  const schools=auraSchoolsOf(c,fxRec.front),rk=auraTierKey(ur,c),cfg=AURA_CFG[rk];
  const st=ensureUnitAura(u,rk,schools);
  if(_auraFrameT!==now){_auraFrameT=now;_auraFrameCount=0}
  const dt=st.lastT>0?Math.min(0.05,Math.max(0,now-st.lastT)):0.016;
  st.lastT=now;
  const qm=auraQualityMul();
  const budgetLeft=Math.max(0,Math.round(AURA_MAX_TOTAL*qm)-_auraFrameCount);
  const canSpawn=budgetLeft>0&&schools.length>0;

  const maxP=Math.max(1,Math.round(cfg.maxP*qm));
  if(canSpawn){
    st.pAcc+=cfg.rate*qm*dt;
    while(st.pAcc>=1){
      st.pAcc-=1;
      if(st.parts.length<maxP){
        const sch=auraPickSch(schools);
        const ang=Math.random()*6.2832,spread=fh*(rk==="L"?0.42:0.34);
        const fall=sch==="G",wind=sch==="W",dir=Math.random()<0.5?1:-1;
        const isArt=Math.random()<(rk==="C"?0.45:rk==="R"?0.55:0.62);
        st.parts.push({
          sch,isArt,fx:dir<0,
          x:wind?-dir*fh*0.4:Math.cos(ang)*spread*(0.3+Math.random()*0.7),
          y:fall?-fh*(0.76+Math.random()*0.34):-fh*(0.06+Math.random()*0.52),
          vx:wind?dir*fh*(0.6+Math.random()*0.35):(Math.random()-0.5)*fh*0.16,
          vy:fall?fh*(0.24+Math.random()*0.2):-fh*((sch==="T"?0.22:sch==="W"?0.14:0.42)+Math.random()*0.3),
          sway:fh*(sch==="N"||sch==="G"?0.1:0.045),
          freq:(sch==="R"?8:3.2)+Math.random()*3.0,
          ph:Math.random()*6.2832,
          rot:(sch==="N"||sch==="T"||sch==="L")?(Math.random()-0.5)*1.4:(Math.random()-0.5)*0.32,
          vrot:(sch==="N"||sch==="T"||sch==="L")?(Math.random()-0.5)*2.1:(Math.random()-0.5)*0.4,
          sz:isArt?fh*(0.15+Math.random()*0.08):Math.max(1.2,fh*(0.016+Math.random()*0.015)),
          age:0,life:(sch==="R"?0.44:0.82)+Math.random()*0.5,
          back:Math.random()<0.58
        });
      }
    }
  }
  for(let i=st.parts.length-1;i>=0;i--){
    const p=st.parts[i];p.age+=dt;
    if(p.age>=p.life){st.parts.splice(i,1);continue}
    p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.vrot*dt;
  }

  if(cfg.gMax>0&&schools.length>0){
    const maxG=Math.max(1,Math.round(cfg.gMax*qm));
    if(canSpawn){
      st.gAcc+=cfg.gRate*qm*dt;
      while(st.gAcc>=1){
        st.gAcc-=1;
        if(st.gFx.length<maxG){
          const sch=auraPickSch(schools);
          const ang=Math.random()*6.2832;
          const rx=fh*(rk==="L"?0.37:0.31),ry=fh*(rk==="L"?0.115:0.09);
          st.gFx.push({
            sch,x:Math.cos(ang)*rx,y:Math.sin(ang)*ry-fh*0.05,
            vy:-fh*(sch==="T"?0.08:0.15),
            sz:fh*(rk==="R"?0.19:rk==="E"?0.23:0.26)*(0.85+Math.random()*0.3),
            age:0,life:0.5+Math.random()*0.3,
            back:Math.sin(ang)<0,tilt:(Math.random()-0.5)*0.3,fx:Math.cos(ang)<0
          });
        }
      }
    }
    for(let i=st.gFx.length-1;i>=0;i--){
      const g=st.gFx[i];g.age+=dt;
      if(g.age>=g.life){st.gFx.splice(i,1);continue}
      g.y+=g.vy*dt;
    }
  }

  if(st.orbs.length>0&&schools.length>0){
    for(let i=0;i<st.orbs.length;i++){
      const o=st.orbs[i],sch=auraPickSch(schools,o.si);
      const spm=(sch==="W"||sch==="R")?1.45:(sch==="G"||sch==="T")?0.72:1;
      o.ang+=o.spd*spm*dt;
      o.hp=(o.hp+o.rise*dt)%1;
    }
  }
  if(cfg.burst&&canSpawn){
    st.evT-=dt;
    if(st.evT<=0){
      const sch=auraPickSch(schools);
      st.evT=(sch==="R"?0.65:1.45)+Math.random()*0.8;
      if(sch==="R"){
        const pts=[],side=Math.random()<0.5?-1:1;
        for(let k=0;k<=4;k++){
          const t=k/4;
          pts.push({x:side*fh*(0.32-t*0.62)+(Math.random()-0.5)*fh*0.14,y:-fh*(0.1+t*0.8)});
        }
        st.bolts.push({kind:1,pts,age:0,life:0.22});
      }else{
        const n=Math.max(2,Math.round(7*qm));
        for(let k=0;k<n;k++){
          const a=Math.random()*6.2832,spd=fh*(0.45+Math.random()*0.5);
          st.bolts.push({
            kind:0,sch,x:(Math.random()-0.5)*fh*0.14,y:-fh*(0.32+Math.random()*0.32),
            vx:Math.cos(a)*spd,vy:Math.sin(a)*spd-fh*0.18,
            r:Math.max(1.2,fh*0.017),age:0,life:0.38+Math.random()*0.24
          });
        }
      }
    }
  }
  for(let i=st.bolts.length-1;i>=0;i--){
    const b=st.bolts[i];b.age+=dt;
    if(b.age>=b.life){st.bolts.splice(i,1);continue}
    if(!b.kind){b.x+=b.vx*dt;b.y+=b.vy*dt;b.vx*=0.93;b.vy*=0.93}
  }

  _auraFrameCount+=st.parts.length+st.gFx.length+(st.orbs.length?Math.max(2,Math.round(st.orbs.length*qm)):0)+st.bolts.length;
  return {st,schools,cfg,qm};
}

function drawAuraLayer(st,schools,qm,cx,base,fh,now,back,alMul){
  if(!schools.length)return;
  for(let i=0;i<st.parts.length;i++){
    const p=st.parts[i];
    if(p.back!==back)continue;
    const t=p.age/p.life,a=(t<0.18?t/0.18:1-(t-0.18)/0.82)*alMul;
    const px=cx+p.x+Math.sin(p.age*p.freq+p.ph)*p.sway,py=base+p.y;
    if(p.isArt)drawAuraArtSprite(p.sch,px,py,p.sz*(0.72+0.36*Math.sin(t*3.1416)),a*0.95,p.rot,p.fx,qm,now);
    else drawAuraSpark(p.sch,px,py,p.sz*(1-t*0.4),a*0.9);
  }
  for(let i=0;i<st.gFx.length;i++){
    const g=st.gFx[i];
    if(g.back!==back)continue;
    const t=g.age/g.life,a=(t<0.2?t/0.2:1-(t-0.2)/0.8)*alMul;
    drawAuraArtSprite(g.sch,cx+g.x,base+g.y,g.sz*(0.72+0.4*Math.sin(t*3.1416)),a*0.92,g.tilt,g.fx,qm,now);
  }
  if(st.orbs.length>0){
    const nO=Math.max(2,Math.round(st.orbs.length*qm));
    for(let i=0;i<nO;i++){
      const o=st.orbs[i],depth=Math.sin(o.ang);
      if((back&&depth>=0)||(!back&&depth<0))continue;
      const sch=auraPickSch(schools,o.si);
      const hN=sch==="T"?(0.35+0.15*Math.sin(now*2+o.seed)):o.hp;
      const rad=fh*(0.42-(sch==="T"?0:hN*0.12));
      const ox=Math.cos(o.ang)*rad,oy=-fh*(0.14+hN*0.76)+depth*fh*0.055;
      const fade=sch==="T"?0.94:Math.sin(hN*3.1416);
      const dSc=0.78+0.34*((depth+1)*0.5);
      const sz=fh*0.26*o.szm*dSc*(0.72+0.34*fade);
      const tilt=(sch==="N"||sch==="T"||sch==="pena")?Math.sin(now*3+o.seed)*0.45:-Math.sin(o.ang)*0.22;
      drawAuraArtSprite(sch,cx+ox,base+oy,sz,fade*0.95*alMul,tilt,sch==="W"?Math.cos(o.ang)<0:false,qm,now);
    }
  }
}

function drawUnitAuraBack(u,c,ur,x,base,cw,fh,now,ghost){
  if(!c||!CLEAN_ART[c.id]||u.minion||u.down)return;
  try{
    const fxRec=HERO_FX[c.id]||{bg:"",gnd:"",front:"escola"};
    const{st,schools,cfg,qm}=stepUnitAura(u,c,ur,fh,now,fxRec);
    const alMul=ghost?0.75:1,seed=(u.col||0)*1.7+(u.r||0)*0.9;
    if(cfg.ring>0&&schools.length>0){
      drawAuraGroundRing(schools[0],x,base,cw,fh,cfg.ring>=2,now,alMul);
      if(schools.length>1)drawAuraGroundRing(schools[1],x,base,cw*0.92,fh*0.92,false,now+1.1,alMul);
    }
    if(cfg.halo>0&&schools.length>0){
      const c1=auraColOf(schools[0]),c2=schools.length>1?auraColOf(schools[1]):c1;
      const pulse=0.84+0.18*Math.sin(now*4+u.col);
      ctx.save();
      ctx.globalCompositeOperation=schools[0]==="S"?"source-over":"lighter";
      ctx.globalAlpha=cfg.halo*pulse*alMul*(qm<=0.3?0.6:1);
      const rad=fh*(cfg.ring>=2?0.7:0.54),gy=base-fh*0.46;
      const gr=ctx.createRadialGradient(x,gy,fh*0.04,x,gy,rad);
      gr.addColorStop(0,c1);gr.addColorStop(0.55,c2+"55");gr.addColorStop(1,c1+"00");
      ctx.fillStyle=gr;ctx.beginPath();ctx.arc(x,gy,rad,0,6.2832);ctx.fill();
      ctx.restore();
    }
    // Camada 1 (Fundo) e parte traseira da Camada 2 (Chão)
    if(fxRec.bg&&cfg.bgMul>0)drawAuraBgLayer(fxRec.bg,x,base,fh,now,cfg.bgMul,alMul,seed);
    if(fxRec.gnd&&cfg.gndMul>0)drawAuraGndLayer(fxRec.gnd,x,base,cw,fh,now,cfg.gndMul,alMul,seed,false);
    // Camada 3 (parte traseira das partículas)
    drawAuraLayer(st,schools,qm,x,base,fh,now,true,alMul);
  }catch(e){if(typeof warnOnce==="function")warnOnce("aura_b","[forja] erro aura back: "+e.message)}
}

function drawUnitAuraFront(u,c,ur,x,base,cw,fh,now,ghost){
  if(!c||!CLEAN_ART[c.id]||u.minion||u.down||!u._aura)return;
  try{
    const fxRec=HERO_FX[c.id]||{bg:"",gnd:"",front:"escola"};
    const st=u._aura,schools=auraSchoolsOf(c,fxRec.front),qm=auraQualityMul(),alMul=ghost?0.75:1;
    const cfg=AURA_CFG[st.rk]||AURA_CFG.C,seed=(u.col||0)*1.7+(u.r||0)*0.9;
    // Parte frontal da Camada 2 (ex: mão esquelética na frente dos pés)
    if(fxRec.gnd&&cfg.gndMul>0)drawAuraGndLayer(fxRec.gnd,x,base,cw,fh,now,cfg.gndMul,alMul,seed,true);
    // Parte frontal da Camada 3 (partículas + órbitas + arcos)
    drawAuraLayer(st,schools,qm,x,base,fh,now,false,alMul);
    for(let i=0;i<st.bolts.length;i++){
      const b=st.bolts[i],t=b.age/b.life;
      if(b.kind){
        ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=(1-t)*alMul;
        ctx.strokeStyle="#ffffff";ctx.lineWidth=Math.max(1.4,fh*0.02);
        ctx.beginPath();
        for(let k=0;k<b.pts.length;k++){const pt=b.pts[k];if(k===0)ctx.moveTo(x+pt.x,base+pt.y);else ctx.lineTo(x+pt.x,base+pt.y)}
        ctx.stroke();ctx.restore();
      }else{
        drawAuraSpark(b.sch,x+b.x,base+b.y,b.r*(1-t*0.45),(1-t)*0.92*alMul);
      }
    }
  }catch(e){if(typeof warnOnce==="function")warnOnce("aura_f","[forja] erro aura front: "+e.message)}
}
