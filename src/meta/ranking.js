/* ================= Ranking (06/12/2026) =================
   Três listas lidas do Firestore (coleção "rankings"): carta mais evoluída (e por herói), Fenda Sem Fim e Grimório.
   Cada conta Google publica um resumo pequeno (rankSummary) depois de um save na nuvem dar certo (core/save.js),
   no máximo a cada RANK.pubEveryMs e só se algo mudou. Convidado não publica (pode ver).
   Conta que usou o código "tudo liberado" (P.devUsed) não publica e tem o resumo apagado.
   Sem servidor conferindo: quem editar o próprio save consegue um número falso (ver GDD §16). */
const RANK={pubEveryMs:10*60*1000,refreshCdMs:30*1000,top:50,nickMin:3,nickMax:16,
  grim:{lvBase:1,fusionVer:2,god:10}}; // pontos do Grimório
const RANK_LS="forja-rank-pub";

function rankCleanNick(s){return String(s||"").normalize("NFC").replace(/[^\p{L}\p{N} _.\-]/gu,"").replace(/\s+/g," ").trim().slice(0,RANK.nickMax)}
function rankNickOk(s){const n=rankCleanNick(s);return n.length>=RANK.nickMin&&n===String(s||"").trim().replace(/\s+/g," ")}
function rankShowNick(nick,uid){return(nick||"Forjador")+"#"+String(uid||"").slice(0,4)}
function rankTainted(){
  try{if(typeof DEV_BACKUP_KEY!=="undefined"&&localStorage.getItem(DEV_BACKUP_KEY))P.devUsed=1}catch(e){}
  return !!Number(P.devUsed);
}
function rankGrimScore(){
  let s=0;
  for(const id of BASES){const h=P.heroes[id];if(h)s+=(h.lv||1)*RANK.grim.lvBase}
  for(const id of ORDER){const c=C[id];if(!c||c.tier===1)continue;
    if(c.tier===5){if(P.found[id])s+=RANK.grim.god;continue}
    const o=P.foundR&&P.foundR[id];if(o)for(const r in o)if(o[r])s+=RANK.grim.fusionVer}
  return s;
}
function rankSummary(){
  let topId="",topLv=0;const lv={};
  for(const id of BASES){if(!P.heroes[id])continue;const l=heroShowLv(id);lv[id]=l;
    if(l>topLv||(l===topLv&&(RAR_V[C[id].rar]||0)>(RAR_V[(C[topId]||{}).rar]||0))){topLv=l;topId=id}}
  return{nick:P.nick||"",best:Math.max(0,Math.floor(Number(P.best)||0)),topId,topLv,grim:rankGrimScore(),lv};
}
function rankUser(){const cl=window.CLOUD;const u=cl&&cl.getUser?cl.getUser():null;return u&&!u.isAnonymous?u:null}
function rankLast(){try{return JSON.parse(localStorage.getItem(RANK_LS)||"{}")||{}}catch(e){return{}}}
function rankSetLast(o){try{localStorage.setItem(RANK_LS,JSON.stringify(o))}catch(e){}}
let rankBusy=false;
async function rankAfterSync(force){
  const cl=window.CLOUD,u=rankUser();
  if(!cl||!cl.publishRank||!u||rankBusy)return;
  const last=rankLast();
  rankBusy=true;
  try{
    if(rankTainted()){
      if(last.del!==u.uid){await cl.deleteRank();rankSetLast({del:u.uid})}
      return;
    }
    const sum=rankSummary(),js=JSON.stringify(sum);
    if(!force&&last.uid===u.uid&&last.js===js)return;
    if(!force&&last.uid===u.uid&&Date.now()-(last.t||0)<RANK.pubEveryMs)return;
    await cl.publishRank(sum);
    rankSetLast({uid:u.uid,js,t:Date.now()});
  }catch(e){warnOnce("rankPub","Ranking: não publicou ("+(e&&e.code||e)+")")}
  finally{rankBusy=false}
}

