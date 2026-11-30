// Estilo editável do indicador de alcance (cores e opacidades)
const RANGE_STYLE={
  fillAlpha:0.16,        // preenchimento da faixa principal (cor da escola)
  adjFillAlpha:0.11,     // preenchimento das colunas adjacentes
  strokeAlpha:0.74,      // contorno tracejado da faixa de alcance
  dash:[7,5],            // padrão do tracejado [traço, espaço]
  dashSpeed:24,          // velocidade da animação do tracejado (px/s; desligada em Efeitos = Baixo)
  lineWidth:1.8,         // espessura do contorno tracejado
  enemyFillAlpha:0.14,   // halo leve nos inimigos dentro do alcance
  enemyStrokeAlpha:0.85, // contorno leve nos inimigos dentro do alcance
  auraColor:"#63e68a",   // SUP: cor verde das casas atingidas pela AURA
  auraFillAlpha:0.22,
  auraStrokeAlpha:0.85,
  trapColor:"#ffb84d",   // ARM: cor das casas onde pode plantar armadilhas
  trapFillAlpha:0.20,
  trapStrokeAlpha:0.86,
  summonColor:"#6ee7ff", // INV: cor da casa onde o lacaio pode surgir
  summonFillAlpha:0.22,
  summonStrokeAlpha:0.88
};
function auraCells(unit,col,row){
  if(unit.minion)return[];
  const c=C[unit.cls],ab=ABIL[unit.cls],out=[];
  if(ab&&(ab.globalDmg||ab.globalSpd||ab.globalDr||ab.globalHeal)){
    for(let r=0;r<FROWS;r++)for(let l=0;l<LANES;l++)if(!(G.blocked&&G.blocked.has(l)))out.push([l,r]);
    return out;
  }
  if(ab&&(ab.auraSpd||ab.auraDmg||ab.auraDr||ab.auraSlow||ab.auraHeal)){
    for(const[dc,dr]of[[-1,0],[1,0],[0,-1],[0,1]]){
      const nc=col+dc,nr=row+dr;
      if(nc>=0&&nc<LANES&&nr>=0&&nr<FROWS&&!(G.blocked&&G.blocked.has(nc)))out.push([nc,nr]);
    }
    return out;
  }
  if(c&&(c.role==="SUPP"||(c.fxm&&c.fxm.buff))){
    for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){
      if(!dc&&!dr)continue;
      const nc=col+dc,nr=row+dr;
      if(nc>=0&&nc<LANES&&nr>=0&&nr<FROWS&&!(G.blocked&&G.blocked.has(nc)))out.push([nc,nr]);
    }
  }
  return out;
}
function trapSpots(unit,col){
  if(unit.minion)return[];
  const ab=ABIL[unit.cls];if(!ab||!ab.trap)return[];
  const max=ab.trapMax||2,out=[];
  for(let i=0;i<max;i++)out.push({col,y:EROWS-0.95-i*1.55,kind:ab.trap});
  return out;
}
function summonCells(unit,col,row,pv){
  if(unit.minion)return[];
  const ab=ABIL[unit.cls];if(!ab||!ab.minion)return[];
  const free=[];
  for(let r=0;r<FROWS;r++)for(let l=0;l<LANES;l++){
    if(G.blocked&&G.blocked.has(l))continue;
    if(l===col&&r===row)continue;
    const occ=unitAt(l,r);
    if(occ){
      if(pv.mode==="move"&&occ===pv.src){}
      else if(pv.mode==="fuse"&&(occ===pv.src||(occ.minion&&(occ.owner===pv.src||occ.owner===pv.target)))){}
      else continue;
    }
    free.push([l,r]);
  }
  if(!free.length)return[];
  free.sort((a,b)=>(Math.abs(a[0]-col)+Math.abs(a[1]-row))-(Math.abs(b[0]-col)+Math.abs(b[1]-row)));
  const minD=Math.abs(free[0][0]-col)+Math.abs(free[0][1]-row);
  return free.filter(p=>Math.abs(p[0]-col)+Math.abs(p[1]-row)===minD);
}
function activeReachPreview(){
  if(!G||G.over)return null;
  let pv=null;
  if(drag&&drag.moved&&G.units.includes(drag.u)){
    const cc=cellOf(drag.px,drag.py);
    if(cc&&!(G.blocked&&G.blocked.has(cc[0]))){
      const t=unitAt(cc[0],cc[1]);
      if(t&&t!==drag.u){
        if(t.minion)pv={unit:drag.u,col:drag.u.col,row:drag.u.r,mode:"drag",src:drag.u,target:null};
        else{
          const fz=fusionOf(drag.u,t);
          if(!fz.err&&fz.id)pv={unit:{cls:fz.id,col:cc[0],r:cc[1],minion:false},col:cc[0],row:cc[1],mode:"fuse",src:drag.u,target:t};
          else pv={unit:drag.u,col:cc[0],row:cc[1],mode:"swap",src:drag.u,target:t};
        }
      }else pv={unit:drag.u,col:cc[0],row:cc[1],mode:"move",src:drag.u,target:null};
    }else pv={unit:drag.u,col:drag.u.col,row:drag.u.r,mode:"drag",src:drag.u,target:null};
  }else if(sel&&G.units.includes(sel)){
    pv={unit:sel,col:sel.col,row:sel.r,mode:"sel",src:sel,target:null};
  }
  if(!pv)return null;
  const c=C[pv.unit.cls];
  pv.colHex=(c&&SCH[c.s])?SCH[c.s].c:"#ffe9a3";
  pv.bands=reachCells(pv.unit,pv.col,pv.row);
  return pv;
}
function traceBandPath(col,yA,yB,hw){
  const ys=[yA],step=0.5;
  if(yA<EROWS){
    const endE=Math.min(EROWS,yB);
    for(let y=Math.floor(yA/step+1)*step;y<endE-1e-4;y+=step)ys.push(y);
    if(yB>EROWS)ys.push(EROWS);
  }
  if(yB>yA+1e-4)ys.push(yB);
  ctx.beginPath();
  for(let i=0;i<ys.length;i++){const y=ys[i],X=SX(col-hw,y),Y=SY(y);i?ctx.lineTo(X,Y):ctx.moveTo(X,Y)}
  for(let i=ys.length-1;i>=0;i--){const y=ys[i];ctx.lineTo(SX(col+hw,y),SY(y))}
  ctx.closePath();
}
function drawReachOverlay(pv,now){
  if(!pv)return;
  const animDash=FXQ!==FXQ_CFG.baixo&&RANGE_STYLE.dashSpeed>0;
  const dashOff=animDash?-now*RANGE_STYLE.dashSpeed:0;
  ctx.save();
  // 1) Faixas de alcance no campo (cor da escola + tracejado animado)
  for(const b of pv.bands){
    const yA=Math.max(0,b.yMin),yB=Math.min(WALLY,b.yMax);
    if(yB<=yA+0.02)continue;
    traceBandPath(b.col,yA,yB,0.44);
    ctx.fillStyle=pv.colHex;
    ctx.globalAlpha=b.prio===0?RANGE_STYLE.fillAlpha:RANGE_STYLE.adjFillAlpha;
    ctx.fill();
    ctx.strokeStyle=pv.colHex;
    ctx.globalAlpha=b.prio===0?RANGE_STYLE.strokeAlpha:RANGE_STYLE.strokeAlpha*0.78;
    ctx.lineWidth=RANGE_STYLE.lineWidth;
    ctx.setLineDash(RANGE_STYLE.dash);
    ctx.lineDashOffset=dashOff;
    ctx.stroke();
  }
  // 2) Extra SUP: casas atingidas pela AURA (verde)
  const aCells=auraCells(pv.unit,pv.col,pv.row);
  let auraSet=null;
  if(aCells.length){
    auraSet=new Set();
    for(const[ac,ar]of aCells){
      auraSet.add(ac+","+ar);
      const[cx2,cy2]=cellC(ac,ar);
      rr(cx2-cw/2+4,cy2-fh/2+4,cw-8,fh-8,8);
      ctx.fillStyle=RANGE_STYLE.auraColor;ctx.globalAlpha=RANGE_STYLE.auraFillAlpha;ctx.fill();
      ctx.strokeStyle=RANGE_STYLE.auraColor;ctx.globalAlpha=RANGE_STYLE.auraStrokeAlpha;ctx.lineWidth=2;
      ctx.setLineDash(RANGE_STYLE.dash);ctx.lineDashOffset=dashOff;ctx.stroke();
    }
  }
  // 3) Extra ARM: casas onde pode plantar armadilhas
  const tSpots=trapSpots(pv.unit,pv.col);
  if(tSpots.length){
    for(const ts of tSpots){
      const yA=Math.max(0,ts.y-0.46),yB=Math.min(EROWS,ts.y+0.46);
      traceBandPath(ts.col,yA,yB,0.38);
      ctx.fillStyle=RANGE_STYLE.trapColor;ctx.globalAlpha=RANGE_STYLE.trapFillAlpha;ctx.fill();
      ctx.strokeStyle=RANGE_STYLE.trapColor;ctx.globalAlpha=RANGE_STYLE.trapStrokeAlpha;ctx.lineWidth=1.8;
      ctx.setLineDash(RANGE_STYLE.dash);ctx.lineDashOffset=dashOff;ctx.stroke();
      const[tx,ty]=P2(ts.col,ts.y),r=Math.max(10,cw*0.2*sc(ts.y));
      ctx.setLineDash([]);ctx.globalAlpha=0.85;ctx.fillStyle=RANGE_STYLE.trapColor;
      ctx.font=`700 ${r}px "Alegreya Sans",sans-serif`;ctx.textAlign="center";ctx.textBaseline="middle";
      ctx.fillText(ts.kind==="mina_gelo"?"❄":ts.kind==="poca"?"☣":ts.kind==="runa"?"⚡":ts.kind==="selo"?"✠":"▲",tx,ty);
    }
    ctx.textBaseline="alphabetic";
  }
  // 4) Extra INV: casa(s) onde o lacaio pode surgir
  const sCells=summonCells(pv.unit,pv.col,pv.row,pv);
  if(sCells.length){
    for(let i=0;i<sCells.length;i++){
      const[sc2,sr2]=sCells[i],[cx2,cy2]=cellC(sc2,sr2);
      const pad=auraSet&&auraSet.has(sc2+","+sr2)?7:4;
      const kAlpha=i===0?1:0.55;
      rr(cx2-cw/2+pad,cy2-fh/2+pad,cw-pad*2,fh-pad*2,8);
      ctx.fillStyle=RANGE_STYLE.summonColor;ctx.globalAlpha=RANGE_STYLE.summonFillAlpha*kAlpha;ctx.fill();
      ctx.strokeStyle=RANGE_STYLE.summonColor;ctx.globalAlpha=RANGE_STYLE.summonStrokeAlpha*kAlpha;ctx.lineWidth=2;
      ctx.setLineDash(RANGE_STYLE.dash);ctx.lineDashOffset=dashOff;ctx.stroke();
    }
  }
  ctx.setLineDash([]);
  ctx.restore();
}
