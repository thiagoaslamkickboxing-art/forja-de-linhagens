
function start(data){
  // Contas existentes não são forçadas ao tutorial (mas mantêm "Rever tutorial" em Configurações)
  if((hadExistingLocalSave&&hasRealProgress(P))&&!P.tut){P.tut=1;try{localStorage.setItem(LS,JSON.stringify(P))}catch(e){}}
  const qs=new URLSearchParams(location.search);
  const qGod=qs.get("god"),qTut=qs.get("tutorial");
  if(qTut==="1"){
    requestAnimationFrame(frame);
    startTutorial();
  }else if(qGod){
    requestAnimationFrame(frame);
    const gid=TEST_GOD_PAIRS[qGod]?qGod:(qGod==="drag"?"drag":GODS[0]);
    window.testGod(gid,false);
  }else if(data&&data.v===3&&Array.isArray(data.units)&&(data.spec||PHASES[data.idx])){
    startPhase(data.spec||data.idx,data);
    requestAnimationFrame(frame);
  }else{
    document.body.className="splash";
    applyMenuTabBg("");
    showMenuBg(true);
    requestAnimationFrame(frame);
  }
  const hot=window.claude&&window.claude.hot;
  if(hot&&hot.snapshot)hot.snapshot(()=>G&&!G.over?{v:3,idx:G.idx,spec:G.spec,gold:G.gold,lives:G.lives,wave:G.wave,summons:G.summons,xp:G.xp,seed:G.seed,units:G.units.map(u=>({c:u.cls,col:u.col,r:u.r,p:u.pw,rar:u.rar,lvf:u.lvf}))}:{});
}
const hot=window.claude&&window.claude.hot;
if(hot&&hot.ready)hot.ready(start);else start((hot&&hot.data)||{});
// No app Android (Capacitor) não há service worker: o pacote Completo é servido pelo ForjaWebViewClient (docs/PLANO_CAPACITOR.md)
if("serviceWorker"in navigator&&!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform())&&(location.protocol==="https:"||location.hostname==="localhost"||location.hostname==="127.0.0.1")){navigator.serviceWorker.register("service-worker.js").then(reg=>{reg.update().catch(()=>{})}).catch(()=>{})}
