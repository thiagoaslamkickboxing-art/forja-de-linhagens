# Forja de Linhagens — Documento de Design (GDD)

> Fonte da verdade do projeto. Atualizar este arquivo sempre que um sistema, número ou fluxo mudar.
> Última revisão: 29/11/2026 (hub e altar de baús; Escalada). Os números abaixo foram lidos do `index.html` nessa data; se divergirem, **o código vale** e este documento deve ser corrigido.

---

## 1. Visão geral

- **Gênero:** defesa em colunas (lane defense) com fusão de heróis, coleção e progressão, para celular (PWA).
- **Núcleo:** a horda desce por 5 colunas em direção à muralha do castelo. O jogador invoca heróis aleatórios do seu deck, posiciona-os numa grade à frente da muralha e **funde heróis do mesmo nível** para criar linhagens novas, cada vez mais fortes, até os **Deuses**.
- **Gancho:** a surpresa de descobrir o que cada fusão vira (Grimório) e em qual raridade ela sai.
- **Plataforma:** HTML/CSS/JS em arquivo único (`index.html`) + módulos JS auxiliares, publicado como PWA no Netlify a partir de um repositório privado no GitHub.
- **Público:** projeto pessoal do autor (Thiago), jogado no Galaxy S25 FE e no PC.

---

## 2. Batalha

- **Campo:** 5 colunas (`LANES=5`); 3 fileiras de formação (`FROWS=3`) à frente da muralha; 6 fileiras de caminho inimigo (`EROWS=6`); perspectiva com `SX/SY`.
- **Inimigos:** descem em fila por coluna; atacam o herói que bloqueia a coluna ou a muralha. Tipos na tabela `ET` (comum, rápido, blindado, arqueiro, voador, curandeiro etc.) e um chefe por reino.
- **Heróis:** têm vida; ao chegar a 0 ficam nocauteados até o fim da onda. Papéis: Vanguarda (V), Atirador (A), Mago (M), Suporte (SUP/SUPP), Armadilheiro (ARM), Invocador (INV), Catalisador (CAT).
- **Ouro:** invocar custa ouro; vender devolve parte (`refund`).
- **Meteoro:** abates enchem um anel; ao completar, o jogador toca no campo e escolhe onde cai.
- **Preparação entre ondas:** `PREP_TIME={first:20,normal:10,boss:15}` segundos. Botão “Iniciar onda” antecipa e paga `PREP_GOLD_PER_SEC=1` ouro por segundo poupado.
  - **Durante a onda:** pode invocar e fundir; **não** pode mudar heróis de lugar.
  - **Na preparação:** pode tudo.
- **Alcance:** ao selecionar ou arrastar um herói, o alcance é desenhado (`reachCells`, a mesma regra do combate).
- **Balão de informações:** some sozinho 2 s após uma fusão (`TIP_AUTOHIDE`).

---

## 3. Escolas, fusão e níveis

- **6 escolas:** F Fogo · G Gelo · L Luz · N Natureza · R Raio · S Sombra.
- **Regra de fusão:** dois heróis do **mesmo nível**; o resultado é definido pela **dupla de escolas** (`RES[nível][dupla]`), não pelo herói específico.
- **Níveis:**

| Nível | Quantidade | Origem |
|---|---|---|
| 1 | 33 heróis-base | baús / coleção |
| 2 | 21 (uma por dupla de escolas) | fusão de dois nível 1 |
| 3 | 12 | fusão de dois nível 2 |
| 4 | 21 (uma por dupla de escolas) | fusão de dois nível 3 |
| 5 — **Deuses** | 6 (um por escola) | fusão de dois nível 4 **ambos Lendário ou Supremo** |

- **Invocações necessárias numa partida:** nível 4 = 8 · nível 5 = 16.
- **Fusão bloqueada pelo nível da conta:** mostra cadeado na prévia e o aviso “Fusão de Nível X libera no nível Y da conta”.

