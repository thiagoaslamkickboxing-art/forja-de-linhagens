// Forja de Linhagens — motor de destaque do tutorial e dos guias (COACH).
// Só interface: não lê nem muda P/G. Quem chama diz o alvo; o COACH recorta o fundo, aponta e explica.
//   COACH.show({title,text,target,target2,gesture,block,next,onNext,dots,pose})
//     target/target2: "#seletor" | ()=>Element | ()=>{left,top,width,height}  (target2 = destino do arrasto)
//     gesture: "tap" | "drag" | "none"   block: true = só o botão do balão recebe toque
//     next: texto do botão (null = sem botão, o passo avança pela ação do jogador)
//     hole: true = só o alvo e o balão recebem toque   skip: função do botão Pular (null = sem botão)
//   COACH.hide()  COACH.isOn()  COACH.say(fala)  COACH.stopVoice()
// A posição é recalculada a cada quadro enquanto o destaque está visível (tela girada, barra do navegador,
// herói que se move...). Se o alvo some por mais de ~1 s, o balão fica no centro sem recorte e avisa uma vez.
(function () {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  const PAD = 6, GAP = 12, TOP_RESERVE = 44;
  let el = null, cur = null, raf = 0, shown = null, lostFrames = 0, warned = {}, dragT0 = 0, onNextCb = null;

  function warnOnce(k, msg) { if (warned[k]) return; warned[k] = 1; try { console.warn("[coach] " + msg); } catch (e) {} }
  function reduced() {
    try {
      if (document.body.classList.contains("fx-low")) return true;
      return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    } catch (e) { return false; }
  }

  function build() {
    if (el) return el;
    const root = document.createElement("div");
    root.id = "coach"; root.setAttribute("aria-live", "polite");
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "coDim"); svg.setAttribute("aria-hidden", "true");
    svg.innerHTML = '<defs><mask id="coMask" maskUnits="userSpaceOnUse"><rect class="coFull" x="0" y="0" width="100%" height="100%" fill="#fff"/>' +
      '<rect class="coH1" rx="12" fill="#000"/><rect class="coH2" rx="12" fill="#000"/></mask></defs>' +
      '<rect class="coShade" x="0" y="0" width="100%" height="100%" mask="url(#coMask)"/>' +
      '<line class="coPath" stroke-linecap="round"/>';
    const r1 = document.createElement("div"); r1.className = "coRing";
    const r2 = document.createElement("div"); r2.className = "coRing two";
    const hand = document.createElement("div"); hand.className = "coHand"; hand.textContent = "👆";
    const bub = document.createElement("div"); bub.className = "coBub";
    bub.innerHTML = '<div class="coArrow"></div><div class="coPort" aria-hidden="true"><img alt="" decoding="async" hidden><span>☄</span></div>' +
      '<div class="coBody"><div class="coTitle"></div><div class="coTxt"></div>' +
      '<div class="coFoot"><div class="coDots"></div><button type="button" class="coSkip" hidden>Pular</button><button type="button" class="btn go coNext">Entendi ▸</button></div></div>';
    // 4 faixas em volta do alvo (passo hole): seguram os toques fora dele
    const blk = [0, 1, 2, 3].map(() => { const d = document.createElement("div"); d.className = "coBlk"; return d; });
    root.append(svg, ...blk, r1, r2, hand, bub);
    document.body.appendChild(root);
    const q = s => root.querySelector(s);
    el = { root, svg, blk, skip: q(".coSkip"), r1, r2, hand, bub, h1: q(".coH1"), h2: q(".coH2"), path: q(".coPath"), arrow: q(".coArrow"),
      title: q(".coTitle"), txt: q(".coTxt"), dots: q(".coDots"), next: q(".coNext"), port: q(".coPort img"), portFb: q(".coPort span") };
    // retrato do narrador: sem o arquivo, fica o ☄
    el.port.addEventListener("error", () => { el.port.hidden = true; el.portFb.hidden = false; warnOnce("port", "retrato ausente: " + el.port.getAttribute("src")); });
    el.next.addEventListener("click", ev => {
      ev.stopPropagation();
      const cb = onNextCb; if (cb) { try { cb(); } catch (e) { warnOnce("next", "erro no botão: " + e); } }
    });
    el.skip.addEventListener("click", ev => {
      ev.stopPropagation();
      const cb = cur && cur.skip; if (cb) { try { cb(); } catch (e) { warnOnce("skip", "erro ao pular: " + e); } }
    });
    // Toque fora do balão em passo bloqueado: não deixa passar para o jogo
    root.addEventListener("pointerdown", ev => { if (cur && cur.block && !el.bub.contains(ev.target)) ev.stopPropagation(); }, true);
    return el;
  }

  // Margens seguras (entalhe, barra de status, barra de gestos)
  let safe = { t: 0, r: 0, b: 0, l: 0 }, safeAt = 0;
  function readSafe() {
    const now = performance.now(); if (now - safeAt < 1000) return safe; safeAt = now;
    try {
      const p = document.createElement("div");
      p.style.cssText = "position:fixed;left:0;top:0;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)";
      document.body.appendChild(p);
      const cs = getComputedStyle(p);
      safe = { t: parseFloat(cs.paddingTop) || 0, r: parseFloat(cs.paddingRight) || 0, b: parseFloat(cs.paddingBottom) || 0, l: parseFloat(cs.paddingLeft) || 0 };
      p.remove();
    } catch (e) {}
    return safe;
  }

  function resolve(t) {
    if (!t) return null;
    let v = null;
    try {
      if (typeof t === "string") v = document.querySelector(t);
      else if (typeof t === "function") v = t();
      else v = t;
    } catch (e) { warnOnce("res", "alvo com erro: " + e); return null; }
    if (!v) return null;
    if (v.getBoundingClientRect) {
      if (!v.isConnected || v.offsetParent === null && getComputedStyle(v).position !== "fixed") return null;
      const r = v.getBoundingClientRect();
      return r.width > 0 && r.height > 0 ? { left: r.left, top: r.top, width: r.width, height: r.height } : null;
    }
    return (v.width > 0 && v.height > 0) ? v : null;
  }

  function padRect(r) { return { left: r.left - PAD, top: r.top - PAD, width: r.width + PAD * 2, height: r.height + PAD * 2 }; }
  function lerpRect(a, b, k) {
    if (!a) return { ...b };
    return { left: a.left + (b.left - a.left) * k, top: a.top + (b.top - a.top) * k, width: a.width + (b.width - a.width) * k, height: a.height + (b.height - a.height) * k };
  }
  function setRect(node, r) {
    if (!r) { node.setAttribute("width", 0); node.setAttribute("height", 0); return; }
    node.setAttribute("x", r.left); node.setAttribute("y", r.top); node.setAttribute("width", r.width); node.setAttribute("height", r.height);
  }
  function setBox(div, r) {
    if (!r) { div.style.display = "none"; return; }
    div.style.display = "block";
    div.style.transform = "translate(" + r.left + "px," + r.top + "px)";
    div.style.width = r.width + "px"; div.style.height = r.height + "px";
  }
  const cx = r => r.left + r.width / 2, cy = r => r.top + r.height / 2;

  function placeBlk(r) {
    const vw = window.innerWidth, vh = window.innerHeight;
    const L = r && [[0, 0, vw, r.top], [0, r.top + r.height, vw, vh - r.top - r.height], [0, r.top, r.left, r.height], [r.left + r.width, r.top, vw - r.left - r.width, r.height]];
    el.blk.forEach((d, i) => {
      if (!L || L[i][2] <= 0 || L[i][3] <= 0) { d.style.display = "none"; return; }
      d.style.cssText = "display:block;left:" + L[i][0] + "px;top:" + L[i][1] + "px;width:" + L[i][2] + "px;height:" + L[i][3] + "px";
    });
  }
  function placeBubble(r1, r2) {
    const vw = window.innerWidth, vh = window.innerHeight, s = readSafe();
    const b = el.bub, bw = b.offsetWidth, bh = b.offsetHeight;
    const minT = s.t + TOP_RESERVE, maxB = vh - s.b - 8;
    let left = Math.round((vw - bw) / 2), top, arrowDir = "";
    if (!r1) {
      top = Math.max(minT, Math.round(vh * 0.3 - bh / 2));
    } else {
      // área ocupada pelos alvos (com o espaço da mão abaixo do alvo)
      let t0 = r1.top, t1 = r1.top + r1.height;
      if (r2) { t0 = Math.min(t0, r2.top); t1 = Math.max(t1, r2.top + r2.height); }
      const handRoom = 40;
      const spaceAbove = t0 - minT, spaceBelow = maxB - (t1 + handRoom);
      if (spaceBelow >= bh + GAP || spaceBelow >= spaceAbove) {
        top = Math.min(maxB - bh, t1 + handRoom + GAP); arrowDir = "up";
        if (top < t1) top = Math.max(minT, maxB - bh), arrowDir = "";
      } else {
        top = Math.max(minT, t0 - GAP - bh); arrowDir = "down";
        if (top + bh > t0) top = minT, arrowDir = "";
      }
    }
    left = Math.max(s.l + 8, Math.min(vw - s.r - 8 - bw, left));
    b.style.transform = "translate(" + left + "px," + Math.round(top) + "px)";
    // setinha aponta para o centro do alvo principal
    if (arrowDir && r1) {
      const ax = Math.max(22, Math.min(bw - 22, cx(r1) - left));
      el.arrow.className = "coArrow " + arrowDir;
      el.arrow.style.left = ax + "px";
    } else el.arrow.className = "coArrow";
  }

  function placeHand(r1, r2, t) {
    const h = el.hand, g = cur.gesture || "none";
    if (!r1 || g === "none") { h.style.display = "none"; el.path.style.display = "none"; return; }
    h.style.display = "block";
    if (g === "drag" && r2) {
      const ax = cx(r1), ay = cy(r1), bx = cx(r2), by = cy(r2);
      el.path.style.display = "";
      el.path.setAttribute("x1", ax); el.path.setAttribute("y1", ay); el.path.setAttribute("x2", bx); el.path.setAttribute("y2", by);
      let k = 0.15;
      if (!reduced()) { const p = ((t - dragT0) / 1700) % 1; k = p < 0.15 ? 0 : p > 0.8 ? 1 : (p - 0.15) / 0.65; k = k * k * (3 - 2 * k); }
      h.style.transform = "translate(" + (ax + (bx - ax) * k - 10) + "px," + (ay + (by - ay) * k + 4) + "px)";
      h.classList.toggle("press", k > 0 && k < 1);
      h.classList.remove("tap");
    } else {
      el.path.style.display = "none";
      // mão no canto inferior direito do alvo: aponta sem cobrir o texto do botão
      const vw = window.innerWidth, vh = window.innerHeight;
      let x = r1.left + r1.width * 0.78, y = r1.top + r1.height * 0.62;
      x = Math.min(vw - 34, Math.max(4, x)); y = Math.min(vh - 40, Math.max(4, y));
      h.style.transform = "translate(" + x + "px," + y + "px)";
      h.classList.add("tap"); h.classList.remove("press");
    }
  }

  function frame(t) {
    raf = 0;
    if (!cur || !el) return;
    try {
      const a = resolve(cur.target), b = resolve(cur.target2);
      if (cur.target && !a) { lostFrames++; if (lostFrames === 60) warnOnce("lost:" + String(cur.title), "alvo não encontrado: " + (cur.title || "")); }
      else lostFrames = 0;
      const ta = a ? padRect(a) : null, tb = (a && b) ? padRect(b) : null;
      const k = reduced() ? 1 : 0.35;
      // mantém o último retângulo por até ~1 s se o alvo piscar (animação, troca de quadro)
      if (ta) shown.a = lerpRect(shown.a, ta, k); else if (lostFrames > 60) shown.a = null;
      if (tb) shown.b = lerpRect(shown.b, tb, k); else if (!ta || lostFrames > 60) shown.b = null;
      setRect(el.h1, shown.a); setRect(el.h2, shown.b);
      setBox(el.r1, shown.a); setBox(el.r2, shown.b);
      placeBlk(cur.hole && a ? ta : null);
      placeHand(shown.a, shown.b, t);
      placeBubble(shown.a, shown.b);
    } catch (e) { warnOnce("frame", "erro ao posicionar: " + e); }
    raf = requestAnimationFrame(frame);
  }

  // Voz do narrador (public/audio/tutorial/<id>.mp3, pacote Essencial). Respeita o som desligado e o volume
  // de efeitos; abaixa a música enquanto fala. Uma fala nova corta a anterior; a mesma fala não repete.
  // Toca pelo Web Audio (mesma saída da música e dos efeitos: no app Android é o caminho garantido e pausa
  // junto com o app). Sem AudioContext rodando, ou se o arquivo não decodificar, cai no <audio> comum.
  let voiceEl = null, voiceSrc = null, voiceId = "", voiceDuck = false, voiceSeq = 0;
  function voiceStop() {
    voiceSeq++; // invalida carregamentos e avisos atrasados da fala anterior
    if (voiceSrc) { const s = voiceSrc; voiceSrc = null; try { s.onended = null; s.stop(); s.disconnect(); } catch (e) {} }
    if (voiceEl) { const e = voiceEl; voiceEl = null; try { e.pause(); e.removeAttribute("src"); e.load(); } catch (x) {} }
    if (voiceDuck) {
      voiceDuck = false;
      // não devolve a música se um vídeo ou a tela do Deus estiver abaixando também
      const busy = ["godVidOv", "godReveal", "introVidOv"].some(id => { const e = document.getElementById(id); return e && e.classList.contains("on"); });
      if (!busy && typeof duckMusic === "function") try { duckMusic(false); } catch (e) {}
    }
  }
  function voiceVol() {
    let vol = 1;
    try { if (typeof getCfg === "function") vol = Math.max(0, Math.min(1, Number(getCfg().sfxVol))); } catch (e) {}
    return vol;
  }
  function voiceDuckOn() { if (typeof duckMusic === "function") try { duckMusic(true); voiceDuck = true; } catch (e) {} }
  // AudioContext rodando (espera até 600 ms para ele acordar) ou null
  function voiceCtx() {
    const A = window.AUDIO, c = A && A.getContext && A.getContext();
    if (!c || !A.getBus("master")) return Promise.resolve(null);
    if (c.state === "running") return Promise.resolve(c);
    return Promise.race([c.resume().catch(() => {}), new Promise(r => setTimeout(r, 600))]).then(() => c.state === "running" ? c : null);
  }
  function voiceElPlay(id, url, seq) {
    const e = new Audio(); voiceEl = e; e.preload = "auto";
    const fail = m => { if (seq !== voiceSeq) return; warnOnce("voz:" + id, "fala não tocou (" + id + "): " + m); voiceStop(); };
    e.addEventListener("ended", () => { if (seq === voiceSeq) voiceStop(); });
    e.addEventListener("error", () => fail("arquivo ausente ou ilegível"));
    e.src = url; e.volume = Math.min(1, voiceVol() * 1.15);
    voiceDuckOn();
    const p = e.play(); if (p && p.catch) p.catch(x => fail(x));
  }
  function voicePlay(id) {
    if (!id || id === voiceId) return;
    voiceStop();
    voiceId = id;
    try {
      if (typeof muted !== "undefined" && muted) return;
      if (!(voiceVol() > 0)) return;
      const seq = voiceSeq, url = "audio/tutorial/" + id + ".mp3";
      voiceCtx().then(c => {
        if (seq !== voiceSeq) return;
        if (!c) { voiceElPlay(id, url, seq); return; }
        return fetch(url).then(r => r.ok ? r.arrayBuffer() : Promise.reject("HTTP " + r.status)).then(ab => c.decodeAudioData(ab)).then(buf => {
          if (seq !== voiceSeq || (typeof muted !== "undefined" && muted)) return;
          const s = c.createBufferSource(), g = c.createGain();
          s.buffer = buf; g.gain.value = voiceVol() * 1.15;
          s.connect(g); g.connect(window.AUDIO.getBus("master"));
          s.onended = () => { if (seq === voiceSeq) voiceStop(); };
          voiceSrc = s; voiceDuckOn(); s.start();
        });
      }).catch(e => {
        if (seq !== voiceSeq) return;
        warnOnce("vozwa:" + id, "fala pelo Web Audio falhou (" + id + "): " + e + "; usando <audio>");
        voiceElPlay(id, url, seq);
      });
    } catch (e) { warnOnce("voz", "erro na fala: " + e); }
  }

  function show(step) {
    build();
    const wasOn = !!cur, oldKey = cur ? cur.title + cur.text : "";
    cur = step || {};
    // som curto a cada balão novo
    if (oldKey !== cur.title + cur.text) try { if (typeof sfx === "function") sfx("click"); } catch (e) {}
    // retrato: pose do narrador (public/img/narr/narr_brasa_<pose>.webp)
    const pose = cur.pose || "neutro", psrc = "img/narr/narr_brasa_" + pose + ".webp";
    if (el.port.getAttribute("src") !== psrc) { el.port.hidden = false; el.portFb.hidden = true; el.port.setAttribute("src", psrc); }
    if (cur.voice) voicePlay(cur.voice);
    shown = { a: wasOn && shown ? shown.a : null, b: null }; lostFrames = 0; dragT0 = performance.now(); // o quadro desliza do alvo anterior para o novo
    onNextCb = cur.onNext || null;
    el.title.textContent = cur.title || "";
    el.title.hidden = !cur.title;
    el.txt.textContent = cur.text || "";
    el.next.hidden = !cur.next;
    if (cur.next) el.next.textContent = cur.next;
    el.skip.hidden = !cur.skip;
    el.dots.textContent = "";
    if (cur.dots && cur.dots.n > 1) for (let i = 0; i < cur.dots.n; i++) {
      const d = document.createElement("i"); if (i < cur.dots.i) d.className = "done"; else if (i === cur.dots.i) d.className = "now"; el.dots.appendChild(d);
    }
    el.root.classList.toggle("block", !!cur.block);
    el.root.classList.toggle("free", !cur.block);
    el.root.classList.add("on");
    el.bub.classList.remove("in"); void el.bub.offsetWidth; el.bub.classList.add("in");
    if (!raf) raf = requestAnimationFrame(frame);
  }

  function hide() {
    cur = null; onNextCb = null;
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    if (el) el.root.classList.remove("on", "block", "free");
  }

  // stopVoice: fim/pulo do tutorial (a fala em curso para e a música volta)
  window.COACH = { show, hide, isOn: () => !!cur, say: voicePlay, stopVoice: () => { voiceStop(); voiceId = ""; } };
})();
