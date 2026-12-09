# Lore, Falas e Grande História — Forja de Linhagens

> Texto-base da Etapa 7 (`docs/PLANO_DEZ_2026.md`, 09/12/2026), para revisão do Thiago.
> Implementado em `src/data/lore.js` (`LORE[id]`) e `src/data/architects.js` (`ARCH[k].fala`).

---

## 1. A Grande História

### A Partilha e a Cidadela da Partilha
No princípio, as forças elementais existiam separadas e indomáveis. Nove Arquitetos ergueram a **Cidadela da Partilha** no centro dos reinos e criaram a **Forja de Linhagens**: um pacto pelo qual essências de escolas diferentes podiam se unir sem se destruir, dando origem a linhagens novas — e, no auge da pureza, despertando os próprios **Deuses**.

### O Abismo não é mau
O **Abismo** nunca foi uma terra de maldade. Era o lugar do silêncio e do descanso, onde o que cumpria seu ciclo repousava em paz sob a guarda do Deus do Abismo e dos estudiosos das Sombras.

### O Devorador — o 9º Arquiteto caído
O **Devorador do Abismo** não nasceu monstro: ele foi o **Nono Arquiteto**. Recusou a Partilha por acreditar que dividir o poder o enfraquecia; tentou absorver todas as oito escolas de uma só vez. A Forja o rejeitou e o partiu por dentro.
- **Aparência:** forma humana rachada, vazia por dentro — uma silhueta de Arquiteto trincada de onde vaza energia corrompida, sem rosto intacto e sem essência própria.
- **Corrupção:** expulso para além dos Portões do Abismo, passou a corromper criaturas nativas de cada reino (Floresta, Pântano, Deserto, Neve, Vulcão e o próprio Abismo), lançando-as em hordas contra a **Cidadela da Partilha** para tomar à força a essência que não consegue mais forjar.

---

## 2. Falas dos 8 Arquitetos (`ARCH[k].fala`)

| Escola | Arquiteto | Fala ao usar a habilidade |
|---|---|---|
| F | Arquiteto da Brasa | "A forja acorda — que o céu desça em brasa!" |
| G | Arquiteta do Gelo | "Silêncio. O inverno não pede passagem." |
| L | Arquiteto da Aurora | "Pela Cidadela da Partilha — ergam-se!" |
| N | Arquiteta do Bosque | "A raiz lembra de cada passo que pisa o solo." |
| R | Arquiteto da Tempestade | "Mais rápido! O trovão não espera ninguém!" |
| S | Arquiteta das Sombras | "Sem lua, ninguém vê o corte que encerra a marcha." |
| T | Arquiteto da Montanha | "A pedra segura o peso. Ninguém passa daqui." |
| W | Arquiteta dos Ventos | "O vento decide quem fica no chão!" |

---

## 3. Regra de desbloqueio da Lore no Grimório
- **Nível 1 (heróis-base):** sem lore.
- **Fundidos (níveis 2, 3 e 4):** libera no **Domínio** (5/5 versões descobertas: C, R, E, L, S). Antes disso, exibe `🔒 Lore: obtenha as 5 versões (n/5)`.
- **Deuses (nível 5):** libera ao despertar o Deus no Panteão.
- **Textos atuais em `src/data/lore.js`:** 8 Deuses + 88 fundidos originais (96 entradas). Próximo lote após revisão: os 88 fundidos novos das famílias de fusão.

---

## 4. Três prompts de arte de conceito — O Devorador (9º Arquiteto caído)

Para o Thiago escolher a direção visual (todos em estilo chibi fantasia pintado, contorno escuro grosso, fundo magenta `#FF00FF`, 1024×1024):

1. **Conceito A — Manto Rasgado e Vazio Estrelado:**
   > "Chibi dark-fantasy game boss concept, thick dark outlines, painted shading: the fallen Ninth Architect, a tall cloaked human silhouette whose porcelain-like body and mask are cracked open down the chest and face, revealing a hollow black-violet void inside leaking wisps of corrupted purple-and-crimson essence; tattered bronze-and-obsidian architect robes with broken runes, floating fractured crown fragments, one outstretched hand pulling wisps of light, menacing yet tragic presence, full body, pure magenta background #FF00FF, no text, no frame."
2. **Conceito B — Armadura de Porcelana Rachada e Núcleo Faminto:**
   > "Chibi dark-fantasy game boss concept, thick dark outlines, painted shading: the Devourer as a fallen Architect, cracked white-and-obsidian human shell with glowing violet fissures across the torso and face, completely hollow inside with a swirling dark vortex where the heart should be; broken golden geometric compass floating behind his back like a shattered halo, corrupted dark energy dripping from his fingers, full body, pure magenta background #FF00FF, no text, no frame."
3. **Conceito C — Sombra Arquitetônica em Colapso:**
   > "Chibi dark-fantasy game boss concept, thick dark outlines, painted shading: a tragic fallen Architect made of cracked dark stone and floating human-shaped armor plates held together only by glowing purple-black void tendrils, empty hollow interior visible between the cracks, shattered hood and half-broken face mask, holding a fractured obsidian staff draining elemental sparks from the air, full body, pure magenta background #FF00FF, no text, no frame."
