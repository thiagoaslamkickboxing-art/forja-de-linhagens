# Plano geral — dezembro/2026 (voadores, famílias de fusão, Essência, ferramentas, lore)

## Contexto
O problema real das ondas grandes são os **voadores**, não os brutos. Levantamento no código (09/12/2026):
- O papel de combate vem da **arma desenhada** (`roleOf`, `src/battle/field.js:3`), não do papel da carta. Só existem V/A/M/SUPP em combate.
- **Nível 3 não tem nenhum Atirador**; 22/36 duplas no nível 2 e 18/36 no nível 3 dão herói que não acerta voador. Terra não tem Atirador real em nível nenhum (o Fundibulário é "A" na carta, mas luta de punhos).
- **Bug:** Vanguarda nível 4 tem `hitsFly`, mas a faixa termina em `y<y0` (`combat.js:420-423`); o voador para em `WALLY-0,35`=8,65 (`step.js:118`), atrás de todas as fileiras (6,5/7,5/8,5). Parado na muralha, nenhum V o alcança, e ele tira 2 vidas/s (`step.js:169`).
- Fusão hoje: `fusionOf` (`src/battle/fusion.js:2`) usa só a dupla de escolas → `RES[nível][dupla]` (`src/data/heroes.js:199-208`).
- Já feito (sai da lista): as 28 reações (9 por efeito + 19 por marca) e a legenda da Areia; Fase B arte/som e fracos (Thiago).
- Ferramentas quebradas: `tools/econ-sim.js` (`dpow` ausente no `vm`), `npm run verify` (preview escuta `localhost`/IPv6, scripts usam `127.0.0.1`; base de 29/11). Bug do build: `/i` em `build/gen-assets.mjs:28`.

**Decisões do Thiago (09/12/2026):**
- Fusão por **escola + família**: cada dupla, em cada nível 2/3/4, passa a ter **2 resultados**: *frente* (Vanguarda) e *distância* (Atirador/Mago/Suporte). São **88 heróis novos** (36 + 16 + 36). Deuses não mudam.
- Fusão mista → **decide o herói alvo** (o que recebe o arrasto, `b` em `fuse(a,b)`; em replay `fz` é `t`). **Catalisador é coringa** (CAT+X → família de X; CAT+CAT → distância).
- Novos heróis: **toda escola com ao menos 1 Atirador em cada nível**; o resto da família distância entre Mago e Suporte; família frente = Vanguarda.
- Voador parado na muralha: **o Vanguarda da coluna acerta** (dano reduzido, proposta 50%, validar no bot).
- Papel da carta **manda** no combate (Fundibulário atira pedras, Fantasma lança adagas, Alado ganha alcance).
- Ouro da batalha → **Essência** (só textos e ícone; `G.gold` não muda). Ícone novo `ico_essencia` + provisório.
- Lore: só fundidos (nível 2+) e Deuses; libera no **Domínio (5 versões C/R/E/L/S)**, Deuses ao despertar; nível 1 sem lore. **Claude escreve, Thiago revisa.**
- Nome do jogo: **Forja de Linhagens** (mantido). Castelo: **Cidadela da Partilha**. Devorador: **o 9º Arquiteto, caído** (forma humana rachada, vazio por dentro). Arquitetos: **falas curtas**.
- Ordem: **consertos primeiro**, depois o projeto das famílias.

## Regras para quem executa (Antigravity ou modelo mais simples)
- Ler `CLAUDE.md` e `GDD.md` antes. Editar só em `src/`, `tools/`, `build/`, `docs/`. Uma etapa por vez, um commit por etapa (em português), **sem push**.
- Lógica de batalha: `rnd()` e `dpow/dhyp/...`, nunca `Math.random/pow`; ações do jogador por `act()`. Rodar `tools/sim/test-replay.js` (6/6 OK) em toda etapa que toque `src/battle/`.
- Números marcados "proposta" são ponto de partida: medir no bot `DET=1` antes/depois e reportar a tabela. Não inventar números no relatório.
- Ao fim de cada etapa: atualizar o GDD na seção indicada e responder no formato do `CLAUDE.md` ("Ao terminar uma tarefa").
- Antes de começar: copiar este plano para `docs/PLANO_DEZ_2026.md` (primeiro commit).

