// Forja de Linhagens — Batalha tutorial roteirizada (9 passos; docs/PLANO_TUTORIAL.md, Etapa 2)
// O jogador joga de verdade: invoca, posiciona, vence uma onda, funde, usa o Arquiteto contra inimigos à vista
// e vê a prévia de um Deus. O destaque é o COACH (src/services/coach.js); o campo é preparado por
// src/ui/tutorial-setup.js (bridge). Reações, Auras e armadilhas viram dicas nas fases (Etapa 4).
(function () {
  "use strict";

  const DECK = ["druida", "domadora", "ent", "cleriga", "novica", "paladino"];
  // Fila determinística de invocações do tutorial
  const SUMMON_SEQ = ["domadora", "cleriga", "druida", "novica", "ent", "paladino"];
  const WAVE_SAFETY_MS = 25000; // se a onda não acabar (herói fraco, bug), o roteiro limpa o campo e segue

  let api = null;
  let active = false;
  let stepIdx = 0;
  let summonCount = 0;
  let waitTimer = 0;
  let aimWatch = 0, lastAim = false;
  let waiting = ""; // "wave4" | "wave7" | "god": esperando o jogo, sem balão

  // target/target2: "#seletor" do HUD ou nome de área do campo (tutorial-setup.js → getRect)
  const STEPS = [
    { id: 1, title: "A Cidadela da Partilha", action: "ack", target: "lanes",
      text: "A horda marcha sobre a Cidadela da Partilha. Se um inimigo tocar a muralha, perdemos vidas. Seus heróis defendem as 5 trilhas." },
    { id: 2, title: "Invocar heróis", action: "summon", target: "#bSummon",
      text: "Toque em Invocar. Cada herói custa Essência e nasce numa casa livre." },
    { id: 3, title: "Posicione a tropa", action: "move", target: "moveUnit", target2: "moveFront",
      text: "Na preparação você reorganiza o exército. Arraste este herói para a fileira da frente." },
    { id: 4, title: "Iniciar a onda", action: "wave", target: "#prepStart",
      text: "Pronto? Toque em Iniciar onda. Nas fases, começar antes do tempo rende Essência extra." },
    { id: 5, title: "Fusão", action: "fuse2", target: "fuseA2", target2: "fuseB2",
      text: "Arraste um herói sobre outro do mesmo nível. Escolas diferentes criam linhagens novas, e a raridade é sorteada." },
    { id: 6, title: "Linhagens", action: "ack", target: "#linBar",
      text: "Cada herói tem linhagens. Com 2, 3 ou 4 da mesma linhagem em campo, todos eles ficam mais fortes." },
    { id: 7, title: "Seu Arquiteto", action: "meteor", target: "#bSpell",
      text: "Abater inimigos enche a carga do Arquiteto. A dele já está cheia: toque no botão do Meteoro.",
      aimTitle: "Escolha o alvo", aimTarget: "enemies",
      aimText: "Agora toque nos inimigos marcados para o Meteoro cair sobre eles." },
    { id: 8, title: "Prévia: Fusão Divina", action: "fuse5", target: "fuseGodA", target2: "fuseGodB",
      text: "Veja aonde a forja leva: dois Nível 4 Lendários da dupla certa despertam um Deus. Arraste um sobre o outro." },
    { id: 9, title: "Uma promessa", action: "final", target: "godUnit",
      text: "Isto foi só uma prévia: os Deuses despertam a partir do Reino 6. Agora forje o seu próprio caminho!" }
  ];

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

  function tgt(t) {
    if (!t) return null;
    if (t.startsWith("#")) return t;
    return () => (api && api.getRect ? api.getRect(t) : null);
  }
  const isAim = () => !!(api && api.isAim && api.isAim());

  function renderStep() {
    if (!active || waiting) return;
    const st = STEPS[stepIdx];
    if (!st) { finishTutorial(false); return; }
    if (!window.COACH) return;
    const aim = st.aimTarget && isAim();
    const ack = st.action === "ack" || st.action === "final";
    window.COACH.show({
      title: aim ? st.aimTitle : st.title,
      text: aim ? st.aimText : st.text,
      target: tgt(aim ? st.aimTarget : st.target),
      target2: tgt(st.target2),
      gesture: ack ? "none" : st.target2 ? "drag" : "tap",
      block: ack,
      next: st.action === "ack" ? "Entendi ▸" : st.action === "final" ? "Continuar ▸" : null,
      onNext: () => { if (window.TUT) window.TUT.onAck(); },
      dots: { i: stepIdx, n: STEPS.length }
    });
  }

  function hideCoach() { if (window.COACH) window.COACH.hide(); }
  function clearTimers() { clearTimeout(waitTimer); waitTimer = 0; clearInterval(aimWatch); aimWatch = 0; }

  function setupStep(idx) {
    clearTimers();
    waiting = "";
    stepIdx = idx;
    if (!active || !api) return;
    const st = STEPS[stepIdx];
    if (!st) { finishTutorial(false); return; }
    try { api.prepareStep(st.id); } catch (e) { try { console.warn("[tutorial] preparo do passo " + st.id + " falhou", e); } catch (e2) {} }
    renderStep();
    // Passo do Arquiteto: o balão muda quando o jogador entra no modo de mira (e volta se ele cancelar)
    if (st.aimTarget) {
      lastAim = isAim();
      aimWatch = setInterval(() => { const a = isAim(); if (a !== lastAim) { lastAim = a; renderStep(); } }, 120);
    }
  }

  function advance(delay) {
    if (!active) return;
    clearTimers();
    const go = () => { if (!active) return; if (stepIdx + 1 >= STEPS.length) finishTutorial(false); else setupStep(stepIdx + 1); };
    if (delay) waitTimer = setTimeout(go, delay); else go();
  }

  // Espera a onda acabar sem balão; se passar do tempo, o roteiro limpa o campo
  function waitWave(tag) {
    waiting = tag;
    hideCoach();
    clearTimeout(waitTimer);
    waitTimer = setTimeout(() => { if (active && waiting === tag && api && api.forceClear) api.forceClear(); }, WAVE_SAFETY_MS);
  }

  function finishTutorial(skipped) {
    if (!active) return;
    active = false;
    waiting = "";
    clearTimers();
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
      summonCount = 0;
      setupStep(0);
    },
    stop() {
      active = false;
      waiting = "";
      clearTimers();
      hideCoach();
      if (api && api.release) api.release();
    },
    skip() {
      finishTutorial(true);
    },
    onAck() {
      if (!active || waiting) return;
      const st = STEPS[stepIdx];
      if (st && (st.action === "ack" || st.action === "final")) advance();
    },
    onAction(ev, payload) {
      if (!active) return;
      const st = STEPS[stepIdx];
      if (!st) return;
      if (ev === "summon" && st.action === "summon") advance(220);
      else if (ev === "move" && st.action === "move") advance(220);
      else if (ev === "wave" && st.action === "wave") waitWave("wave4");
      else if (ev === "waveClear" && (waiting === "wave4" || waiting === "wave7")) { waiting = ""; advance(600); }
      else if (ev === "fuse" && st.action === "fuse2" && payload && payload.tier >= 2) advance(1100); // deixa ver a faixa da raridade
      else if (ev === "meteor" && st.action === "meteor") {
        clearInterval(aimWatch); aimWatch = 0;
        waitWave("wave7");
        // o Meteoro caiu: os sobreviventes avançam numa onda de verdade
        setTimeout(() => { if (active && waiting === "wave7" && api && api.releaseWave) api.releaseWave(); }, 700);
      }
      else if (ev === "fuse" && st.action === "fuse5" && payload && payload.divine) {
        // vídeo do Deus → tela do Deus → "Continuar" (godShown) → passo final
        waiting = "god";
        hideCoach();
        clearTimeout(waitTimer);
        waitTimer = setTimeout(() => { if (active && waiting === "god") window.TUT.onAction("godShown"); }, 60000);
      }
      else if (ev === "godShown" && waiting === "god") {
        waiting = "";
        if (api && api.godAftermath) api.godAftermath();
        advance(900);
      }
    },
    reposition() {} // o COACH já reposiciona a cada quadro
  };
})();
