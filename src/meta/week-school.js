/* ================= Escola da Semana ================= */
// Toda segunda-feira o jogo sorteia uma escola liberada. Os heróis dessa escola (base e fundidos) causam +WEEK_SCH.dmg
// de dano e regeneram WEEK_SCH.regen da vida por segundo (fora do tutorial). A Missão da Escola pede WEEK_SCH.winsGoal
// vitórias com pelo menos WEEK_SCH.minDeck heróis dela no deck e paga um Baú da Escola daquela escola.
// Sem campo novo no save: a escola sai de weekId() e do conjunto de escolas liberadas; o progresso fica em P.wq.prog["sw_<escola>"].
const WS_ORDER=["F","G","L","N","R","S","T","W"];
let wsMemo={k:"",s:null,t:-1e9};
function weekSchoolReset(){wsMemo={k:"",s:null,t:-1e9}}
// P.devSeed (código de desenvolvedor) desloca a semente: a escola muda como se fosse outra semana.
function weekSchool(){
  const now=(typeof performance!=="undefined"&&performance.now)?performance.now():Date.now();
  if(now-wsMemo.t<2000)return wsMemo.s;
  let s=null;
  try{
    const ds=Math.max(0,Math.floor(Number(P.devSeed)||0)),wk=weekId()+ds*1000003,sch=[...unlockedSchools()].sort(),key=wk+"|"+sch.join("");
    if(key===wsMemo.k){wsMemo.t=now;return wsMemo.s}
    if(sch.length){
      const pick=WS_ORDER[Math.floor(rng(wk*7+11)()*WS_ORDER.length)];
      s=sch.includes(pick)?pick:sch[Math.floor(rng(wk*13+5)()*sch.length)];
    }
    wsMemo={k:key,s,t:now};
  }catch(e){if(!wsMemo.warned){wsMemo.warned=1;console.warn("weekSchool",e)}s=null}
  return s;
}
function weekSchoolOn(){return !(G&&G.ph&&G.ph.mode==="tutorial")}
function weekSchoolDmgMul(s){return(s&&weekSchoolOn()&&s===weekSchool())?1+WEEK_SCH.dmg:1}
function weekSchoolDeckCount(deck){const s=weekSchool();return s?(deck||[]).filter(id=>C[id]&&C[id].s===s).length:0}
function weekSchoolProg(){const s=weekSchool();return s?Math.min(WEEK_SCH.winsGoal,(weeklyQuests().prog["sw_"+s]||0)):0}
function trackWeekSchoolWin(){
  const s=weekSchool();if(!s)return;
  const dk=(G&&G.deck&&G.deck.length)?G.deck:P.deck;
  if(weekSchoolDeckCount(dk)>=WEEK_SCH.minDeck)track("sw_"+s);
}
function weekSchoolBonusText(){const s=weekSchool();return s?"Heróis de "+SCH[s].n+" causam +"+Math.round(WEEK_SCH.dmg*100)+"% de dano e regeneram "+(WEEK_SCH.regen*100).toLocaleString("pt-BR")+"% da vida por segundo.":""}