### 3.1 Heróis-base (nível 1) por escola e raridade fixa
| Escola | Comum | Raro | Épico | Lendário |
|---|---|---|---|---|
| F | piro, alquimista | anao, brasa | dragonesa | — |
| G | crio, yeti | lanceira, bardo | rainha, sentinela | — |
| L | cleriga, novica | cacadora | paladino, arcanjo | — |
| N | druida, domadora | elfa, cogumelos | — | ent |
| R | xama, gnoma | monge, grifo | tempestade | runas |
| S | ladino, mercador | necro | corvos, lanterna | sombra |

### 3.2 Nível 2 (dupla → id)
FF forja · FG vapor · FL solar · FN cinzas · FR plasma · FS magma · GG nevasca · GL oraculo · GN boreal · GR lanceiroT · GS espectro · LL altacleriga · LN bosque · LR juiz · LS inquisidor · NN feras · NR atirador · NS podre · RR mongeT · RS lamina · SS ceifador

### 3.3 Nível 3 (12)
tita (FF, FS) · fenix (FL) · arquimago (FR, RR) · rainhaE (FG, GG) · valquiria (GL, GN) · furacao (GR, NR) · anciao (LN, NN) · colosso (FN) · hierofante (LL, LR) · eclipse (LS) · lich (NS, SS) · fantasma (GS, RS)

### 3.4 Nível 4 (21, um por dupla)
FF dragao · GG glacial · NN vida · RR trovao (“Senhor do Trovão”) · SS abismo · FG avatar · LL serafim · FL fenixI · FN vulcano · FR supernova · FS inferno · GL valqC · GN mamute · GR leviata · GS banshee · LN arvoreS · LR arcanjoR · LS eclipseL · NR hidra · NS praga · RS ninjaR

### 3.5 Nível 5 — Deuses
| id | Nome | Escola | Duplas de nível 4 que o formam |
|---|---|---|---|
| solD | Deus do Sol | L | LL, FL, LR, LN |
| infernoD | Deus das Chamas | F | FF, FG, FR |
| invernoD | Deusa do Inverno | G | GG, GL, GR |
| gaiaD | Gaia | N | NN, FN, GN, NS |
| trovaoD | Deus da Tempestade | R | RR, NR, RS |
| abismoD | Deus do Abismo | S | SS, FS, GS, LS |

- Arte única e sem variantes de raridade (exibidos como “Divino”). Máximo de 1 Deus em campo.
- **Surpresa:** no Grimório (seção Panteão), Deuses não descobertos aparecem como silhueta “???”. A prévia de fusão mostra apenas “✦ Fusão Divina ✦”.
- **Sequência ao formar:** pausa → duas almas (cores das escolas) sobem em espiral → vídeo `videos/v_<id>.mp4` → revelação (pilar de luz + nome; “NOVO DEUS DESPERTOU!” na 1ª vez) → retoma.
- **Configuração “Cenas dos Deuses”:** Sempre | Só na primeira vez (padrão) | Desativadas. No Panteão há o botão “Rever cena”.

---

## 4. Raridade

- **Ordem e pontos:** Comum C=1 · Raro R=2 · Épico E=3 · Lendário L=4 · **Supremo S=5**.
- **Heróis-base:** raridade fixa por herói (tabela 3.1).
- **Heróis de fusão:** a raridade é **sorteada** a cada fusão.
  - **Pares de mesma raridade** (regra do piso: nunca caem abaixo dela) — `FUSION_SAME` (% em C, R, E, L, S):
    - C+C 70/25/4/1/0 · R+R 0/60/32/8/0 · E+E 0/0/72/26/2 · L+L 0/0/0/85/15 · S+S 0/0/0/0/100
  - **Pares diferentes**, pela soma de pontos — `FUSION_SUM`:
    - 3: 45/40/12/3/0 · 4: 25/45/24/6/0 · 5: 10/40/40/10/0 · 6: 0/25/55/20/0 · 7: 0/10/55/35/0 · 8: 0/0/35/55/10 · 9: 0/0/0/60/40
