function openGrim(){
  const list=$("gList");list.textContent="";
  syncBestRar();
  const nf=ORDER.filter(id=>C[id].tier===1?P.heroes[id]:P.found[id]).length,nv=foundVerCount(),totV=FUSED.length*RAR_ORD.length;
  const sub=$("gSub");sub.textContent="Versões descobertas: "+nv+"/"+totV+" · "+nf+" de "+ORDER.length+" guerreiros. Maestria: cada versão de um fundido dá +"+Math.round(MAST.ver*100)+"% de vida e dano a ele (as 5: +"+Math.round(MAST.full*100)+"% extra). Afinidade: versões da escola descobertas dão até +"+Math.round(AFFIN[AFFIN.length-1][1]*100)+"% à escola. Deus da escola: +"+Math.round(GODB.sch*100)+"%; os 8 Deuses: +"+Math.round(GODB.all*100)+"% a todos.";
  const pityUsed=Math.max(0,Math.floor(Number(P.pityL)||0)),pityLeft=Math.max(0,FUSION_PITY_MAX-pityUsed);
  const gp=document.createElement("div");gp.className="gPity";
  const gpt=document.createElement("div");gpt.className="gPityTop";
  const gpl=document.createElement("span");
  gpl.innerHTML=pityLeft>0?("Lendário garantido em <b>"+pityLeft+"</b> "+(pityLeft===1?"fusão":"fusões")):"<b>Lendário garantido na próxima fusão!</b>";
  const gpr=document.createElement("span");gpr.className="num";gpr.textContent=Math.min(pityUsed,FUSION_PITY_MAX)+"/"+FUSION_PITY_MAX;
  const gpb=document.createElement("div");gpb.className="pb";const gpi=document.createElement("i");gpi.style.width=Math.min(100,pityUsed/FUSION_PITY_MAX*100)+"%";gpb.appendChild(gpi);
  gpt.append(gpl,gpr);gp.append(gpt,gpb);sub.appendChild(gp);
  const sb=document.createElement("div");sb.className="sbon";
  for(const s in SCH){const arr=FUSED_BY_SCH[s];if(!arr||!arr.length)continue;const pct=schAffinPct(s),b=schAffinBonus(s),nx=schAffinNext(s),gb=godFound(godOfSch(s));const ch=document.createElement("span");ch.className="chip"+(b>0?" on":"");ch.style.borderColor=b>0?"#ffb83d":SCH[s].c;ch.textContent=SCH[s].n+" "+Math.round(pct*100)+"%"+(b>0?" (+"+Math.round(b*100)+"%)":"")+(gb?" ✦":"");ch.title="Afinidade "+SCH[s].n+": "+Math.round(pct*100)+"% das versões"+(nx?" · próxima faixa em "+Math.round(nx.at*100)+"%: +"+Math.round(nx.b*100)+"%":" · completa")+(gb?" · Deus descoberto: +"+Math.round(GODB.sch*100)+"%":"");sb.appendChild(ch)}
  sub.appendChild(sb);
  grimModeBar(list);
  if(grimMode==="cards"){renderGrimCards(list);$("grim").classList.add("on");return}
  for(let t=1;t<=4;t++){
    const h=document.createElement("h3");h.textContent=t===1?"Nível 1 · heróis dos baús, invocados com ouro":"Nível "+t+" · fusão de dois guerreiros de nível "+(t-1)+(plvl()<FUSE_LV[t]?" (abre no nível "+FUSE_LV[t]+" de jogador)":"");list.appendChild(h);
    for(const id of ORDER){const c=C[id];if(c.tier!==t)continue;
      const fr=P.foundR[id]||{},known=t===1?!!P.heroes[id]:(!!P.found[id]||RAR_ORD.some(r=>fr[r]));
      const unl=isFusionUnlocked(c);
      if(!known&&!unl){
        const reqR=t===1?schoolRealm(c.s):fusionUnlockRealm(c);
        const row=document.createElement("div");row.className="row divLock";
        const g=document.createElement("div");g.className="g";g.appendChild(icon(c,52,true));
        const body=document.createElement("div");body.style.flex="1";body.style.minWidth="0";
        const nh=document.createElement("div");nh.className="nh";
        const n=document.createElement("div");n.className="n";n.textContent="🔒 ???";nh.appendChild(n);
        body.appendChild(nh);
        const hint=document.createElement("div");hint.className="p";hint.textContent="Libera no Reino "+reqR+(t===1?" (escola bloqueada)":" (depende de escola bloqueada)");
        body.appendChild(hint);
        row.append(g,body);list.appendChild(row);continue;
      }
      const bestR=P.bestRar[id],hasSup=t>1&&bestR==="S";
      const row=document.createElement("div");row.className="row"+(hasSup?" sup":"");row.style.borderLeftColor=SCH[c.s].c;
      const body=document.createElement("div");body.style.flex="1";body.style.minWidth="0";
      const nh=document.createElement("div");nh.className="nh";
      const n=document.createElement("div");n.className="n"+(hasSup?" supName":"");n.textContent=known?c.n:t===1?"Herói "+RAR[c.rar].n.toLowerCase()+" ainda não encontrado":"Ainda não descoberto";nh.appendChild(n);
      if(t>1&&known&&bestR&&RAR[bestR]){
        if(hasSup){const sb2=document.createElement("span");sb2.className="supBadge";sb2.textContent="✦ SUPREMO";nh.appendChild(sb2)}
        else{const br=document.createElement("span");br.className="br";br.style.borderColor=RAR[bestR].c;br.style.color=RAR[bestR].c;br.textContent="Melhor: "+RAR[bestR].n;nh.appendChild(br)}
      }
      body.appendChild(nh);
      if(known){const d=document.createElement("div");d.className="d";d.textContent=c.desc;body.appendChild(d)}
      if(t>1){const p=document.createElement("div");p.className="p";p.textContent="Receita: "+c.rec.split(" ").map(k=>SCH[k[0]].n+" + "+SCH[k[1]].n).join("  ou  ");body.appendChild(p)}
      if(known){
        const f=document.createElement("div");f.className="fx";chips(f,c);
        const tr=safeEntry(TROLE,heroTRole(id),"TROLE",{n:"?",c:"#fff"});{const sp=document.createElement("span");sp.className="chip";sp.style.borderColor=tr.c;sp.style.color=tr.c;sp.textContent=tr.n;f.appendChild(sp)}
        for(const ltg of heroTags(id)){const m=safeEntry(LINEAGE_META,ltg,"LINEAGE_META",{ico:"?",n:"?",c:"#fff",d:""}),sp=document.createElement("span");sp.className="chip";sp.style.borderColor=m.c;sp.style.color=m.c;sp.textContent=m.ico+" "+m.n;sp.title=m.d;f.appendChild(sp)}
        body.appendChild(f);
        const ab=ABIL[id];
        if(ab||heroFroleDesc(id)){
          const abEl=document.createElement("div");abEl.className="abBox";abEl.title=(ab?ab.trigs:[]).map(k=>{const ti=safeEntry(TRIG,k,"TRIG",{n:"?",d:""});return ti.n+" — "+ti.d}).join(" | ");
          for(const tk of (ab?ab.trigs:[])){const ti=safeEntry(TRIG,tk,"TRIG",{ico:"?",n:"?",c:"#fff",d:""}),sp=document.createElement("span");sp.className="abTg";sp.style.borderColor=ti.c;sp.style.color=ti.c;sp.textContent=ti.ico+" "+ti.n;sp.title=ti.d;abEl.appendChild(sp)}
          abEl.append(document.createTextNode([ab?ab.desc:"",heroFroleDesc(id)].filter(Boolean).join(" ◆ ")));
          body.appendChild(abEl);
        }
      }else{const f=document.createElement("div");f.className="fx";const si=safeEntry(SCH,c.s,"SCH",{n:"?",c:"#fff"}),s=document.createElement("span");s.className="chip";s.style.borderColor=si.c;s.textContent="Escola: "+si.n;f.appendChild(s);for(const ltg of heroTags(id)){const m=safeEntry(LINEAGE_META,ltg,"LINEAGE_META",{ico:"?",n:"?",c:"#fff"}),sp=document.createElement("span");sp.className="chip";sp.style.borderColor=m.c;sp.textContent=m.ico+" "+m.n;f.appendChild(sp)}body.appendChild(f)}
      if(t===1){const g=document.createElement("div");g.className="g";g.appendChild(icon(c,52,!known));row.append(g,body)}
      else{
        const rs=document.createElement("div");rs.className="rslots";
        for(const r of RAR_ORD){const got=!!fr[r],isS=r==="S",sl=document.createElement("div");sl.className="rslot"+(got?(isS?" sup":""):" off");sl.style.borderColor=got?RAR[r].c:"var(--line)";sl.appendChild(icon(c,40,!got,r));const lb=document.createElement("span");lb.textContent=isS?"Supremo":RAR[r].n;lb.style.color=got?RAR[r].c:"var(--dim)";if(got&&isS)lb.className="supName";sl.appendChild(lb);rs.appendChild(sl)}
        body.appendChild(rs);
        {const mb=heroMastBonus(id),nv=mastVers(id);if(nv){const m=document.createElement("div");m.className="p";m.textContent=(nv>=5?"👑 Domínio · ":"")+"Maestria "+nv+"/5: +"+Math.round(mb*100)+"% de vida e dano";if(nv>=5)m.style.color="#ffd36b";body.appendChild(m)}}
        row.appendChild(body);
      }
      list.appendChild(row)}
  }
  // Seção Panteão — Nível 5 (Deuses): surpresa total para não descobertos
  const godsGot=GODS.filter(id=>!!P.found[id]).length,godsOpen=areGodsUnlocked();
  const hp=document.createElement("h3");hp.textContent="✦ Panteão · Deuses (Nível 5) · "+godsGot+"/"+GODS.length+(godsOpen?"":" · 🔒 Libera no Reino 6");list.appendChild(hp);
  for(const id of GODS){
    const c=C[id],known=!!P.found[id];
    const row=document.createElement("div");row.className="row "+(known?"divine":"divLock");
    if(known)row.style.borderLeftColor=SCH[c.s].c;
    const g=document.createElement("div");g.className="g";g.appendChild(icon(c,56,!known,"D"));
    const body=document.createElement("div");body.style.flex="1";body.style.minWidth="0";
    const nh=document.createElement("div");nh.className="nh";
    const n=document.createElement("div");n.className="n"+(known?" supName":"");n.textContent=known?c.n:(godsOpen?"???":"🔒 ???");nh.appendChild(n);
    if(known){
      const db=document.createElement("span");db.className="divBadge";db.textContent="✦ DIVINO";nh.appendChild(db);
      const rb=document.createElement("button");rb.type="button";rb.className="revBtn";rb.textContent="▶ Rever cena";
      rb.onclick=e=>{e.stopPropagation();playGodVideo(c,{isFirst:false,isReplay:true})};
      nh.appendChild(rb);
    }
    body.appendChild(nh);
    if(known){
      const d=document.createElement("div");d.className="d";d.textContent=c.desc;body.appendChild(d);
      const f=document.createElement("div");f.className="fx";chips(f,c);
      const tr=safeEntry(TROLE,heroTRole(id),"TROLE",{n:"?",c:"#fff"});{const sp=document.createElement("span");sp.className="chip";sp.style.borderColor=tr.c;sp.style.color=tr.c;sp.textContent=tr.n;f.appendChild(sp)}
      for(const ltg of heroTags(id)){const m=safeEntry(LINEAGE_META,ltg,"LINEAGE_META",{ico:"?",n:"?",c:"#fff",d:""}),sp=document.createElement("span");sp.className="chip";sp.style.borderColor=m.c;sp.style.color=m.c;sp.textContent=m.ico+" "+m.n;sp.title=m.d;f.appendChild(sp)}
      body.appendChild(f);
      const ab=ABIL[id];
      if(ab||heroFroleDesc(id)){
        const abEl=document.createElement("div");abEl.className="abBox";
        for(const tk of (ab?ab.trigs:[])){const ti=safeEntry(TRIG,tk,"TRIG",{ico:"?",n:"?",c:"#fff",d:""}),sp=document.createElement("span");sp.className="abTg";sp.style.borderColor=ti.c;sp.style.color=ti.c;sp.textContent=ti.ico+" "+ti.n;sp.title=ti.d;abEl.appendChild(sp)}
        abEl.append(document.createTextNode([ab?ab.desc:"",heroFroleDesc(id)].filter(Boolean).join(" ◆ ")));
        body.appendChild(abEl);
      }
    }else{
      const hint=document.createElement("div");hint.className="p";hint.style.color="#bba87a";hint.textContent=godsOpen?"Funda dois níveis 4 Lendários...":"🔒 Libera no Reino 6 (vença o chefe do Reino 5).";body.appendChild(hint);
    }
    row.append(g,body);list.appendChild(row);
  }
  const lg=document.createElement("div");lg.className="legend";
  for(const k in FX){const b=document.createElement("b");b.textContent=FX[k].n+": ";lg.append(b,FX[k].d+". ")}
  lg.appendChild(document.createElement("br"));
  const bt=document.createElement("b");bt.textContent="Gatilhos: ";lg.append(bt,Object.values(TRIG).map(x=>x.ico+" "+x.n+" ("+x.d+")").join(" · "));
  lg.appendChild(document.createElement("br"));
  const br2=document.createElement("b");br2.textContent="Reações (cd 1s): ";lg.append(br2,"VAPOR (fogo+gelo: 150% área) · PRAGA (veneno+fogo: espalha) · ESTILHAÇAR (gelo+stun raio: crítico ×2) · ECLIPSE (Lumen+Umbra: -30% armadura 4s) · PRISÃO (gelo+stun: 1,5s) · TORNADO DE FOGO (Levitar+fogo: coluna 120% + queimadura) · NEVASCA (Levitar+gelo: lentidão 60% em área) · MAGMA (Fratura+fogo: poça de lava 3s) · TEMPESTADE DE AREIA (Levitar+Fratura: cega 3s, "+Math.round(REACT_CFG2.areiaMiss*100)+"% de errar).");
  lg.appendChild(document.createElement("br"));
  const bl=document.createElement("b");bl.textContent="Linhagens (2/3/4 diferentes): ";lg.append(bl,LINEAGE_ORD.map(k=>LINEAGE_META[k].ico+" "+LINEAGE_META[k].n+": "+LINEAGE_META[k].d).join(" · "));
  list.appendChild(lg);$("grim").classList.add("on");
}
$("bGrim").onclick=()=>{$("pause").classList.remove("on");openGrim()};$("hGrim").onclick=openGrim;
$("bClose").onclick=()=>$("grim").classList.remove("on");
$("grim").onclick=e=>{if(e.target===$("grim"))$("grim").classList.remove("on")};
