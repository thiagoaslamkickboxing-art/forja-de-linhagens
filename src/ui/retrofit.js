/* ================= Retrofit do hub (30/11/2026): só apresentação ================= */
// Recolhe o que é consulta (filtros da coleção, análise do deck) para a tela mostrar primeiro as cartas.
// O estado aberto/fechado fica no localStorage (preferência de tela, não faz parte do save P).
(function(){
  const UIK="forja-ui-";
  const getPref=(k,d)=>{try{const v=localStorage.getItem(UIK+k);return v==null?d:v==="1"}catch(e){return d}};
  const setPref=(k,v)=>{try{localStorage.setItem(UIK+k,v?"1":"0")}catch(e){}};
  try{
    // Heróis: botão "Filtros" abre/fecha os 5 menus; mostra quantos filtros estão ativos
    const tools=document.querySelector("#tabH .colTools"),row=document.querySelector("#tabH .colSearchRow");
    if(tools&&row){
      const b=document.createElement("button");b.type="button";b.className="btn sm botao secundario";b.id="hFilterBtn";
      const upd=()=>{
        const n=["fSch","fRar","fRole","fLin"].filter(id=>{const s=$(id);return s&&s.selectedIndex>0}).length;
        const open=tools.classList.contains("open");
        b.textContent="Filtros"+(n?" ("+n+")":"")+(open?" ▴":" ▾");b.setAttribute("aria-expanded",String(open));
        tools.classList.toggle("hasF",n>0);
      };
      tools.classList.toggle("open",getPref("filtros",false));
      b.onclick=()=>{tools.classList.toggle("open");setPref("filtros",tools.classList.contains("open"));upd()};
      const rs=$("hFilterReset");row.insertBefore(b,rs||null);
      tools.addEventListener("change",upd);if(rs)rs.addEventListener("click",()=>setTimeout(upd,0));
      upd();
    }
    // Heróis: análise do deck recolhível (fechada mostra só a 1ª linha)
    const da=$("deckAnalysis");
    if(da){
      const t=document.createElement("button");t.type="button";t.className="daToggle";
      const upd=()=>{const c=da.classList.contains("collapsed");t.textContent=c?"Análise do deck ▾":"Análise do deck ▴";t.setAttribute("aria-expanded",String(!c))};
      da.classList.toggle("collapsed",!getPref("analise",false));
      t.onclick=()=>{da.classList.toggle("collapsed");setPref("analise",!da.classList.contains("collapsed"));upd()};
      da.parentNode.insertBefore(t,da);upd();
    }
  }catch(e){console.warn("[retrofit] interface simplificada não aplicada:",e)}
})();
