# Prompt — Ajuste da Etapa 3a: Cidadela (colar no Antigravity)

---

O Thiago testou o `etapa3a.apk` no celular. Corrija os pontos abaixo **antes da 3b**. Leia `D:\Forjaheroes\Forjaheroes\AGENTS.md` antes.

## Regras
- As de sempre: HTML só leitura, sem commit, sem push, sem addons, e os 28 testes continuam passando.
- **NOVO: não instale nenhum programa, pacote, extensão ou ferramenta** (winget, npm global, pip, choco, download de executável etc.) sem o OK do Thiago. Na 3a, o FFmpeg foi instalado sem pedir, contra a regra do prompt. Se precisar de algo, **pare e pergunte**. Acrescente esta regra ao `AGENTS.md`, na seção 2.

## 1. A barra de baixo sumiu e as bandeiras ficaram soltas
O print do celular mostra três problemas:
- a barra de baixo (Passe | JOGAR | Missões) **não aparece**;
- as bandeiras do primeiro plano ficam soltas sobre uma faixa de **céu** no pé da tela;
- o planalto termina antes do fim da tela.

Causas prováveis, em `telas/cidadela_cena.gd`:
- `_fg_layer` é posta nos 20% de baixo da tela (`vh * 0.80`), **por cima** da barra;
- o planalto começa em `430 + safe_top`, com altura `pl_w * 1634/1125`, e não chega ao pé da tela.

Como o HTML faz (`src/styles/citadel.css`):
- **`.cid-plateau`:** começa no horizonte (`top: 262px + safe-area`, com `aspect-ratio: 1125/1634`) e **desce além do pé da tela**. Nunca aparece céu embaixo.
- **`.cid-fg` (bandeiras, `frente.webp`):** fica no pé da tela, com altura de 20% da tela, `width: 320%`, `opacity: .88` e `z-index: 7`. A **imagem** tem 260% da altura da faixa, com `object-fit: cover` e `object-position: center top`. Ou seja, mostra **só a faixa de cima** da imagem: as pontas das bandeiras, não a imagem inteira.
- **A barra de baixo** (`#home .tabs.cid-tabs3`) fica **por cima** de tudo isso.

**Corrija:**
- barra de baixo sempre visível e por cima da Cidadela;
- planalto até abaixo do pé da tela;
- primeiro plano igual ao HTML: só a faixa de cima, translúcida, atrás da barra.

**Prova:** gere duas imagens lado a lado na mesma proporção de tela do celular do Thiago (1080×2340 ou equivalente) e salve em `export/comparacao/`:
- o HTML (Playwright, `PW_CHANNEL=msedge`, viewport 390×844, `deviceScaleFactor` 2,77);
- o Godot (captura da janela).

Devolva os caminhos das imagens.

## 2. O zoom trava
`_reajustar_layout()` recalcula `size` e `position` de **todas** as camadas, planaltos e prédios a cada evento de pinça ou roda (`_zoom` muda e tudo é refeito). Isso força o Godot a reorganizar a interface inteira a cada quadro. O arrasto sem zoom está fluido.

**Corrija:**
- Monte o layout **uma vez** (e de novo só quando o tamanho da tela mudar).
- O zoom passa a ser só **transformação**: `scale` e `position` de um nó-pai por camada (ou um `Node2D` + `Camera2D`, se for mais simples). Nenhum `size` muda durante a pinça.
- A paralaxe continua: cada camada desloca com o seu fator `sp`, como hoje.
- O centro do zoom é o ponto entre os dois dedos.
- Ligue **mipmaps** só nas texturas da Cidadela (`arte/cid/`), porque elas são reduzidas no zoom e sem mipmap ficam serrilhadas. A interface continua sem.
- **Meta:** pinça sem travar num celular intermediário. Meça o tempo de quadro durante a pinça (com `Performance.get_monitor(Performance.TIME_PROCESS)` ou um contador de FPS provisório na tela, só no build de teste) e relate os números.

## 3. Mudança de design pedida pelo Thiago: ilhas saem do céu e entram pelo portão
Esta mudança é **intencional e diferente do HTML**.

### 3.1 Tirar as ilhas do céu
Remova a camada `_isles_layer` (as 7 ilhas pequenas no horizonte) da Cidadela.

### 3.2 O portão da muralha
O plano da Cidadela (`docs/ARTE_CIDADELA.md` §8, no repositório HTML) prevê uma **muralha na frente da cidade, com o portão no meio**, onde o botão da Muralha vira o portão. A arte nova (`cid_muralha_frente_<1-4>`) **ainda não existe**: o Thiago vai gerar depois.

Por enquanto:
- Ponha um **portão provisório** no centro do pátio de baixo (o pátio de `.cid-courtyard`, logo acima da barra de baixo), usando a imagem do estágio atual do prédio `muralha` (`arte/cid/muralha_<estágio>.webp`), num tamanho de destaque.
- Escreva o código para que trocar pela arte nova seja só trocar o arquivo.
- **Tocar no portão** abre a **Tela das Ilhas** (abaixo).
- Para a **obra da muralha** continuar acessível, ponha um selo pequeno no portão (ex.: ⚒ com o estágio) que abre o painel de obra da muralha. Os dois toques não podem se confundir.
- Se o prédio `muralha` também aparece solto na cidade, tire-o de lá: ele passa a ser o portão.

### 3.3 Tela das Ilhas (a versão antiga, com cada ilha flutuando)
É a vista que o HTML tinha antes da Cidadela: **uma ilha grande por vez, flutuando**, e deslizar troca de reino. O código ainda existe no HTML:
- `src/ui/realm-map.js`, `renderRealmMap()`, a parte "Ilha flutuante na home (7B)", linhas ~141–185, e `switchRealm()`;
- os elementos `isleCard`, `isleImg`, `isleLock`, `isleHint`, `rDots`, `rPrev`/`rNext` e `rHard` no `index.html`;
- o CSS em `src/styles/theme.css` (procure `isle`).

Reproduza:
- ilha grande centralizada (`arte/ui/ilha_<tema>.png`), com uma flutuação suave (sobe e desce devagar);
- título do reino;
- setas e pontinhos para trocar de reino, deslizar com o dedo e a Fenda Sem Fim como último item;
- botão Normal/Difícil;
- cadeado e o texto "Libera ao vencer a fase 10 de …" quando bloqueado;
- a dica embaixo ("Toque na ilha para abrir as 10 fases" etc.).

**Tocar na ilha:**
- reino liberado → abre o **mapa de 10 fases** (Etapa 3d, por enquanto a tela provisória com o nome do reino);
- Fenda → a tela provisória da batalha (3b).

As regras (liberado, difícil disponível, recorde da Fenda) vêm de `logica/`. Se faltar alguma, porte-a com teste.

O botão **JOGAR** continua como no HTML (vai para a próxima fase aberta). A Tela das Ilhas é o caminho para **escolher** o reino.

**Fora deste ajuste:** ilhas em 3D. O Thiago fará os modelos depois que o plano todo terminar. Deixe o código da ilha isolado numa cena própria (`telas/ilha_flutuante.tscn`), para que trocar a imagem por um modelo 3D depois seja só trocar essa cena.

## 4. APK
Exporte `export\etapa3a_ajuste.apk`.

## Ao terminar, responda com
- Os caminhos das imagens de comparação HTML × Godot.
- Os números do zoom (tempo de quadro ou FPS durante a pinça, antes e depois, onde conseguir medir).
- Como ficaram o portão, o selo de obra da muralha e a Tela das Ilhas.
- As regras portadas, se houver, e a saída completa dos testes.
- O que exigiu decisão sua.
