/* ================= Grimório: cartas novas + pacotinho de cartas (08/12/2026) ================= */
// Só interface: não toca em P nem na batalha. O que já foi visto fica no aparelho (localStorage GRIM_SEEN_KEY),
// fora do save. Na primeira vez, tudo o que o jogador já tem conta como visto (sem pacotinho gigante).
// Ao abrir o Grimório pela aba Heróis com cartas novas: pacotinho treme na cor da melhor raridade → toque rasga →
// cartas viradas em leque (a mais rara por último) → cada toque vira uma → progresso das escolas → Grimório.
// Com "Efeitos: Baixo" pula a animação (aviso curto e abre direto).
const GRIM_SEEN_KEY="forja-grim-seen-v1",GRIM_FAN_MAX=12,GRIM_RORD="CRELSD";
let grimSeenCache=null,grimPackOpen=false;

function grimKnownKeys(){
  const out=[];
  for(const id of ORDER){const c=C[id];
    if(c.tier===1)continue; // nível 1 é revelado no pacotinho do baú, não no Grimório
    {const fr=P.foundR[id]||{};for(const r of RAR_ORD)if(fr[r])out.push(id+":"+r)}}
  for(const id of GODS)if(P.found[id])out.push(id+":D");
  return out;
}
function grimSeenLoad(){
  if(grimSeenCache)return grimSeenCache;
  let arr=null;try{const raw=localStorage.getItem(GRIM_SEEN_KEY);if(raw){const v=JSON.parse(raw);if(Array.isArray(v))arr=v}}catch(e){}
  if(!arr){arr=grimKnownKeys();grimSeenSave(new Set(arr))} // primeira vez: tudo visto
  grimSeenCache=new Set(arr);return grimSeenCache;
}
function grimSeenSave(set){grimSeenCache=set;try{localStorage.setItem(GRIM_SEEN_KEY,JSON.stringify([...set]))}catch(e){}}
function grimNewKeys(){const seen=grimSeenLoad();return grimKnownKeys().filter(k=>!seen.has(k))}
function grimMarkSeen(keys){const s=grimSeenLoad();for(const k of keys)s.add(k);grimSeenSave(s)}

/* ---------- botão-livro da aba Heróis ---------- */
let grimBtnN=-1;
function grimBtnRefresh(){
  try{
    const art=$("hGrimArt");
    if(art&&!art.firstChild){
      if(typeof uiArtHas==="function"&&uiArtHas("grim_livro")){const im=new Image();im.src=UIART.grim_livro.src;im.alt="";im.draggable=false;im.className="gBookImg";art.appendChild(im)}
      else art.textContent="📖";
    }
    const n=grimNewKeys().length;if(n===grimBtnN)return;grimBtnN=n;
    const b=$("hGrim"),nw=$("hGrimNew"),sub=$("hGrimSub");if(!b)return;
    b.classList.toggle("hasNew",n>0);
    if(nw){nw.hidden=!(n>0);nw.textContent="+"+n}
    if(sub)sub.textContent=n>0?(n===1?"1 carta nova para revelar!":n+" cartas novas para revelar!"):(typeof foundVerCount==="function"?"Versões descobertas: "+foundVerCount()+"/"+(FUSED.length*RAR_ORD.length):"Suas fusões e versões");
    // brilho: troca para a arte acesa se existir
    const im=art&&art.querySelector(".gBookImg");
    if(im&&typeof uiArtHas==="function")im.src=(n>0&&uiArtHas("grim_livro_brilho")?UIART.grim_livro_brilho:UIART.grim_livro).src;
  }catch(e){if(typeof juiceWarn==="function")juiceWarn(e)}
}
setInterval(()=>{if(typeof P!=="undefined"&&P&&!document.hidden)grimBtnRefresh()},1500);

/* ---------- livro aberto como fundo do Grimório ---------- */
function grimBookSkin(){
  try{const pn=$("grim")&&$("grim").querySelector(".panel");if(!pn)return;
    const ok=typeof uiArtHas==="function"&&uiArtHas("grim_aberto");
    pn.classList.toggle("grimBook",ok);if(ok)pn.style.setProperty("--grimBg","url("+UIART.grim_aberto.src+")")}catch(e){}
}

/* ---------- brilho aditivo pintado na cor da raridade/escola ---------- */
// Imagem branca sobre preto + camada de cor em multiply, tudo em "screen" sobre a cena.
function grimFx(key,col,cls){
  const d=document.createElement("div");d.className="gfx "+(cls||"");d.style.setProperty("--tc",col||"#fff");
  if(typeof uiArtHas==="function"&&uiArtHas(key)){const im=new Image();im.src=UIART[key].src;im.alt="";im.draggable=false;d.appendChild(im)}
  else d.classList.add("fb");
  return d;
}

/* ---------- abertura ---------- */
function grimOpenFromHome(){
  if(grimPackOpen)return;
  const keys=grimNewKeys();
  if(!keys.length){openGrim();return}
  if(typeof fxRich==="function"&&!fxRich()){
    grimMarkSeen(keys);grimBtnN=-1;grimBtnRefresh();
    try{hToast(keys.length===1?"1 carta nova no Grimório":keys.length+" cartas novas no Grimório")}catch(e){}
    openGrim();return;
  }
  grimPack(keys);
}

function grimPack(keys){
  grimPackOpen=true;
  const items=keys.map(k=>{const i=k.lastIndexOf(":");return{id:k.slice(0,i),rar:k.slice(i+1),k,isNew:true,n:0}}).filter(it=>C[it.id]);
  let done=false;
  const finish=()=>{if(done)return;done=true;grimMarkSeen(keys);grimBtnN=-1;grimBtnRefresh();grimPackOpen=false;openGrim()};
  const S=packReveal(items,{title:items.length===1?"1 fusão nova!":items.length+" fusões novas!",finishLabel:"Abrir o Grimório",onDone:finish,
    onSummary:(S2,sum)=>{
      // barras das escolas que avançaram (fusão conta nas duas escolas da receita)
      const schs=Object.keys(SCH).filter(s=>items.some(it=>grimInSch(it.id,s))).slice(0,6);
      for(const s of schs){
        const pg=grimSchProg(s),row=document.createElement("div");row.className="gpkSumRow";row.style.setProperty("--sc",SCH[s].c);
        const ic=uiIcoEl("ico_sch_"+s,"gpkSumIco");
        const nm=document.createElement("span");nm.className="gpkSumN";nm.textContent=SCH[s].n;
        const pb=document.createElement("div");pb.className="pb";const fi=document.createElement("i");pb.appendChild(fi);
        const ct=document.createElement("span");ct.className="gpkSumC num";ct.textContent=pg.got+"/"+pg.tot;
        const before=Math.max(0,pg.got-items.filter(it=>grimInSch(it.id,s)).length);
        fi.style.width=(pg.tot?before/pg.tot*100:0)+"%";
        requestAnimationFrame(()=>requestAnimationFrame(()=>{fi.style.width=(pg.tot?pg.got/pg.tot*100:0)+"%"}));
        row.append(ic,nm,pb,ct);
        if(pg.tot&&pg.got>=pg.tot){row.classList.add("full");const f=document.createElement("b");f.className="gpkFull";f.textContent="Escola completa!";row.appendChild(f);S2.later(()=>{try{burstAt(row,{n:40,col:[SCH[s].c,"#fff2b0"],spd:240,star:true,life:1});sfx("win")}catch(e){}},500)}
        sum.appendChild(row);
      }
    }});
  return S; // "Pular" leva ao resumo; o botão do resumo marca como visto e abre o Grimório
}