- **Garantia de fusão:** `FUSION_PITY_MAX=40` fusões sem Lendário/Supremo garantem Lendário+ na seguinte.
- **Catalisador `mercador`:** +10% de chance de raridade (respeitando o piso).
- **Multiplicador de poder (`RAR[r].m`):** C 1 · R 1,12 · E 1,25 · L 1,4 · S 1,89.
- **Supremo:** sem arte própria. Usa a arte Lendária + aura branco-dourada pulsante, moldura prismática, partículas e o texto “FUSÃO SUPREMA!”.
- **Grimório:** 54 heróis de fusão × 5 raridades = **270 versões** (todas alcançáveis). `P.bestRar[id]` guarda a melhor raridade obtida.

---

## 5. Habilidades, reações e linhagens

- **Gatilhos (`TRIG`):** AO_INVOCAR · AO_FUNDIR · ULTIMO_SUSPIRO · AURA (adjacentes) · ECO (repete a 50%) · MARCA (+25% dano recebido).
- **Habilidades:** objeto `ABIL` (uma por herói-base; únicas e mais fortes nos níveis 4 e 5).
- **Reações elementais** (cooldown 1 s por inimigo):
  - burn + frost → **VAPOR** (explosão em área)
  - poison + burn → **PRAGA** (espalha veneno)
  - frost/slow + stun de Raio → **ESTILHAÇAR** (próximo golpe crítico ×2)
  - **ECLIPSE** (−30% armadura): exige as marcas ocultas *lumen* (golpes da escola L) e *umbra* (golpes da escola S), de 3 s cada
  - slow + stun → **PRISÃO** (paralisa 1,5 s)
- **Linhagens (`LINEAGES`, limiares 2/3/4 heróis diferentes em campo):**
  - ARCANO: dano mágico; no 4, cadeia +1
  - GUERREIRO: vida; no 4, bloqueio de 15%
  - FERA: velocidade de ataque; no 4, sangramento
  - CELESTIAL: cura; no 4, 1 reviver por onda
  - SOMBRIO: explosão ao morrer; no 4, executa abaixo de 12%
  - ELEMENTAL: duração de status; no 4, reações +50%
- **Limites globais:**
  - Cura total máxima de 8% PV/s por herói (`HEAL_CAP_PER_SEC=0.08`).
  - Máximo de 1 reviver por herói por onda (Fênix Imperial e CELESTIAL 4 não acumulam).
- **Lacaios (INV):** lobo, esqueleto, torreta, broto (`img/m_*.png`, mapa `MART`).
  - Só ocupam casa vazia e cedem a casa se o jogador invocar sem espaço.
  - Não podem ser fundidos, movidos nem vendidos.

---

## 6. Progressão

- **Reinos (6 × 10 fases = 60) e desbloqueio de escolas** (`REALM_UNLOCK`, liberado ao vencer o chefe do reino anterior):

| Reino | Tema | Libera |
|---|---|---|
| 1 | Floresta | N + L (inicial) |
| 2 | Pântano | S |
| 3 | Deserto | R |
| 4 | Neve | G |
| 5 | Vulcão | F |
| 6 | Abismo | Deuses + Baú Lendário na loja |

- Baús, ofertas e recompensas só sorteiam cartas de escolas liberadas. Saves antigos (`SAVE_VER<3`) migram liberando as escolas das cartas já possuídas.
- **Dificuldade:** `BAL={hp:128,g:1.165,d:20.5,dg:1.09,eg:1.35}` + multiplicador por reino `REALM_MULT` (HP e dano: R1 0,45 · R2 0,64 · R3 0,83 · R4 1,30 · R5 1,22 · R6 2,35).
  - Meta de vitória do bot por reino: ~70 / 58 / 47 / 38 / 30 / 24%. A dificuldade sobe dentro do reino, e o chefe é a fase mais difícil.
- **Modos:**
  - **campanha** (60 fases);
  - **Escalada** (ligas, ver §6.1);
  - **Infinito** procedural (meta ~14 ondas para o bot; usado para recordes);
  - **Desafios** (diário, semanal, chefe, quebra-cabeças etc.).
- **Nível da conta:** XP por partida; libera níveis de fusão.

### 6.1 Escalada (ligas)