---

## Etapa 1 — Ferramentas, build e medição de voador
1. **Preview em IPv4:** `package.json` → `"preview": "vite preview --host 127.0.0.1 --port 8765 --strictPort"`. Conferir que bot (`tools/bot/bot.js:6`, padrão `localhost`) também funciona; trocar o padrão para `127.0.0.1`.
2. **econ-sim:** em `tools/econ-sim.js`, carregar `src/core/util.js` junto (concatenar `utilSrc` antes de `heroes.js` no `vm.runInNewContext`, linha ~35), não só injetar `dpow`. Rodar `node tools/econ-sim.js 300` sem erro.
3. **Bug do build:** `build/gen-assets.mjs:28` tirar o `/i` da regra `_[CREL]`. Conferir no `dist/asset-manifest.json` que `img/e_l.png` e `img/e_r.png` vão para o Essencial. Riscar a pendência no GDD §13.
4. **Medição de voador (só contagem, não muda o jogo):** em `src/battle/step.js:169`, quando quem bate na muralha é `e.fly`, somar em `G.flyWallLost` (zerar no início da partida junto com `G.lives`). No bot (`tools/bot/bot.js:34` e `:119-122`), gravar por partida `flyLost` (vidas perdidas para voador) e `flyShare` (= flyLost / vidas perdidas totais); somar no resumo por job (`:155-158`).
5. **Nova linha de base:** `npm run build`, `npm run preview`, e regenerar `tools/baseline/out/` (bot_main_a, econ_main, smoke_main_a/b/c, como em `tools/verify/run-all.js`). Depois `npm run verify` deve dar tudo IGUAL.
6. **Medição "antes" das etapas 2 e 5:** rodar `make-jobs.js` (R2–R6 fases 5 e 10, Infinito) e `make-jobs-pares.js` com N≥40; guardar em `tools/baseline/out/voador_antes.json`. Esta tabela (vitória, onda média, flyShare) é a referência.
- **Verificação:** `npm run build`, `node --check` nos arquivos, `npm run verify` IGUAL, test-replay 6/6.

## Etapa 2 — Voador na muralha e papel da carta
1. **Vanguarda acerta voador parado** (`reachCells`, `src/battle/combat.js:411`): para todo V não-lacaio, acrescentar faixa na própria coluna cobrindo a muralha (`yMin: WALLY-0.6`, `yMax: WALLY+0.1`, `hitsFly:true`, só voadores, `prio:2`). Dano contra voador nessa faixa: `BAL.vFlyWallMul` (proposta 0,5) para V nível < 4 e 1,0 para nível ≥ 4. Criar `BAL.vFlyWallMul` em `src/data/combat.js`. Aplicar o multiplicador em `impact` (`combat.js:318-330`) junto dos bônus de voador. O desenho do alcance (`reachCells` é o mesmo do combate) mostrará a faixa.
2. **Papel da carta manda:** em `roleOf` (`src/battle/field.js:3`), usar o papel declarado (`FROLE[id].tr` > `ABIL[id].role`) quando for V, A, M ou SUP (SUP → SUPP); ARM/INV/CAT/CTRL/UTIL/TANK continuam pela arma. Atenção: `field.js` carrega antes de `ABIL`/`FROLE`? Conferir a ordem em `src/game.order.json`; se não, calcular o papel no boot depois das tabelas.
   - Efeitos: Fundibulário vira A; Fantasma A; Paladino e Valquíria SUPP; Alado precisa ser A (mudar o papel declarado dele para A) para usar `flyBonus`.
   - **Projétil visual** para quem não tem arma de tiro: Fundibulário pedra, Fantasma adaga. Só visual (`src/render/`), sem tocar na lógica.
