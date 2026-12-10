// Forja de Linhagens — Batalha Tutorial Roteirizada (13 passos determinísticos)
(function () {
  "use strict";

  const DECK = ["druida", "domadora", "ent", "cleriga", "novica", "paladino"];
  // Fila determinística de invocações do tutorial
  const SUMMON_SEQ = ["domadora", "cleriga", "druida", "novica", "ent", "paladino"];

  let api = null;
  let active = false;
  let stepIdx = 0; // 0..12 (13 passos)
  let summonCount = 0;
  let waitTimer = 0;

  const STEPS = [
    {
      id: 1, title: "1/13 · A Cidadela da Partilha",
      text: "A horda avança sobre a Cidadela da Partilha. Se chegar à muralha, você perde vidas.",
      action: "ack", target: "lanes"
    },
    {
      id: 2, title: "2/13 · Invocar Heróis",
      text: "Toque em Invocar. Cada herói custa essência.",
      action: "summon", target: "#bSummon"
    },
    {
      id: 3, title: "3/13 · Preparação",
      text: "Entre as ondas você pode reorganizar o exército. Arraste este herói para a frente.",
      action: "move", target: "moveUnit", target2: "moveFront"
    },
    {
      id: 4, title: "4/13 · Iniciar Onda",
      text: "Pronto? Toque em Iniciar onda. Começar antes rende essência.",
      action: "wave", target: "#prepStart"
    },
    {
      id: 5, title: "5/13 · Fusão Nível 2",
      text: "Arraste um herói sobre outro do MESMO nível para fundir. Escolas diferentes criam linhagens novas!",
      action: "fuse2", target: "fuseA2", target2: "fuseB2"
    },
    {
      id: 6, title: "6/13 · Raridade",
      text: "A raridade da fusão é sorteada. Iguais nunca caem de raridade.",
      action: "ack", target: "fusedUnit"
    },
    {
      id: 7, title: "7/13 · Linhagens",
      text: "Heróis da mesma linhagem ficam mais fortes juntos.",
      action: "ack", target: "#linBar"
    },
    {
      id: 8, title: "8/13 · Reações Elementais",
      text: "Status combinados geram reações, como Vapor.",
      action: "ack", target: "lanes"
    },
    {
      id: 9, title: "9/13 · Habilidades",
      text: "Suportes fortalecem vizinhos com Auras, e Armadilheiros plantam emboscadas no caminho.",
      action: "ack", target: "board"
    },
    {
      id: 10, title: "10/13 · Arquiteto",
      text: "Abates enchem a carga do seu Arquiteto. Toque no botão dele (Meteoro) e escolha onde cair — \"A forja acorda!\"",
      action: "meteor", target: "#bSpell"
    },
    {
      id: 11, title: "11/13 · Fusões 3 e 4",
      text: "Funda dois Nível 2 para criar um Nível 3, e dois Nível 3 para um Nível 4 — a força cresce a cada geração!",
      action: "fuse4", target: "fuseHighA", target2: "fuseHighB"
    },
    {
      id: 12, title: "12/13 · Fusão Divina",
      text: "Arraste os dois Nível 4 Lendários um sobre o outro para despertar um DEUS!",
      action: "fuse5", target: "fuseGodA", target2: "fuseGodB"
    },
    {
      id: 13, title: "13/13 · O Despertar",
      text: "Dois níveis 4 Lendários despertam um DEUS. A Cidadela da Partilha resistiu — mas outros aguardam para serem descobertos.",
      action: "final", target: "board"
    }
  ];

  function $(id) { return document.getElementById(id); }

  function makeStage() {
    return {
      mode: "tutorial",
      r: 0, s: 1, hard: false, endless: false,
      key: "c_tutorial",
      n: "Tutorial · Clareira",
      rn: "Clareira dos Vaga-lumes",
      th: "forest",
      type: "normal",
      waves: 3,
      factor: 0.32,
      hpFactor: 0.32,
      affix: null, chal: null, star3: null,
      deck: [...DECK],
      fixedLv: 2,
      startGold: 120,
      allowFuse: 5,
      seed: 1337
    };
  }

  // Alvo do COACH: "#seletor" (elemento do HUD) ou nome de área do campo (tutorial-setup.js → getRect)
  function tgt(t) {
    if (!t) return null;
    if (t.startsWith("#")) return t;
    return () => (api && api.getRect ? api.getRect(t) : null);
  }

  function renderStep() {
    if (!active) return;
    const st = STEPS[stepIdx];
    if (!st) { finishTutorial(false); return; }
    if (!window.COACH) return;
    const isAck = st.action === "ack" || st.action === "final";
    const drag = !!st.target2;
    // Título sem o "n/13": o progresso vai nos pontos do balão
    const title = String(st.title).replace(/^\d+\/\d+\s*·\s*/, "");
    window.COACH.show({
      title, text: st.text,
      target: tgt(st.target), target2: tgt(st.target2),
      gesture: isAck ? "none" : drag ? "drag" : "tap",
      block: isAck,
      next: st.action === "ack" ? "Entendi ▸" : null,
      onNext: () => { if (window.TUT) window.TUT.onAck(); },
      dots: { i: stepIdx, n: STEPS.length }
    });
  }

  function hideCoach() { if (window.COACH) window.COACH.hide(); }

  function setupStep(idx) {
    stepIdx = idx;
    if (!active || !api) return;
    const st = STEPS[stepIdx];
    if (!st) { finishTutorial(false); return; }
    api.prepareStep(st.id);
    renderStep();
  }

  function advance() {
    if (!active) return;
    clearTimeout(waitTimer);
    if (stepIdx + 1 >= STEPS.length) {
      finishTutorial(false);
    } else {
      setupStep(stepIdx + 1);
    }
  }

  function finishTutorial(skipped) {
    if (!active) return;
    active = false;
    clearTimeout(waitTimer);
    hideCoach();
    if (api) api.onComplete(skipped);
  }

  window.TUT = {
    DECK,
    makeStage,
    isActive: () => active,
    currentStep: () => (active && STEPS[stepIdx] ? STEPS[stepIdx].id : 0),
    nextSummonId() {
      const id = SUMMON_SEQ[summonCount % SUMMON_SEQ.length];
      summonCount++;
      return id;
    },
    start(bridge) {
      api = bridge;
      active = true;
      stepIdx = 0;
      summonCount = 0;
      clearTimeout(waitTimer);
      setupStep(0);
    },
    stop() {
      active = false;
      clearTimeout(waitTimer);
      hideCoach();
    },
    skip() {
      finishTutorial(true);
    },
    onAck() {
      if (!active) return;
      const st = STEPS[stepIdx];
      if (st && st.action === "ack") advance();
    },
    onAction(ev, payload) {
      if (!active) return;
      const st = STEPS[stepIdx];
      if (!st) return;
      if (ev === "summon" && st.action === "summon") {
        setTimeout(advance, 220);
      } else if (ev === "move" && st.action === "move") {
        setTimeout(advance, 220);
      } else if (ev === "wave" && st.action === "wave") {
        // Espera a onda 1 terminar (ou 3.5 s) para ensinar fusão
        hideCoach();
        waitTimer = setTimeout(() => { if (active && STEPS[stepIdx].id === 4) advance(); }, 4200);
      } else if (ev === "waveClear" && st.id === 4) {
        clearTimeout(waitTimer);
        advance();
      } else if (ev === "fuse" && st.action === "fuse2" && payload && payload.tier >= 2) {
        setTimeout(advance, 350);
      } else if (ev === "meteor" && st.action === "meteor") {
        setTimeout(advance, 850);
      } else if (ev === "fuse" && st.action === "fuse4" && payload) {
        if (payload.tier >= 4) {
          setTimeout(advance, 450);
        } else if (payload.tier === 3) {
          // Já criou o Nível 3; prepara um segundo Nível 3 ao lado para o jogador fundir no Nível 4!
          if (api && api.giveSecondT3) api.giveSecondT3();
          renderStep();
        }
      } else if (ev === "fuse" && st.action === "fuse5" && payload && payload.divine) {
        // Avança para o passo 13 (texto do Deus + limpeza da onda final)
        setupStep(12);
        waitTimer = setTimeout(() => {
          if (active && STEPS[stepIdx] && STEPS[stepIdx].id === 13) finishTutorial(false);
        }, 4200);
      }
    },
    reposition() {} // o COACH já reposiciona a cada quadro
  };
})();