- **O que é:** partidas de duração fixa em que o jogador ganha e perde **Brasões** e sobe por 15 ligas. Cada liga deixa a horda mais difícil.
  - É o 1º cartão da aba **Desafios** (o carrossel agora tem 8 cartões). Ele já mostra ondas, modificadores e "+30 / −20"; não há tela de pré-batalha separada. O botão **"Ver ligas"** lista as 15 ligas (entrada, ondas e modificadores por faixa) e funciona também com a Escalada bloqueada.
  - É separada do Infinito.
  - Usa o deck ativo **com o NV das cartas**, então é um modo de progressão. A disputa justa, com deck fixo, fica para o futuro Desafio Global.
- **Liberação:** ao vencer o chefe do Reino 2 (`escUnlocked`).
- **Ligas** (`ESC_LEAGUES`, `ESC_BANDS`, `ESC_MULT`):

| Liga | Entra com (Brasões) | Ondas | `ESC_MULT` | Reino de tema e horda | Modificadores |
|---|---|---|---|---|---|
| Ferro I · II · III | 0 · 120 · 240 | 10 | 1,0 · 1,3 · 1,6 | R2 | — |
| Bronze I · II · III | 360 · 560 · 760 | 10 · 10 · 12 | 1,9 · 2,2 · 2,5 | R3 | Couraça |
| Prata I · II · III | 960 · 1260 · 1560 | 12 | 2,8 · 3,1 · 3,4 | R4 | Couraça, Fúria |
| Ouro I · II · III | 1860 · 2260 · 2660 | 12 · 14 · 14 | 3,7 · 4,0 · 4,3 | R5 | + Pressa |
| Astral I · II · III | 3060 · 3660 · 4260 | 14 | 4,6 · 4,9 · 5,2 | R6 | + Céu negro |

  - **Força dos inimigos:** a vida é multiplicada por `ESC_MULT` (`hpFactor = ESC_MULT / REALM_MULT[r].hp`) e o dano por `ESC_MULT^0,85`, a mesma relação da campanha.
  - A última onda tem o chefe do reino do tema (`bossHpMult` 1,65 e `bossDpsMult` 1,45).
  - O modificador "Escudos" fica fora porque **deixa a fase mais fácil** (medido).
  - A liga 15 não tem teto, e os Brasões continuam somando. A faixa "Divino" fica para o futuro.
- **Brasões:**
  - **Vitória:** `+30` mais `round(10 × muralha restante)`.
  - **Derrota:** `−20`. Abandonar conta como derrota.
  - **Piso** (`ESC_FLOOR_MAX=3`): nas ligas 1–3 (Ferro), ninguém cai abaixo da entrada da liga. Da liga 4 em diante, pode cair de liga.
  - O saldo zera com **~34% de vitória**, porque o bônus de muralha médio é de +8 a +9.
- **Recompensas:**
  - **Vitória:** 1 baú da **mesma** bolsa da campanha (`bagNext`, `P.bag`), −10 min no altar (`WIN_SPEEDUP_MIN`) e `ESC_COINS=100` moedas. Não conta para o Lendário a cada 200 vitórias.
  - **1ª vez em cada liga** (`ESC_FIRST_GEMS`): 5/5/10/10/10/15/15/15/20/20/20/30/30/30 gemas (ligas 2–15; 235 g no total, uma vez por conta).
  - **Fim da temporada** (`ESC_SEASON_GEMS`): pela faixa da liga **máxima** da temporada, 10 · 20 · 40 · 60 · 100 gemas. Só paga se a pessoa jogou na temporada.
  - O cartão mostra também "Título: <melhor faixa>" das temporadas passadas. **Ainda não há moldura de perfil.**
- **Temporada:**
  - 4 semanas (`ESC_SEASON_WEEKS`) em UTC. A Temporada 1 começa em 29/11/2026 (`ESC_SEASON_DAY0=20786`) e termina em 27/12/2026, 00h UTC (26/12, 21h em Brasília).
  - **Na virada:**
    - paga o prêmio;
    - guarda `{temporada, liga máx.}` em `hist` (últimas 12);
    - quem está acima da liga 9 volta a 1560 Brasões (entrada da Prata III, `ESC_SOFT_RESET_LG`).
  - Se o relógio do aparelho voltar no tempo, a temporada não é paga de novo.
