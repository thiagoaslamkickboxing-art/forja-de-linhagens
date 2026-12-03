# Etapa 7: ícones soltos e home com ilhas dos reinos

**Quem executa:** Antigravity, numa branch nova `visual-etapa7`, criada a partir da `main` depois do merge da Etapa 6.
**Pré-requisito:** as Etapas 1–6 já estão na `main`. O save v8 e o Passe foram testados em 03/12/2026: migração v7, teto diário, compra, resgate duplo, mesclagem e virada de temporada estão OK.

## Objetivo

1. Nenhum ícone fica dentro de caixa, quadrado ou pílula. O ícone aparece solto, grande, com brilho e sombra.
2. A home mostra o reino atual como uma **ilha flutuante**. Tocar na ilha abre o mapa de fases. O JOGAR joga a próxima fase direto.
3. Os demais elementos do menu ganham uma linguagem única (botões, títulos, contadores), sempre com a identidade da Forja: pedra escura, bronze, brasa e ouro derretido.

**Proibido:** copiar a aparência de outro jogo (padrão de losangos azuis, escudo com coroa, cartões em formato de ingresso, paleta azul e amarela). O que vale das referências são só os princípios de interface listados aqui.

---

## 7A. Ícones soltos (só CSS e HTML, sem lógica)

| Onde | Arquivo | Como fica |
|---|---|---|
| Topo: ☰, ⚙ e som | `index.html` (`#home .top`), `theme.css` | Sem fundo e sem borda. Ícone com 32–36 px e `filter: drop-shadow(0 2px 0 #000) drop-shadow(0 0 6px rgba(255,184,61,.35))`. Área de toque invisível de 44 px. Ao tocar: `scale(1.1)` e brilho maior. |
| Topo: moedas e gemas | idem | O ícone (`ico_moeda`/`ico_gema`, 34 px) sobrepõe a ponta esquerda de uma barra fina (altura 22 px, `rgba(0,0,0,.45)`, borda de 1 px de bronze a 40%). O número fica dentro da barra, em branco com contorno escuro. Some o SVG da gema embutido no HTML. |
| Botão "Códigos" | idem | Só o ícone `ico_codigos`, sem texto e sem caixa. O `aria-label` continua. |
| Barra de baixo (6 abas) | `theme.css`, `src/ui/tabs.js` | Faixa contínua de pedra escura com uma linha de bronze no topo. **Sem `frm_nav` nas abas comuns.** Ícones de 40–44 px que podem passar um pouco da borda superior. O rótulo aparece **só na aba ativa**. Na aba ativa, a célula fica iluminada em brasa (`radial-gradient` laranja a 35% vindo de baixo) e o ícone fica a 115%. O JOGAR fica com o `frm_nav_on`. |
| Selo de notificação | `.tabs em`, `#tmN`, `#tpN` | Número branco sobre `ico_badge`, no canto superior direito do **ícone**, não da célula. |
| Baús de estrelas (10★/20★/30★) e slots do altar | `#rChests`, `#altar` | Ícone do baú solto, com o texto embaixo. Slot vazio: contorno tracejado de bronze a 25% e nada mais. Slot com baú: o baú com brilho. |
| Prêmios (Passe, missões, revelação) | `src/ui/pass.js`, `missions.js` | Ícone grande solto com a quantidade embaixo em branco com contorno. Fundo da tile só onde o estado precisa de leitura (resgatável, bloqueado). |

**Regra geral, para registrar no GDD §10.1:** moldura só em **painel, botão de ação e carta**. Ícone nunca ganha moldura própria.

## 7B. Home com ilhas dos reinos

**Comportamento:**
- **Centro da aba F:** a ilha do reino selecionado (`img/ui/ilha_<tema>.png`, cerca de 300 px de largura).
  - Flutua com animação lenta (±6 px em 4 s), com sombra elíptica embaixo.
  - Recebe aura e partículas do PixiJS pelo tema (vaga-lumes, névoa, areia, neve, brasas, energia violeta), com `MENUFX.isle(theme)` novo em `src/pixi/menu-fx.js`.
  - Inclina com o giroscópio (`--gx/--gy`, até 6°).