// ---- aba do perfil ----
let rankView={list:"topLv",hero:"",cache:{},lastT:0};
const RANK_LISTS=[["topLv","Carta"],["best","Fenda"],["grim","Grimório"]];
function rankField(){return rankView.list==="hero"&&rankView.hero?"lv."+rankView.hero:rankView.list}
function renderRankTab(host){
  const box=profEl("div","rkBox");host.appendChild(box);
  const u=rankUser(),me=rankSummary();
  // seletor de lista
  const seg=profEl("div","rkSeg");
  for(const[k,n]of RANK_LISTS){const b=profEl("button","btn"+(rankView.list===k||(k==="topLv"&&rankView.list==="hero")?" go":""),n);b.onclick=()=>{rankView.list=k;renderProfile()};seg.appendChild(b)}
  const rf=profEl("button","btn rkRef","⟳");rf.setAttribute("aria-label","Atualizar ranking");seg.appendChild(rf);
  box.appendChild(seg);
  // seletor de herói (lista "Carta")
  if(rankView.list==="topLv"||rankView.list==="hero"){
    const sel=document.createElement("select");sel.className="rkHero";
    const o0=document.createElement("option");o0.value="";o0.textContent="Melhor carta de cada jogador";sel.appendChild(o0);
    for(const id of BASES.slice().sort((a,b)=>C[a].n.localeCompare(C[b].n))){const o=document.createElement("option");o.value=id;o.textContent=C[id].n;sel.appendChild(o)}
    sel.value=rankView.list==="hero"?rankView.hero:"";
    sel.onchange=()=>{rankView.hero=sel.value;rankView.list=sel.value?"hero":"topLv";renderProfile()};
    box.appendChild(sel);
  }
  const info=profEl("p","rkInfo");box.appendChild(info);
  if(rankView.list==="grim")info.textContent="Pontos = soma dos níveis dos heróis base + "+RANK.grim.fusionVer+" por versão de fusão descoberta (cada raridade conta) + "+RANK.grim.god+" por Deus.";
  else if(rankView.list==="best")info.textContent="Maior onda alcançada na Fenda Sem Fim.";
  else info.textContent="Nível mostrado da carta (já com a raridade).";
  const st=profEl("p","rkSt");box.appendChild(st);
  if(!u)st.textContent="Você vê o ranking, mas só aparece nele com login Google.";
  else if(rankTainted())st.textContent="Esta conta usou o código de desenvolvedor e não aparece no ranking.";
  else if(!P.nick)st.textContent="Escolha um apelido na aba Perfil para aparecer com seu nome.";
  const list=profEl("div","rkList");box.appendChild(list);
  const meVal=rankView.list==="hero"?(me.lv[rankView.hero]||0):me[rankView.list];
  const field=rankField();
  const fmt=r=>{if(rankView.list==="best")return"onda "+r.best;if(rankView.list==="grim")return r.grim+" pts";
    if(rankView.list==="hero")return"Nv "+((r.lv&&r.lv[rankView.hero])||0);return(C[r.topId]?C[r.topId].n:"?")+" · Nv "+r.topLv};
  const draw=res=>{list.textContent="";
    if(!res.rows.length){list.appendChild(profEl("p","rkEmpty","Ninguém no ranking ainda."));}
    res.rows.forEach((r,i)=>{const d=profEl("div","rkRow"+(u&&r.uid===u.uid?" me":""));
      d.append(profEl("b","rkPos",(i+1)+"º"),profEl("span","rkName",r.nick||"Forjador"),profEl("small","rkTag","#"+r.uid.slice(0,4)),profEl("em","rkVal",fmt(r)));list.appendChild(d)});
    if(res.me){const inTop=res.rows.some(r=>u&&r.uid===u.uid);if(!inTop){const d=profEl("div","rkRow me");d.append(profEl("b","rkPos",res.me.pos+"º"),profEl("span","rkName",P.nick||"Você"),profEl("small","rkTag","#"+u.uid.slice(0,4)),profEl("em","rkVal",rankView.list==="best"?"onda "+meVal:rankView.list==="grim"?meVal+" pts":"Nv "+meVal));list.appendChild(d)}}};
  const load=async(force)=>{
    const cl=window.CLOUD;if(!cl||!cl.queryRank){list.textContent="";list.appendChild(profEl("p","rkEmpty","Ranking indisponível (sem conexão com a nuvem)."));return}
    const c=rankView.cache[field];
    if(c&&!force){draw(c);return}
    if(force&&Date.now()-rankView.lastT<RANK.refreshCdMs){hToast("Aguarde "+Math.ceil((RANK.refreshCdMs-(Date.now()-rankView.lastT))/1000)+"s para atualizar de novo");if(c)draw(c);return}
    list.textContent="";list.appendChild(profEl("p","rkEmpty","Carregando…"));
    rankView.lastT=Date.now();
    try{
      if(u&&!rankTainted())await rankAfterSync(true); // publica antes de ler, para você já aparecer
      const res=await cl.queryRank(field,RANK.top,u&&!rankTainted()?meVal:0);
      rankView.cache[field]=res;if(list.isConnected)draw(res);
    }catch(e){warnOnce("rankRead","Ranking: falha ao ler ("+(e&&e.code||e)+")");list.textContent="";list.appendChild(profEl("p","rkEmpty","Não foi possível carregar o ranking"+(e&&e.code==="permission-denied"?" (regras do Firestore ainda não liberadas).":".")))}
  };
  rf.onclick=()=>load(true);
  load(false);
}
// Apelido no cabeçalho do perfil
function rankNickEditor(info){
  const row=profEl("div","rkNick");
  const show=()=>{row.textContent="";row.append(profEl("span","rkNickTx",P.nick?"Apelido: "+P.nick:"Sem apelido"));const b=profEl("button","btn rkNickB",P.nick?"✎":"Escolher apelido");b.onclick=edit;row.appendChild(b)};
  const edit=()=>{row.textContent="";const inp=document.createElement("input");inp.className="rkNickIn";inp.maxLength=RANK.nickMax;inp.value=P.nick||"";inp.placeholder="Apelido ("+RANK.nickMin+"–"+RANK.nickMax+" letras)";
    const ok=profEl("button","btn go","Salvar"),no=profEl("button","btn","✕");
    ok.onclick=()=>{const v=String(inp.value||"").trim().replace(/\s+/g," ");if(!rankNickOk(v)){sfx("no");hToast("Use "+RANK.nickMin+" a "+RANK.nickMax+" letras, números, espaço, _ . ou -");return}
      P.nick=rankCleanNick(v);persist(true);rankView.cache={};setTimeout(()=>rankAfterSync(true),600);sfx("summon");renderProfile()};
    no.onclick=show;inp.onkeydown=e=>{if(e.key==="Enter")ok.onclick()};row.append(inp,ok,no);setTimeout(()=>inp.focus(),30)};
  show();info.appendChild(row);
}