- **Save v5 (`SAVE_VER=5`):** `P.esc = {pts, maxLg, season, seasonMax, first:{}, w, l, hist:[], lastReward}`.
  - É criado na primeira leitura. Saves v4 abrem sem perda.
  - Na nuvem, fica a versão com mais partidas (`w+l`). `first` soma e `maxLg` fica o maior.
- **Calibração** (bot headless, 29/11/2026; `tools/bot/` e `escalada/fase-a-resultados.md`):
  - O perfil de referência (todas as escolas, NV 7, conta 18) vence ~81% na liga 1, ~58% na 9, ~40% na 11 e ~14% na 15.
  - **Depois de implementado** (200 partidas): 80% / 61% / 10% nas ligas 1, 9 e 15.
  - O bot nunca forma Deuses, então veteranos reais devem vencer mais.
- **Ritmo** (estimativa, 10 partidas/dia):
  - o perfil de referência chega à liga 12 em ~25 dias e para por volta da liga 11–12;
  - o veterano chega à liga 15 em ~33 dias.
- **Economia** (`node tools/econ-sim.js` com `ESC=3`, perfil médio): o 1º Lendário segue no dia 8 e os 3 Lendários no dia 25. As moedas em 60 dias sobem de 236 mil para 260 mil (+10%).
- **Riscos conhecidos:**
  - O veterano leva vantagem pelo NV das cartas (aceito).
  - Adiantar o relógio antecipa uma virada de temporada (uma vez).
  - **O ranking da liga 15 premia volume:** o ranking competitivo aberto deve vir do Desafio Global.

---

## 7. Economia

- **Moedas (c) e gemas (g).** Código de desenvolvedor reutilizável (1000/1000), guardado **só como hash SHA-256**.
- **Para que servem:**
  - **Moedas:** evoluir cartas (`UPG`, NV 1→10), ofertas de cartas da loja.
  - **Gemas:** abrir baús do altar na hora, Oferta do dia, Renovar ofertas (20 g), Saco de Moedas (10 g → 500 c).
- **Baús não são vendidos** (desde 29/11/2026). Só vêm jogando, de missões, de eventos e de conquistas (ver 7.1).
  - A loja mantém 4 ofertas de cartas por dia: 2 comuns (18 cartas, 150 c), 2 raras (5 cartas, 350 c). A 4ª era um baú com desconto e virou a 2ª rara.
- **Conteúdo dos baús (`CHESTS`):**

| Baú | Cartas | Chances C/R/E/L (%) | Moedas dentro | Abertura (`CHEST_TIME`) |
|---|---|---|---|---|
| Madeira | 5 | 75 / 22 / 3 / 0 | 25–45 | na hora (não usa o altar) |
| Prata | 6 | 54,5 / 34 / 11 / 0,5 (mín. R) | 60–100 | 30 min |
| Ouro | 8 | 42 / 38 / 19,5 / 0,5 (mín. E) | 150–250 | 3 h |
| Lendário | 6 | 0 / 0 / 70 / 30 (mín. L) | 250–400 | 8 h |

- **Sorteio das cartas:**
  - Só saem escolas liberadas.
  - Lendário **novo** só sai de Ouro ou Lendário.
  - Cartas em NV 10 ficam fora do sorteio.
  - Dentro da raridade, herói que o jogador ainda não tem pesa 2 (`CHEST_NEW_W`) e os outros pesam 1.
- **Garantia de Lendário no Baú de Ouro:** `PITY_FIRST=8` (até o primeiro Lendário), depois `PITY_MAX=20`. Todo Baú de Ouro aberto conta, de qualquer fonte.
- **Oferta do dia:** 1 carta específica de escola liberada (Lendário 350 g · Épico 120 · Raro 40).
- **Gemas grátis:**
  - calendário de 7 dias;
  - bônus das diárias (5 g/dia) e das semanais (5 × 20 g);
  - desafios;
  - 3 estrelas (+5 g por fase, uma vez);
  - primeiro abate de cada chefe (+15 g);
  - conquistas.