3. Aviso "Sem antiaéreo" (`src/ui/heroes.js:281`) e `autodeck.js:42`: considerar a nova regra (V agora acerta voador parado, mas fraco: manter o aviso se não houver A/M/SUPP).
- **Verificação:** bot com os jobs da Etapa 1 → tabela antes/depois (vitória, onda, flyShare) por reino; meta: flyShare cai sem o R1/R2 passar de ~90% de vitória. Ajustar só `vFlyWallMul`. test-replay 6/6; smoke.
- **GDD:** §2 (regra de voador), §3 (papel da carta manda), §13 (riscar "Voador que ninguém acerta").

## Etapa 3 — Ouro → Essência
1. Trocar só **textos visíveis** da batalha: `src/ui/hud.js:27`, `src/battle/waves.js:41-42`, `step.js:28`, `fusion.js:72,168`, `src/services/tutorial.js:23,33`, `heroes.js:10` (Saque: "Essência extra ao abater"), descrições de Ladino (`heroes.js:33`, `abilities.js:113`), Mercador (`heroes.js:61`, `abilities.js:122`), Rei Lich (`heroes.js:142`, reescrever "vira tesouro"), Conde Vampiro (`heroes.js:64`), ceifador (`fusion-roles.js:30`), Arquiteto Sombra (`architects.js:44`), afixo (`stages.js:12`), Grimório (`grimoire.js:23,148`).
2. **Não** mexer em: `G.gold`, `PREP_GOLD_PER_SEC`, nomes de variáveis, "Baú de Ouro", liga/medalha Ouro, Colosso de Ouro, `P.coins` (Moedas).
3. Ícone: `public/img/hud/ico_essencia.webp` em `src/render/hud-art.js:14,43` no lugar de `ico_coin`; enquanto o arquivo não existir, provisório em CSS (gota cristalina azul-violeta) no `#pGold` (`index.html:262`, `base.css:347`), com `console.warn` uma vez. Cor do texto flutuante do abate (`#ffd24a`) → cor da Essência.
4. **Prompt de arte para o Thiago** (entregar no relatório): "Ícone de jogo mobile, fantasia heroica: uma gota de essência mágica cristalina, azul-violeta com núcleo dourado brilhante e pequenas faíscas, vista de frente, contorno limpo e legível em 32 px, sem texto, sem moldura, sem caixa, fundo magenta chapado #FF00FF, 1024×1024." Recorte com `tools/recortar.py`.
- **Verificação:** grep por "ouro" em `src/` deve sobrar só o permitido; smoke; GDD §2 e §7.

## Etapa 4 — Projeto dos 88 heróis (feito numa conversa de plano com o Claude, não pelo executor)
Saída: `docs/PLANO_FAMILIAS.md`, aprovado pelo Thiago antes da Etapa 5. Conteúdo:
- **Família de cada herói existente** (frente = papel de combate V; distância = A/M/SUPP), já com o papel da Etapa 2.
- **88 novos**, um por herói fundido existente, da família oposta, por linha: `id, nível, escola, nome, look (raça,traje,arma,brilho), h,h2,d,c,a, fx, desc, rec`, papel, habilidade (`ABIL` ou `FROLE`), tags de linhagem.
- Restrições: toda escola com ≥1 Atirador em cada nível 2/3/4 (onde a escola não tiver herói naquele nível, o novo pode ser da outra escola da dupla, como já acontece com arcanjoV/avatar); stats pela média do mesmo papel e nível (método da Fase B); nenhuma linhagem acima de 22%.
- Tabela **família × dupla × nível** mostrando que toda dupla forma frente e distância em todos os níveis.
- Prompts de arte prontos (folha 2×2 C/R/E/L, fundo magenta) para os 88, no padrão do GDD §10.