- **Trocar de reino:** deslizar para os lados sobre a ilha, reaproveitando o gesto que já existe em `src/ui/realm-map.js:261`, ou usar as setas `rPrev`/`rNext`. Os pontos (`rDots`) continuam.
- **Título do reino:** acima da ilha, numa faixa `frm_titulo`.
- **Embaixo da ilha:** a barra `rBar` (★ 0/30 e baús de estrelas, já no estilo da 7A) e o botão Normal/Difícil.
- **Tocar na ilha:** abre o **mapa do reino** (`#rMap` atual) como tela cheia por cima, com botão ◀ Voltar e o título. `renderRealmMap()` continua igual; só muda o lugar onde o mapa aparece.
- **Reino bloqueado:** ilha com `filter: grayscale(1) brightness(.55)`, `pas_cadeado` no centro e o texto "Libera ao vencer a fase 10 de <reino anterior>". Tocar mostra o aviso e não abre o mapa.
- **Fenda Sem Fim:** vira a **7ª ilha** do carrossel (`ilha_fenda`), no lugar do botão `#rEnd`. Tocar abre o modo infinito, com a mesma regra de liberação de hoje.
- **JOGAR:** confirme se o `#tPlay` já inicia a próxima fase não vencida. Se não iniciar, faça iniciar e mostre "Fase X-Y" no `#tPlayS`.

**Dados:**
- Mapa `ISLE` em `src/data/ui-art.js`: `{forest:"ilha_forest", swamp:"ilha_swamp", sand:"ilha_sand", snow:"ilha_snow", lava:"ilha_lava", abyss:"ilha_abyss", endless:"ilha_fenda"}`.
- As imagens passam por `recortar.py` com altura de 600 px (o dobro, para telas de alta densidade).

**Reserva se a imagem faltar:** um círculo com a imagem do mapa do reino (`MAP_IMG` ou `b_<tema>`) e borda de bronze. A home nunca fica vazia.

## 7C. Acabamento do resto do menu

1. **Botões de ação (`.botao`, `.secundario`, `.perigo`):** degrau sólido embaixo (`box-shadow: 0 4px 0 <tom escuro>`). Ao tocar, o botão desce 3 px. Texto branco com contorno escuro (`-webkit-text-stroke` ou `text-shadow` em 4 direções).
2. **Títulos de seção:** faixa `frm_titulo` atravessando a largura, em Loja, Heróis, Desafios, Missões e Passe.
3. **Fundo das abas:** textura própria da Forja, pedra com veios de brasa bem sutis, por CSS ou PixiJS. Nada de padrão geométrico repetido.
4. **Pendências das etapas anteriores:**
   - `ico_jogar` e `ico_passe` parecidos: confira se o `ico_passe` foi refeito. Se não foi, avise o Thiago.
   - Escolas em brasão: mantenha até o Thiago decidir.

---

## Riscos

1. **Tutorial:** o `src/services/tutorial.js` aponta para os nós do mapa da home. Com a ilha, o tutorial precisa mandar tocar na ilha primeiro, ou abrir o mapa sozinho. Teste com `?tutorial=1`.
2. **Bot e smoke:** `tools/verify/smoke.js` e `tools/bot/bot.js` podem clicar em `#rNodes` direto na home. Ajuste para abrir o mapa antes. `npm run verify` vai acusar diferença nas **telas** (de propósito). Bot `DET=1`, econ-sim, globais e save **não podem mudar**.
3. **Um toque a mais** para ver as fases. O JOGAR direto compensa no dia a dia. Quem quer repetir uma fase antiga para tirar 3★ abre o mapa pela ilha.
4. **Telas de 360 px:** a ilha, a barra de estrelas e o altar precisam caber sem rolar em 360×740.
5. **Desempenho:** a aura da ilha usa o PixiJS que já existe. Com "Efeitos: Baixo", ou sem PixiJS, a ilha fica só com a animação em CSS.

## Verificação

1. `npm run build` e `node --check` nos arquivos editados.
2. `node tools/verify/smoke.js http://localhost:8765/index.html <pasta>` com `PW_CHANNEL=msedge`: 0 falhas.
3. `npm run verify`: só as telas podem mudar.
4. **Manual a 360 px:**
   - home com cada reino, liberado e bloqueado;
   - abrir e fechar o mapa;
   - Fenda bloqueada e liberada;
   - tutorial do zero;
   - "Efeitos: Baixo";
   - giroscópio no celular.
5. **Reserva:** renomeie `ilha_forest.png`; aparece o círculo com a imagem do mapa, com um único aviso no console.
6. Faça o commit e responda com: arquivos mudados, resultados dos testes e capturas da home (reino liberado, bloqueado e Fenda) e do mapa aberto.