- **Metas de ritmo** (perfil médio: 10 vitórias/dia em 2 sessões):
  - 1º Lendário entre 7 e 14 dias;
  - os 3 Lendários em até ~60 dias.
  - Medir com `node tools/econ-sim.js`. Em 29/11/2026, a simulação deu 1º Lendário no dia 8 a 11 e 3 Lendários no dia 25 a 48, conforme o ritmo de avanço nas fases (premissa).
- **Moedas sobram:** a simulação mostra ~240 mil moedas em 60 dias, contra ~25 mil para levar o deck de 6 ao NV 10. Revisão pendente (seção 13).

### 7.1 Altar de baús

- **Espaços:** 4 (`ALTAR_SLOTS`), sempre visíveis no hub, acima da barra de abas.
- **Abertura:**
  - Só 1 baú abre por vez. Quando nenhum está abrindo, o mais antigo começa sozinho, a partir do fim do anterior, então a fila anda com o jogo fechado.
  - O save guarda a hora de término (`end`, ms).
  - Se o relógio do aparelho voltar no tempo, nenhum baú espera mais do que o próprio tempo de abertura.
- **Acelerar:**
  - Cada vitória de campanha tira 10 min (`WIN_SPEEDUP_MIN`) do baú que está abrindo.
  - Abrir na hora custa 1 gema a cada 5 min restantes (`GEM_PER_MIN=0.2`), arredondando para cima; Ouro cheio = 36 g.
- **Vaga de espera:** 1 vaga extra só para Ouro e Lendário (`P.altarWait`).
- **Altar cheio:**
  - O baú vira moedas (média de `CHESTS[t].coins`).
  - Na tela de vitória, o jogador pode **trocar** o baú novo por um do altar que ainda não começou a abrir; o trocado vira moedas.
  - A pré-batalha avisa “Altar cheio”.
- **Prontos para abrir:** Madeira, baús de códigos e baús guardados antes da v4 (`P.chests`) abrem na hora, na aba de baús (toque no altar).
- **Fontes:**

| Fonte | Baú |
|---|---|
| Vitória de campanha (normal/difícil, 1ª vez ou repetição) | 1 da bolsa `CHEST_BAG` de 40: 30 Madeira · 9 Prata · 1 Ouro, embaralhada e reembaralhada ao esvaziar (`P.bag`) |
| 1º abate de chefe | Ouro (Reinos 1–5) · Lendário (Reino 6), no lugar do baú da bolsa |
| A cada 200 vitórias de campanha com o Reino 6 liberado (`LEG_EVERY`, `P.legCtr`) | Lendário, além do baú da bolsa |
| Estrelas do reino (`REALM_CHESTS` 10/20/30) | Prata · Prata · Ouro |
| Missão diária (bônus) / semanal (bônus) | Prata / Ouro |
| Desafio semanal | Ouro |
| Calendário (dias 3/5/7) | Madeira · Prata · Ouro |
| Infinito (1 por partida) | onda 10: Madeira · onda 14: Prata |
| Tutorial (1ª vez) | Madeira |
| Códigos | ficam prontos para abrir, sem passar pelo altar |

- **Save v4 (`SAVE_VER=4`):** campos novos `altar`, `altarLast`, `altarWait`, `bag` e `legCtr`. Os baús guardados em `P.chests` continuam e abrem na hora. A migração de escolas continua só para saves < 3.

## 8. Deck e coleção

- **Deck de 6 cartas.** 3 decks salvos, filtros (escola, raridade, papel, linhagem), painel de análise (fusões possíveis, linhagens, chance de Lendário) e “Deck automático” (Mais forte | Caçar versões do Grimório | Sinergia).
- Cartas sobem de **NV** com duplicatas; a raridade do herói-base não muda.

---

## 9. Conta, PWA e recursos

- **Login:** Firebase Auth (Google + anônimo/convidado com vínculo posterior). Save na nuvem no Firestore, em `saves/{uid}`; localStorage como cache e para jogar offline.
  - Regras do Firestore: cada usuário só lê e escreve o próprio documento.
  - Domínio autorizado: `forja-de-linhagens.netlify.app`.