## Etapa 5 — Código das famílias (executor, com `docs/PLANO_FAMILIAS.md`)
- **5a Dados:** acrescentar os 88 no `ROSTER` (`src/data/heroes.js`) com campo de família; `RES[nível][dupla]` passa a `{fr:id, di:id}`. Grep por `RES[` em `src/` e `tools/` e ajustar todos os usos (Grimório, autodeck, prévia, bot, econ-sim, make-jobs). Arte: fallback = arte do herói-par + selo de família, sem quebrar.
- **5b Fusão:** em `fusionOf` (`fusion.js:2`), família do resultado = família do alvo `b`; CAT coringa (CAT+X → família de X, CAT+CAT → `di`); Deuses inalterados (`RES[5]`). A prévia da fusão mostra o herói que vai sair. O replay já grava origem e alvo (`replay.js:29`), então a ordem é determinística.
- **5c Coleção:** Grimório (88 → 176 fundidos), Maestria (`progress.js:113-118`: conferir se as porcentagens de afinidade por escola continuam justas com o dobro de heróis), autodeck (cobertura antiaérea por família), bot (`pvp.js:83` e `tools/bot`: ao fundir, escolher o alvo para manter ≥1 distância por coluna). Save: `P.found`/`P.foundR` só ganham ids novos; não muda estrutura (sem `SAVE_VER`), mas confirmar com o fixture.
- **5d Balanceamento:** bot `DET=1` N≥40 com os jobs da Etapa 1 + `make-jobs-herois.js` e `make-jobs-t4.js` incluindo os novos; níveis 4 dentro de ±15% da média; tabela antes/depois com flyShare.
- **GDD:** §3 (regra de família, tabelas 3.2–3.4 com os dois resultados), §4 (Grimório 880 versões), §8, §11.

## Etapa 6 — Arte dos 88 (Thiago)
Thiago gera com os prompts da Etapa 4; executor recorta (`tools/recortar.py`) e registra em `ART`. Até lá vale o fallback da 5a.

## Etapa 7 — Lore, falas e história
- **Textos (Claude escreve, Thiago revisa):** lore dos 88 fundidos + 8 Deuses (depois os 88 novos), em lotes por escola, em `docs/LORE.md`, seguindo a "grande história" (Partilha, Arquitetos, Abismo não é mau, Devorador = 9º Arquiteto caído, Cidadela da Partilha). Falas curtas dos 8 Arquitetos (1 frase ao usar a habilidade + falas do tutorial).
- **Código (executor):** `src/data/lore.js` com `LORE[id]` (entrar em `src/game.order.json` depois de `heroes.js`); no Grimório (`src/ui/grimoire.js`, carta ampliada) mostrar a lore se `mastVers(id)===5` (`src/meta/progress.js:116`) ou, para Deus, se descoberto; senão "🔒 Lore: obtenha as 5 versões (n/5)". Falas em `ARCH[k].fala` (`src/data/architects.js`), balão curto ao usar a habilidade (só visual). "Cidadela da Partilha" no tutorial, na tela de derrota e na história.
- **Devorador:** atualizar o GDD e o doc da história; Claude entrega 3 prompts de arte de conceito do Devorador como Arquiteto caído para Thiago escolher.

## Verificação geral (toda etapa)
`npm run build` · `node --check <arquivos>` · com `npm run preview`: `node tools/verify/smoke.js http://127.0.0.1:8765/index.html <pasta>` · `PW_CHANNEL=msedge GAME_URL=http://127.0.0.1:8765/index.html node tools/sim/test-replay.js` (6/6) · bot `DET=1` com tabela antes/depois quando tocar em combate · `npm run verify` (a partir da Etapa 1).

## Riscos
- 88 heróis é o maior acréscimo do jogo: Grimório e Maestria dobram de tamanho (contas serão zeradas no lançamento; sem recompensa retroativa).
- Mudar o papel de combate (Etapa 2) altera heróis já calibrados: medir Paladino, Valquíria, Fundibulário e Fantasma no benchmark.
- Vanguarda acertando voador pode deixar os reinos fáceis de novo: só ajustar `vFlyWallMul`, e só depois do bot.
- Bot hoje não escolhe alvo de fusão; sem a 5c ele não mede as famílias.
