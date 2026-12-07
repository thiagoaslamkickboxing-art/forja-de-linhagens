/* ================= compartilhar / importar deck por código ================= */
// Formato: "FL1-" + base64url( nome + "|" + ids separados por "," ). Usa os ids dos heróis
// (não posições na lista), então o código continua válido quando entram heróis novos.
// v10: 3º campo opcional com o Arquiteto ("nome|ids|F"); códigos antigos (sem ele) continuam valendo.
const DECK_CODE_PREFIX="FL1-";
function b64urlEnc(str){
  const bytes=new TextEncoder().encode(str);let bin="";for(const b of bytes)bin+=String.fromCharCode(b);
  return btoa(bin).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
}
function b64urlDec(s){
  s=s.replace(/-/g,"+").replace(/_/g,"/");while(s.length%4)s+="=";
  const bin=atob(s),bytes=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}
function deckToCode(name,cards,arch){
  const nm=String(name||"Deck").replace(/[|,]/g," ").trim().slice(0,20)||"Deck";
  return DECK_CODE_PREFIX+b64urlEnc(nm+"|"+cards.join(",")+(ARCH[arch]?"|"+arch:""));
}
// Devolve {name,ids,unknown} ou {err}
function codeToDeck(raw){
  const s=String(raw||"").trim().replace(/\s+/g,"");
  if(!s.toUpperCase().startsWith(DECK_CODE_PREFIX))return{err:"Código de deck inválido (deve começar com "+DECK_CODE_PREFIX+")."};
  let txt;try{txt=b64urlDec(s.slice(DECK_CODE_PREFIX.length))}catch(e){return{err:"Código de deck corrompido."}}
  const bar=txt.indexOf("|");if(bar<0)return{err:"Código de deck corrompido."};
  const name=txt.slice(0,bar).trim().slice(0,20)||"Deck";
  const rest=txt.slice(bar+1).split("|"),arch=ARCH[(rest[1]||"").trim()]?rest[1].trim():null;
  const all=[...new Set(rest[0].split(",").map(x=>x.trim()).filter(Boolean))].slice(0,6);
  const ids=all.filter(id=>C[id]&&C[id].tier===1),unknown=all.filter(id=>!(C[id]&&C[id].tier===1));
  if(!ids.length)return{err:"O código não tem nenhum herói válido."};
  return{name,ids,unknown,arch};
}

function dsEl(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function openDeckShare(msg){
  let sh=$("deckShare");
  if(!sh){
    sh=dsEl("div","sheet");sh.id="deckShare";
    sh.addEventListener("click",e=>{if(e.target===sh)sh.classList.remove("on")});
    document.body.appendChild(sh);
  }
  sh.textContent="";
  const pn=dsEl("div","panel"),hd=document.createElement("header");
  const h2=dsEl("h2",null,"Código do deck"),cl=dsEl("button","btn","Fechar");cl.type="button";cl.onclick=()=>sh.classList.remove("on");
  hd.append(h2,cl);pn.appendChild(hd);
  const d=P.decks[P.activeDeck];

  // --- compartilhar
  const s1=dsEl("div","dsSec");
  s1.appendChild(dsEl("div","dsT","Compartilhar “"+d.name+"”"));
  if(!d.cards.length){s1.appendChild(dsEl("div","sub","Este deck está vazio. Adicione heróis para gerar um código."))}
  else{
    const code=deckToCode(d.name,d.cards,deckArch());
    const out=dsEl("textarea","dsCode");out.readOnly=true;out.rows=2;out.value=code;out.onclick=()=>out.select();
    const names=dsEl("div","sub",ARCH[deckArch()].n+" · "+d.cards.map(id=>C[id].n).join(" · "));
    const row=dsEl("div","dsRow");
    const cp=dsEl("button","btn go","Copiar");cp.type="button";
    cp.onclick=()=>{
      const ok=()=>{cp.textContent="Copiado ✓";sfx("click");setTimeout(()=>cp.textContent="Copiar",1600)};
      if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(code).then(ok).catch(()=>{out.select();try{document.execCommand("copy");ok()}catch(e){}});
      else{out.select();try{document.execCommand("copy");ok()}catch(e){}}
    };
    row.appendChild(cp);
    if(navigator.share){const sb=dsEl("button","btn","Enviar…");sb.type="button";
      sb.onclick=()=>navigator.share({title:"Deck "+d.name+" · Forja de Linhagens",text:"Meu deck “"+d.name+"” na Forja de Linhagens. Importe com o código:\n"+code}).catch(()=>{});row.appendChild(sb)}
    s1.append(out,names,row);
  }
  pn.appendChild(s1);

  // --- importar
  const s2=dsEl("div","dsSec");
  s2.appendChild(dsEl("div","dsT","Importar para o “"+d.name+"”"));
  s2.appendChild(dsEl("div","sub","Cole um código "+DECK_CODE_PREFIX+"… O deck atual será substituído. Heróis que você ainda não tem ficam de fora."));
  const inp=dsEl("textarea","dsCode dsIn");inp.rows=2;inp.placeholder="Cole o código aqui";inp.spellcheck=false;inp.autocomplete="off";
  const res=dsEl("div");res.setAttribute("role","status");
  const ib=dsEl("button","btn go","Importar");ib.type="button";
  ib.onclick=()=>{
    res.textContent="";
    const r=codeToDeck(inp.value);
    if(r.err){res.appendChild(dsEl("div","cBox err",r.err));sfx("no");return}
    const have=r.ids.filter(id=>P.heroes[id]),miss=r.ids.filter(id=>!P.heroes[id]);
    if(!have.length){res.appendChild(dsEl("div","cBox err","Você ainda não tem nenhum herói desse deck."));sfx("no");return}
    pendingSwap=null;
    d.cards=have.slice(0,6);d.name=r.name;
    const archOk=r.arch&&P.arch.own[r.arch];if(archOk)d.arch=r.arch;
    syncActiveDeck();persist();renderHeroes();
    const box=dsEl("div","cBox ok");
    box.appendChild(dsEl("div","ctit","Deck importado!"));
    box.appendChild(dsEl("div",null,"“"+r.name+"”: "+have.map(id=>C[id].n).join(", ")+"."));
    if(r.arch)box.appendChild(dsEl("div",archOk?null:"dsWarn",archOk?"Arquiteto: "+ARCH[r.arch].n+".":ARCH[r.arch].n+" ainda está bloqueado: o deck ficou com o seu Arquiteto atual."));
    if(miss.length)box.appendChild(dsEl("div","dsWarn","Ficaram de fora (você ainda não tem): "+miss.map(id=>C[id].n).join(", ")+"."));
    if(r.unknown.length)box.appendChild(dsEl("div","dsWarn",r.unknown.length+" herói(s) do código não existem nesta versão do jogo."));
    sfx("summon");openDeckShare(box);return;
  };
  const ir=dsEl("div","dsRow");ir.appendChild(ib);s2.append(inp,ir,res);if(msg)res.appendChild(msg);
  pn.appendChild(s2);
  sh.appendChild(pn);sh.classList.add("on");
}
{const b=$("bShareDeck");if(b)b.onclick=()=>openDeckShare()}