- **Fluxo de abertura:** “Toque para começar” → vídeo de abertura (configurável) → login → menu inicial (Jogar, Conta, Configurações, Créditos, Tutorial) → hub.
- **Hub (layout A, desde 29/11/2026):**
  - O **mapa do reino** é a tela principal.
  - **Topo:** ☰ menu inicial, nuvem, moedas, gemas e ⚙. O botão Códigos fica dentro de Configurações; Som já estava lá.
  - **Altar de baús** (4 espaços) fixo acima da barra. Tocar num baú pronto abre; tocar nos outros abre a aba de baús.
  - **Barra inferior fixa:** Loja · Heróis · **JOGAR** (central, mostra a próxima fase não vencida; no mapa, um toque abre a pré-batalha dela) · Desafios · Missões, com contadores.
  - **Tela de vitória:** além de moedas, XP e estrelas, mostra o baú ganho grande, com sorteios, mínimo e destino (abre na hora / foi para o altar / vaga de espera / virou moedas com opção de trocar), e “Próximo Baú de Ouro em N vitórias”.
  - **Pré-batalha:** mostra “1 baú” (ou o baú garantido do chefe) e o aviso “Altar cheio”.
- **Tutorial:** batalha roteirizada até uma prévia do Deus do Sol (não registra no Panteão). Automático em conta nova; “Rever tutorial” em Configurações; teste com `?tutorial=1`.
- **PWA:**
  - O site no Netlify precisa estar **Público** (“Who can see it”); senão o manifest volta 401 e não instala.
  - `service-worker.js` com `CACHE_VERSION`.
  - `asset-manifest.json` com hash por arquivo e pacotes Essencial/Completo; “Baixar recursos” em Configurações.
- **Áudio:** `audio-manager.js` (barramentos master/music/sfx/ui).
  - Trilha em `music/*.m4a`: m_titulo, m_menu, m_floresta, m_pantano, m_deserto, m_neve, m_vulcao, m_abismo, m_chefe, j_vitoria, j_derrota.
  - Efeitos sonoros em arquivo: **ainda não gerados** (o jogo usa síntese).

---

## 10. Arte — padrões e pipeline

- **Estilo:** chibi fantasia, contorno grosso escuro, sombreamento pintado, cores vibrantes.
- **Personagens:** gerar sobre **fundo magenta puro #FF00FF** (aceita JPG).
  - Recorte: chroma key + despill + erodir 1 px + feather 1 px + remover manchas soltas → PNG com transparência.
  - Alturas: heróis 300 px · Deuses 340 px · inimigos 320 px · lacaios 220 px.
- **Nomes de arquivo:**
  - `img/<id>.png` (base, Deuses, inimigos `e_*`, chefes `b_*`)
  - `img/<id>_<C|R|E|L>.png` (heróis de fusão; o Supremo usa o L)
  - `img/m_*.png` (lacaios)
- **Efeitos visuais (`FXART`, `img/fx/`):** brilhos gerados sobre **fundo preto** e desenhados em modo aditivo; objetos sólidos (armadilhas, flecha) sobre magenta.
- **Fundos:** `img/fundos/` (batalha por reino 1080×1920, mapas de fases 1080×3840, menus).
- **Animação quadro a quadro (`anim/`):**
  - Vídeo no Flow (“Frames to video”, sprite como quadro inicial, fundo magenta, câmera fixa, sem sombra) → script extrai quadros → atlas `img/anim/<id>_<walk|atk>.png` + json.
  - **Inimigos:** WALK + ATTACK.
  - **Heróis:** só ATTACK, por prioridade (base → Deuses → nível 4 → níveis 2/3), carregando só os heróis do deck.
- **Vídeos:**
  - `videos/` (Deuses `v_<id>.mp4`, abertura).
  - Comprimir para 720×1280, 2–4 MB (HandBrake “Fast 720p30”).

---

## 11. Arquivos do repositório

