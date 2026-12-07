/* ================= toque e arrasto ================= */
function ptr(e){const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]}
cv.addEventListener("pointerdown",e=>{
  if(!G||G.over||G.paused)return;
  if(openLinTip)showLinTip(null);
  const[px,py]=ptr(e);
  if(G.aim){const y=unSY(py),x=(px-W/2)/(cw*sc(y))+2;act({t:"arch",x,y});ui();return}
  const cc=cellOf(px,py),u=cc&&unitAt(cc[0],cc[1]);
  if(!u){sel=null;selAutoHide=0;ui();return}
  sel=u;selAutoHide=0;ui();
  if(u.minion)return; // Lacaios não podem ser movidos nem fundidos
  drag={u,px,py,sx:e.clientX,sy:e.clientY,moved:false};
  try{cv.setPointerCapture(e.pointerId)}catch(err){}
});
cv.addEventListener("pointermove",e=>{if(!drag)return;const[px,py]=ptr(e);drag.px=px;drag.py=py;if(!drag.moved&&Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)>8){drag.moved=true;placeTip()}});
cv.addEventListener("pointerup",()=>{
  if(!drag)return;const d=drag;drag=null;
  if(!G||!d.moved||!G.units.includes(d.u)){placeTip();return}
  const cc=cellOf(d.px,d.py);if(!cc){placeTip();return}
  if(G.blocked&&G.blocked.has(cc[0])){d.u.shakeT=0.28;sfx("no");toast("Coluna bloqueada","As colunas 1 e 5 estão bloqueadas neste desafio.",2000);placeTip();return}
  const t=unitAt(cc[0],cc[1]);
  if(!t){
    if(G.inWave){
      d.u.shakeT=0.28;sfx("no");toast("Reorganize na preparação","",2000);placeTip();return;
    }
    act({t:"mv",c:d.u.col,r:d.u.r,c2:cc[0],r2:cc[1]});
    if(window.TUT&&window.TUT.isActive())window.TUT.onAction("move",{u:d.u,col:cc[0],r:cc[1]});
    ui();
  }else if(t!==d.u){
    if(t.minion){d.u.shakeT=0.28;sfx("no");toast("Lacaio fixo","Lacaios não podem ser movidos nem fundidos.",2000);placeTip();return}
    const fz=fusionOf(d.u,t);
    if(!fz.err){
      act({t:"fz",c:d.u.col,r:d.u.r,c2:t.col,r2:t.r});
    }else if(fz.errKind==="level"){
      d.u.shakeT=0.28;sfx("no");toast(fz.why,"",2000);
    }else if(fz.errKind==="realm"||fz.errKind==="rar"||fz.errKind==="school"||fz.errKind==="pantheon"||fz.errKind==="max"){
      d.u.shakeT=0.28;sfx("no");toast(fz.err,fz.why,2000);
    }else if(G.inWave){
      d.u.shakeT=0.28;sfx("no");toast("Reorganize na preparação","",2000);
    }else{
      act({t:"sw",c:d.u.col,r:d.u.r,c2:t.col,r2:t.r});
      if(window.TUT&&window.TUT.isActive())window.TUT.onAction("move",{u:d.u,col:cc[0],r:cc[1]});
    }
  }
  placeTip();
});
cv.addEventListener("pointercancel",()=>{drag=null});

