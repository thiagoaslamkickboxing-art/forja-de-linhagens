/* ================= efeitos em sprite (FXART) ================= */
// Mapa editável de sprites de efeitos (img/fx/*.png). add:1 = fundo preto desenhado com "lighter" (aditivo).
// Se algum sprite não carregar, o jogo usa automaticamente o efeito procedural de fallback.
const FXART={
  // projéteis por escola (fx_projeteis 3×2 — 96 px)
  proj_F:{src:"img/fx/fx_proj_fogo.png",add:1,dir:Math.PI},
  proj_G:{src:"img/fx/fx_proj_gelo.png",add:1,dir:Math.PI},
  proj_L:{src:"img/fx/fx_proj_luz.png",add:1,dir:0,sz:0.74},
  proj_N:{src:"img/fx/fx_proj_natureza.png",add:1,dir:Math.PI},
  proj_R:{src:"img/fx/fx_proj_raio.png",add:1,dir:Math.PI},
  proj_S:{src:"img/fx/fx_proj_sombra.png",add:1,dir:Math.PI},
  // projéteis físicos (fx_fisicos 2×2 — PNG transparente)
  flecha:{src:"img/fx/fx_flecha.png",dir:0,sz:0.95},
  adaga:{src:"img/fx/fx_adaga.png",dir:0,sz:0.72},
  lanca:{src:"img/fx/fx_lanca.png",dir:0,sz:1.05},
  pedra:{src:"img/fx/fx_pedra.png",dir:0,sz:0.82},
  // impactos por escola (fx_impactos 3×2 — 160 px)
  imp_F:{src:"img/fx/fx_imp_fogo.png",add:1},
  imp_G:{src:"img/fx/fx_imp_gelo.png",add:1},
  imp_L:{src:"img/fx/fx_imp_luz.png",add:1},
  imp_N:{src:"img/fx/fx_imp_natureza.png",add:1},
  imp_R:{src:"img/fx/fx_imp_raio.png",add:1},
  imp_S:{src:"img/fx/fx_imp_sombra.png",add:1},
  // status sobre o inimigo (fx_status 3×3 — 48 px)
  st_burn:{src:"img/fx/fx_st_burn.png",add:1},
  st_frost:{src:"img/fx/fx_st_frost.png",add:1},
  st_slow:{src:"img/fx/fx_st_slow.png",add:1},
  st_stun:{src:"img/fx/fx_st_stun.png",add:1},
  st_poison:{src:"img/fx/fx_st_poison.png",add:1},
  st_weaken:{src:"img/fx/fx_st_weaken.png",add:1},
  st_mark:{src:"img/fx/fx_st_mark.png",add:1},
  st_lumen:{src:"img/fx/fx_st_lumen.png",add:1},
  st_umbra:{src:"img/fx/fx_st_umbra.png",add:1},
  st_lift:{src:"img/fx/fx_st_lift.png",add:1},
  st_fract:{src:"img/fx/fx_st_fract.png",add:1},
  st_chill:{src:"img/fx/fx_st_chill.png",add:1},
  st_doom:{src:"img/fx/fx_st_doom.png",add:1},
  st_noheal:{src:"img/fx/fx_st_noheal.png",add:1},
  st_immune:{src:"img/fx/fx_st_immune.png",add:1},
  // marcas de escola (48 px; L e S reaproveitam st_lumen e st_umbra)
  mk_F:{src:"img/fx/fx_mk_fogo.png",add:1},
  mk_G:{src:"img/fx/fx_mk_gelo.png",add:1},
  mk_N:{src:"img/fx/fx_mk_natureza.png",add:1},
  mk_R:{src:"img/fx/fx_mk_raio.png",add:1},
  mk_T:{src:"img/fx/fx_mk_terra.png",add:1},
  mk_W:{src:"img/fx/fx_mk_ar.png",add:1},
  // reações elementais (fx_reacoes 3×2 — 220 px)
  re_vapor:{src:"img/fx/fx_re_vapor.png",add:1},
  re_praga:{src:"img/fx/fx_re_praga.png",add:1},
  re_estilhacar:{src:"img/fx/fx_re_estilhacar.png",add:1},
  re_eclipse:{src:"img/fx/fx_re_eclipse.png",add:1},
  re_prisao:{src:"img/fx/fx_re_prisao.png",add:1},
  re_critico:{src:"img/fx/fx_re_critico.png",add:1},
  // reações da Fase B (Ar/Terra)
  re_tornado:{src:"img/fx/fx_re_tornado.png",add:1},
  re_nevasca:{src:"img/fx/fx_re_nevasca.png",add:1},
  re_areia:{src:"img/fx/fx_re_areia.png",add:1},
  // 19 reações por marca de escola (220 px, aditivas)
  re_chama_sagrada:{src:"img/fx/fx_re_chama_sagrada.png",add:1},
  re_sobrecarga:{src:"img/fx/fx_re_sobrecarga.png",add:1},
  re_pira:{src:"img/fx/fx_re_pira.png",add:1},
  re_prisma:{src:"img/fx/fx_re_prisma.png",add:1},
  re_cacada:{src:"img/fx/fx_re_cacada.png",add:1},
  re_lamento:{src:"img/fx/fx_re_lamento.png",add:1},
  re_bencao:{src:"img/fx/fx_re_bencao.png",add:1},
  re_juizo:{src:"img/fx/fx_re_juizo.png",add:1},
  re_bastiao:{src:"img/fx/fx_re_bastiao.png",add:1},
  re_asas:{src:"img/fx/fx_re_asas.png",add:1},
  re_raio_vivo:{src:"img/fx/fx_re_raio_vivo.png",add:1},
  re_podridao:{src:"img/fx/fx_re_podridao.png",add:1},
  re_espinheiro:{src:"img/fx/fx_re_espinheiro.png",add:1},
  re_esporos:{src:"img/fx/fx_re_esporos.png",add:1},
  re_execucao:{src:"img/fx/fx_re_execucao.png",add:1},
  re_abalo:{src:"img/fx/fx_re_abalo.png",add:1},
  re_relampago_seco:{src:"img/fx/fx_re_relampago_seco.png",add:1},
  re_ossario:{src:"img/fx/fx_re_ossario.png",add:1},
  re_saque:{src:"img/fx/fx_re_saque.png",add:1},
  // 8 Ressonâncias (220 px, aditivas) e selo do HUD
  res_incendio:{src:"img/fx/fx_res_incendio.png",add:1},
  res_inverno:{src:"img/fx/fx_res_inverno.png",add:1},
  res_aurora:{src:"img/fx/fx_res_aurora.png",add:1},
  res_floresta:{src:"img/fx/fx_res_floresta.png",add:1},
  res_supercarga:{src:"img/fx/fx_res_supercarga.png",add:1},
  res_noite:{src:"img/fx/fx_res_noite.png",add:1},
  res_montanha:{src:"img/fx/fx_res_montanha.png",add:1},
  res_vendaval:{src:"img/fx/fx_res_vendaval.png",add:1},
  ico_ressonancia:{src:"img/fx/ico_ressonancia.png"},
  // chão aditivo (Incêndio e Espinheiro)
  chao_incendio:{src:"img/fx/fx_chao_incendio.png",add:1},
  chao_espinho:{src:"img/fx/fx_chao_espinho.png",add:1},
  // armadilhas no chão (fx_armadilhas 3×2 — 120 px, PNG transparente)
  arm_espinhos:{src:"img/fx/fx_arm_espinhos.png"},
  arm_mina_gelo:{src:"img/fx/fx_arm_mina_gelo.png"},
  arm_poca:{src:"img/fx/fx_arm_poca.png"},
  arm_runa:{src:"img/fx/fx_arm_runa.png"},
  arm_selo:{src:"img/fx/fx_arm_selo.png"},
  arm_lava:{src:"img/fx/fx_arm_lava.png"},
  arm_praga:{src:"img/fx/fx_arm_praga.png"},
  arm_mina_vento:{src:"img/fx/fx_arm_mina_vento.png"},
  arm_areia_movedica:{src:"img/fx/fx_arm_areia_movedica.png"},
  // Fase B: objetos no chão (PNG transparente)
  barreira:{src:"img/fx/fx_barreira.png"},
  barreira_ossos:{src:"img/fx/fx_barreira_ossos.png"}, // Senhor da Cripta / Ossário (recorte do fx_re_ossario)
  poca_lava:{src:"img/fx/fx_poca_lava.png"},
  // divino e meteoro (fx_divino 3×3)
  alma_L:{src:"img/fx/fx_alma_sol.png",add:1},
  alma_F:{src:"img/fx/fx_alma_chama.png",add:1},
  alma_G:{src:"img/fx/fx_alma_gelo.png",add:1},
  alma_N:{src:"img/fx/fx_alma_natureza.png",add:1},
  alma_R:{src:"img/fx/fx_alma_tempestade.png",add:1},
  alma_S:{src:"img/fx/fx_alma_abismo.png",add:1},
  pilar:{src:"img/fx/fx_pilar_divino.png",add:1},
  onda:{src:"img/fx/fx_onda_divina.png",add:1},
  meteoro:{src:"img/fx/fx_meteoro.png",add:1},
  // auras de escola sobre heróis de arte limpa (96 px, PNG transparente)
  aura_F:{src:"img/fx/fx_aura_fogo.png"},
  aura_G:{src:"img/fx/fx_aura_gelo.png"},
  aura_L:{src:"img/fx/fx_aura_luz.png"},
  aura_N:{src:"img/fx/fx_aura_natureza.png"},
  aura_R:{src:"img/fx/fx_aura_raio.png"},
  aura_S:{src:"img/fx/fx_aura_sombra.png"},
  aura_T:{src:"img/fx/fx_aura_terra.png"},
  aura_W:{src:"img/fx/fx_aura_ar.png"},
  // camadas de fundo e chão por herói (160 px, PNG transparente)
  bg_chama:{src:"img/fx/fx_bg_chama.png"},
  bg_chama_anim:{src:"img/fx/fx_bg_chama_anim.png"},
  bg_vapor:{src:"img/fx/fx_bg_vapor.png"},
  bg_halo:{src:"img/fx/fx_bg_halo.png"},
  bg_abismo:{src:"img/fx/fx_bg_abismo.png"},
  gnd_mao:{src:"img/fx/fx_gnd_mao.png"},
  gnd_raizes:{src:"img/fx/fx_gnd_raizes.png"},
  gnd_gelo:{src:"img/fx/fx_gnd_gelo.png"},
  gnd_magma:{src:"img/fx/fx_gnd_magma.png"},
  // Lote 2: fundo, chão e partículas especiais (PNG transparente)
  bg_tempestade:{src:"img/fx/fx_bg_tempestade.png"},
  bg_eclipse:{src:"img/fx/fx_bg_eclipse.png"},
  bg_asas:{src:"img/fx/fx_bg_asas.png"},
  gnd_veneno:{src:"img/fx/fx_gnd_veneno.png"},
  gnd_areia:{src:"img/fx/fx_gnd_areia.png"},
  aura_mariposa:{src:"img/fx/fx_front_mariposa.png"},
  aura_runa:{src:"img/fx/fx_front_runa.png"},
  aura_pena:{src:"img/fx/fx_front_pena.png"},
  // Lote 3: selos de chão aditivos, asas sombrias, pena de corvo e sangue
  bg_asas_sombrias:{src:"img/fx/fx_bg_asas_sombrias.png"},
  gnd_selo_sagrado:{src:"img/fx/fx_gnd_selo_sagrado.png",add:1},
  gnd_circulo_necro:{src:"img/fx/fx_gnd_circulo_necro.png",add:1},
  gnd_selo_trovao:{src:"img/fx/fx_gnd_selo_trovao.png",add:1},
  aura_pena_corvo:{src:"img/fx/fx_front_pena_corvo.png"},
  aura_sangue:{src:"img/fx/fx_front_sangue.png",add:1}
};
const FXIMG={};
for(const k in FXART){const im=new Image();im.onload=()=>{FXIMG[k]=im};im.onerror=()=>{if(typeof warnOnce==="function")warnOnce("fx_"+k,"[forja] sprite FX ausente (fallback procedural): "+FXART[k].src)};im.src=FXART[k].src}
// Pool fixo de efeitos (zero alocação por frame, máx. ~120 simultâneos)
const FX_MAX=120,FXP=[];
for(let i=0;i<FX_MAX;i++)FXP.push({on:false,key:"",im:null,add:false,x:0,y:0,t:0,max:0.25,delay:0,s0:1,s1:1,rot:0,vr:0,size:1,kind:"pop",ex:0,ey:0,trail:false,sw:0,ph:0,onEnd:null});
let fxN=0;
function fxClear(){for(let i=0;i<FX_MAX;i++){FXP[i].on=false;FXP[i].onEnd=null}fxN=0}
function fxSpawn(key,x,y,o){
  const im=FXIMG[key];if(!im||!G)return null;
  if(fxN>=Math.min(FX_MAX,FXQ.max))return null;
  o=o||{};
  for(let i=0;i<FX_MAX;i++){
    const f=FXP[i];if(f.on)continue;
    f.on=true;f.key=key;f.im=im;f.add=!!FXART[key].add;f.x=x;f.y=y;f.t=0;f.max=o.t||0.25;f.delay=o.delay||0;
    f.s0=o.s0!=null?o.s0:1;f.s1=o.s1!=null?o.s1:1;f.rot=o.rot||0;f.vr=o.vr||0;f.size=o.size||1;
    f.kind=o.kind||"pop";f.ex=o.ex!=null?o.ex:x;f.ey=o.ey!=null?o.ey:y;f.trail=!!o.trail;f.sw=o.sw||0;f.ph=o.ph||0;f.onEnd=o.onEnd||null;
    fxN++;return f;
  }
  return null;
}
function fxStep(dt){
  if(!fxN)return;
  for(let i=0;i<FX_MAX;i++){
    const f=FXP[i];if(!f.on)continue;
    f.t+=dt;
    if(f.t>=f.delay+f.max){f.on=false;fxN--;const cb=f.onEnd;f.onEnd=null;if(cb){try{cb()}catch(err){warnOnce("fxEnd:"+(err&&err.message),"Erro em efeito: "+err)}}}
  }
}
const _fxPt=[0,0];
function fxPos(f,p){
  if(f.kind==="fly"){_fxPt[0]=f.x+(f.ex-f.x)*p;_fxPt[1]=f.y+(f.ey-f.y)*p;return _fxPt}
  if(f.kind==="meteor"){const e=p*p;_fxPt[0]=f.x+(f.ex-f.x)*e;_fxPt[1]=f.y+(f.ey-f.y)*e;return _fxPt}
  if(f.kind==="soul"){const e=1-Math.pow(1-p,2),sw=Math.sin(p*Math.PI)*f.sw;_fxPt[0]=f.x+(f.ex-f.x)*e+Math.cos(p*6.5+f.ph)*sw*0.5;_fxPt[1]=f.y+(f.ey-f.y)*e-sw*0.7;return _fxPt}
  _fxPt[0]=f.x;_fxPt[1]=f.y;return _fxPt;
}
function fxDraw(){
  if(!fxN)return;
  const ntr=FXQ.trail;
  for(let i=0;i<FX_MAX;i++){
    const f=FXP[i];if(!f.on||f.t<f.delay)continue;
    const p=Math.min(1,(f.t-f.delay)/f.max),im=f.im,A=FXART[f.key];
    let al=1,scl=1,rot=f.rot+f.vr*(f.t-f.delay);
    if(f.kind==="pop"){const e=1-Math.pow(1-Math.min(1,p/0.55),3);scl=f.s0+(f.s1-f.s0)*e;al=p<0.35?1:1-(p-0.35)/0.65}
    else if(f.kind==="soul"){scl=1-0.35*p;al=p>0.85?(1-p)/0.15:Math.min(1,p*6)}
    else if(f.kind==="pillar"){al=Math.sin(p*Math.PI);scl=0.65+0.35*Math.min(1,p*3)}
    else if(f.kind==="wave"){scl=f.s0+(f.s1-f.s0)*(1-Math.pow(1-p,2));al=1-p}
    if(al<=0.01)continue;
    const pt=fxPos(f,p),X=SX(pt[0],pt[1]),Y=SY(pt[1]),s=sc(pt[1]),L=f.size*fh*s*scl*(A.sz||1),k=L/Math.max(im.width,im.height),w=im.width*k,h=im.height*k;
    if(f.kind==="pillar"){ctx.save();if(f.add)ctx.globalCompositeOperation="lighter";ctx.globalAlpha=al;ctx.drawImage(im,X-w*scl/2,Y-h,w*scl,h);ctx.restore();continue}
    if(f.kind==="wave"){ctx.save();if(f.add)ctx.globalCompositeOperation="lighter";ctx.globalAlpha=al;ctx.translate(X,Y);ctx.scale(1,0.62);ctx.drawImage(im,-w/2,-h/2,w,h);ctx.restore();continue}
    if(f.kind==="fly"){rot=Math.atan2(SY(f.ey)-SY(f.y),SX(f.ex,f.ey)-SX(f.x,f.y))-(A.dir||0)}
    if(f.trail&&ntr>0&&(f.kind==="fly"||f.kind==="meteor"||f.kind==="soul")){
      for(let j=ntr;j>=1;j--){
        const q=p-0.07*j;if(q<0)continue;
        const tp=fxPos(f,q),TX=SX(tp[0],tp[1]),TY=SY(tp[1]),ts=Math.pow(0.82,j);
        ctx.save();if(f.add)ctx.globalCompositeOperation="lighter";ctx.globalAlpha=al*0.32/j;
        ctx.translate(TX,TY);if(rot)ctx.rotate(rot);ctx.drawImage(im,-w*ts/2,-h*ts/2,w*ts,h*ts);ctx.restore();
      }
    }
    ctx.save();if(f.add)ctx.globalCompositeOperation="lighter";ctx.globalAlpha=al;
    ctx.translate(X,Y);if(rot)ctx.rotate(rot);ctx.drawImage(im,-w/2,-h/2,w,h);ctx.restore();
  }
}
function shotFxKey(s){
  if(s.fxk!==undefined)return s.fxk;
  let k=null;const u=s.u;
  if(u&&u.minion)k=u.mKind==="torreta"?"proj_R":null;
  else if(u&&C[u.cls]){const a=C[u.cls].look.a;k=s.form==="arrow"?"flecha":a==="adaga"?"adaga":a==="lanca"?"lanca":a==="martelo"?"pedra":("proj_"+(s.sch||C[u.cls].s))}
  s.fxk=(k&&FXIMG[k])?k:null;return s.fxk;
}
function drawShotSprite(s){
  const k=shotFxKey(s);if(!k)return false;
  const im=FXIMG[k],A=FXART[k],x=SX(s.x,s.y),y=SY(s.y),tx=SX(s.t.x,s.t.y),ty=SY(s.t.y),ang=Math.atan2(ty-y,tx-x);
  const L=fh*(0.62+(s.big-1)*0.08)*sc(s.y)*(A.sz||1),kk=L/Math.max(im.width,im.height),w=im.width*kk,h=im.height*kk;
  const ntr=FXQ.trail,ca=Math.cos(ang),sa=Math.sin(ang);
  for(let j=ntr;j>=1;j--){
    const off=j*L*0.24,ts=Math.pow(0.8,j);
    ctx.save();if(A.add)ctx.globalCompositeOperation="lighter";ctx.globalAlpha=0.3/j;
    ctx.translate(x-ca*off,y-sa*off);ctx.rotate(ang-(A.dir||0));ctx.drawImage(im,-w*ts/2,-h*ts/2,w*ts,h*ts);ctx.restore();
  }
  ctx.save();if(A.add)ctx.globalCompositeOperation="lighter";
  ctx.translate(x,y);ctx.rotate(ang-(A.dir||0));ctx.drawImage(im,-w/2,-h/2,w,h);ctx.restore();
  return true;
}
function fxImpact(sch,x,y,big){fxSpawn("imp_"+sch,x,y,{t:0.25,s0:0.6,s1:1.1,size:0.78*(big||1),rot:Math.random()*0.6-0.3})}
function fxReact(key,e){
  if(!fxSpawn("re_"+key,e.x,e.y-0.2,{t:0.5,s0:0.4,s1:1.2,size:1.55,rot:(Math.random()-.5)*0.35,vr:(Math.random()<0.5?-1:1)*0.7}))return;
  G.shake=Math.max(G.shake,0.12);
}
function fxMelee(u,tg){
  if(!u||u.minion||!tg||!C[u.cls])return;
  const a=C[u.cls].look.a,k=a==="adaga"?"adaga":a==="lanca"?"lanca":a==="martelo"?"pedra":null;
  if(k&&FXIMG[k])fxSpawn(k,u.x,u.y-0.3,{kind:"fly",ex:tg.x,ey:tg.y,t:0.12,size:0.62,trail:true});
}
function trapFxKey(tr){if(tr.kind==="mina_vento"||tr.kind==="areia_movedica")return"arm_"+tr.kind;return tr.kind==="selo"?"arm_selo":tr.kind==="mina_gelo"?"arm_mina_gelo":tr.kind==="runa"?"arm_runa":tr.kind==="poca"?(tr.sch==="S"?"arm_praga":"arm_poca"):(tr.cls==="vulcano"?"arm_lava":"arm_espinhos")}
function drawTrapSprite(tr,im,x,y,s,now){
  const L=cw*0.8*s*(1+tr.pop*0.25),k=L/Math.max(im.width,im.height),w=im.width*k,h=im.height*k;
  ctx.drawImage(im,x-w/2,y-h/2,w,h);
  const pl=0.16+0.14*Math.sin(now*4+tr.col*1.3+tr.y);
  ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=pl;ctx.drawImage(im,x-w/2,y-h/2,w,h);ctx.restore();
}
const SOUL_KEY={L:"alma_L",F:"alma_F",G:"alma_G",N:"alma_N",R:"alma_R",S:"alma_S"};
function fxDivineFusion(sA,ax,ay,sB,bx,by){
  const ka=SOUL_KEY[sA],kb=SOUL_KEY[sB];
  const s1=fxSpawn(ka,ax,ay-0.2,{kind:"soul",ex:bx,ey:by-0.25,t:0.7,size:0.95,sw:0.9,ph:0,trail:true});
  const s2=fxSpawn(kb,bx+(bx>=2?-1.1:1.1),by+0.35,{kind:"soul",ex:bx,ey:by-0.25,t:0.7,size:0.95,sw:0.9,ph:Math.PI,trail:true});
  fxSpawn("pilar",bx,by+0.35,{kind:"pillar",t:1.1,delay:0.6,size:4.6});
  fxSpawn("onda",bx,by+0.3,{kind:"wave",t:0.8,delay:0.62,s0:0.3,s1:2.6,size:1.8});
  return !!(s1||s2);
}