| Arquivo | Função |
|---|---|
| `index.html` | jogo (dados, lógica, UI) |
| `tutorial.js` | batalha tutorial |
| `audio-manager.js` | áudio e música |
| `asset-manager.js` | download e cache de recursos |
| `firebase-cloud.js` | login e save na nuvem |
| `service-worker.js` | PWA e cache |
| `manifest.webmanifest` | instalação PWA |
| `asset-manifest.json` | lista de recursos com hash (regenerar antes de publicar) |
| `generate-assets.ps1` | gera o asset-manifest |
| `tools/econ-sim.js` | simulação de economia dos baús (node, sem dependências); `ESC=n` soma vitórias de Escalada |
| `tools/bot/` | bot headless de batalha (Playwright): calibração da Escalada e taxas de vitória (ver README) |
| `_headers` | cabeçalhos do Netlify |
| `tools/` | scripts auxiliares (animação etc.) |
| `img/`, `music/`, `videos/`, `anim/` | recursos |

**Pasta antiga “Forja de Linhagens”: desatualizada, não usar.**

---

## 12. Fluxo de trabalho

1. **Design e prompts:** Projeto “Forja de Linhagens” no Claude.
2. **Implementação do dia a dia:** Antigravity, sempre na pasta do repositório e recarregando o `index.html` antes de editar.
3. **Correções difíceis:** Claude Code (ver `CLAUDE.md`).
4. **Antes de publicar:** rodar `powershell -ExecutionPolicy Bypass -File .\generate-assets.ps1` (até existir a automação no Netlify).
5. **Publicar:** GitHub Desktop → Summary → Commit to main → Push origin. O Netlify publica sozinho.
6. **Testar no celular:** fechar e abrir o app; se algo ficar preso, Configurações do site → Limpar e redefinir.

**Regras de ouro:**
- Uma ferramenta editando por vez.
- Toda mudança de balanceamento passa pela simulação headless (bot em `tools/bot/`; criado em 29/11/2026, antes não existia).
- Não alterar saves sem migração.
- Nada de segredo em texto puro.

---

## 13. Pendências e ideias (atualizar)

- [ ] Gerar e integrar os **efeitos sonoros** (lista de arquivos `atk_*`, `fx_*`, `merge_t2..4`, `rarity_*`, `summon`, `boss_in`, `victory`, etc.).
- [ ] Gerar as 7 folhas de **efeitos visuais** e integrar (`FXART`).
- [ ] **Animação** dos 8 inimigos e 6 chefes (teste do goblin aprovado em vídeo 3/4); depois o ataque dos heróis.
- [ ] Automatizar o `asset-manifest` no Netlify (`generate-assets.js` + `netlify.toml`) e remover o passo manual.
- [ ] Fundos de batalha, mapas de fases e menus por reino (prompts prontos).
- [ ] Futuro: um herói-base Lendário para Fogo, Gelo e Luz (equilibra as escolas).
- [ ] Futuro: “Despertar” dos Deuses (estrelas ao formar de novo), sem arte nova.
- [ ] Revisar o excesso de moedas (~240 mil em 60 dias contra ~25 mil para o deck no NV 10).
- [ ] Futuro: “toques” para subir o baú na tela de vitória (estilo sorte), avaliar depois da v1 do altar.
- [ ] Revisar se o REALM_MULT do R5 (1,22) menor que o do R4 (1,30) é intencional (compensa a entrada do Fogo?).
- [ ] **R6 duro demais?** O bot com NV 7 e conta 18 vence só ~6% nas fases do Reino 6 (meta 24%). Conferir jogando.
- [ ] **Bot:** ensinar fusões altas e Deuses (hoje ele subestima veteranos).
- [ ] **Escalada:** testar no celular. Ajuste fino sugerido (não medido): +0,3 no `ESC_MULT` das ligas 5–9 e "Céu negro" mais fraco no Astral.
- [ ] **Escalada:** moldura e título de temporada no perfil (cosmético).
- [ ] **Ranking online e Desafio Global com deck fixo:** exigem jogo determinístico (~96 `Math.random` hoje) e validação no servidor (Cloud Function, plano Blaze).
- [ ] Maestria de herói (dreno de moedas) e marcos do Grimório.
