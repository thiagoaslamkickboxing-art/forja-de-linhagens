# Prompt para o Antigravity: Cidadela, Fase 2

```
Tarefa: implementar a FASE 2 da Cidadela da Partilha: os 6 prédios que faltam (Nove Tronos, Torre das Provas, Campo de Treino, Jaula dos Chefes, Quadro do Arauto, Salão da Glória) e os 8 santuários.

LEIA ANTES, nesta ordem:
1. CLAUDE.md: regras do projeto (save com migração, partida repetível, fallback de arte, validação).
2. docs/PLANO_CIDADELA.md: §1 (o que cada prédio abre), §2 (sem poder), §5 Etapa 6 (santuários), §5.1 (a Fase 2 e o parágrafo "Layout da Fase 2").
3. src/data/citadel.js, src/meta/citadel.js, src/ui/citadel.js e src/styles/citadel.css. A Fase 1 já está pronta e publicada; você só acrescenta.

GIT:
- Trabalhe na `main` local. Um commit por etapa, em português. NÃO faça push.
- Antes de começar, rode `git status`: precisa estar limpo. Se não estiver, pare e avise.

O QUE JÁ ESTÁ PRONTO (não refaça):
- Todas as 94 artes estão em public/img/cid/ (<prédio>_<1-4>.webp e san_<escola>_<1-4>.webp). Não mexa nelas.
- O layout está pronto. A cena tem 3 planaltos (o original no meio e um espelhado de cada lado), e os lugares de cada prédio e santuário estão em CID_P2_LOTS e CID_SAN_LOTS (src/data/citadel.js). A cena já monta os prédios da Fase 2 e os santuários quando CID_P2_ON é verdadeiro. Para testar antes de ligar de vez: localStorage.setItem("cid-p2","1") e recarregar. NÃO mude os lotes nem os tamanhos. Se algo não couber num tamanho de tela, pare e descreva com print.
- Os requisitos dos prédios da Fase 2 já são calculados em cidReqProgress (src/meta/citadel.js): archs, semanal, treino, bosses, diario, maxHeroLv. Os contadores diário e semanal (cidTrackDaily e cidTrackWeekly) já são chamados no src/battle/finish.js.
- Os valores da economia dos 6 prédios (req.vals, cost, minutes, chest) continuam null. Quem calibra é o Claude, depois de você. Com null, o painel mostra "Em breve"; isso é o esperado.

ETAPAS:

Etapa 1. Ligar a Fase 2 na cena.
- CID_P2_ON passa a ser true (tire a leitura do localStorage).
- Confira que os 11 prédios e os 8 santuários aparecem, que o arrasto vai de uma ponta à outra e que, ao abrir, a cena mostra o planalto do meio (a Forja e os prédios da Fase 1).
- Os prédios dos Desafios (Torre, Treino, Jaula, Arauto) ficam bloqueados até o Reino 1, Fase 10, como o Coliseu. cidLockReason já faz isso.

Etapa 2. Desafios no prédio certo.
- Hoje setChalFilter(modes) (src/ui/challenges.js) só guarda o filtro: renderChallenges NÃO o usa, e o carrossel sempre mostra os 8 cartões (CHAL_N = 8). Faça o filtro funcionar: com filtro, o carrossel e a grade de nomes mostram só os modos do filtro, e goChalCard/updateChalNav respeitam a quantidade filtrada. Sem filtro, nada muda.
- Os modos são esc, daily, weekly, puzzle, boss, loan, onehp e speed. Cada prédio abre o seu filtro (cidOpenTarget já faz a chamada):
  - Coliseu: só a Escalada (esc).
  - Torre: weekly.
  - Campo de Treino: puzzle, loan, onehp e speed.
  - Jaula: boss.
  - Quadro do Arauto: daily.
- O Coliseu hoje chama setChalFilter(null) (todos os modos, como na Fase 1). Mude para ["esc"].
- Toda tela aberta por um prédio volta para a Cidadela do mesmo jeito que as telas da Fase 1 voltam hoje.
- Ao sair dos Desafios por outro caminho (botão Voltar do Android, outra aba), o filtro é limpo.

Etapa 3. Salão da Glória e Nove Tronos.
- Glória (opens:"profile"): abre openProfile(), com o ranking que já existe.
- Nove Tronos (opens:"arch"): abre a aba Arquitetos (cidOpenTarget já faz isso). A Forja continua abrindo a aba Heróis, e os Arquitetos continuam acessíveis por ela.
- O perfil e o ranking continuam também no ícone do topo. Nada some.

Etapa 4. Santuários (Etapa 6 do plano).
- Escreva cidSanStage(s) em src/meta/citadel.js. O estágio sai da Afinidade da escola: p = schAffinPct(s) (src/meta/progress.js). Estágio 1 se p < 0,25; 2 se p ≥ 0,25; 3 se p ≥ 0,5; 4 se p ≥ 0,75. Use as faixas de AFFIN (src/data/mastery.js), sem copiar os números. Nada vai para o save: calcule na hora.
- Escreva openCidShrine(s), que a cena já chama ao tocar no santuário. Abre um painel no mesmo estilo do painel dos prédios, com:
  - nome ("Santuário de " + SCH[s].n) e a arte do estágio atual;
  - Afinidade: % atual, bônus atual (schAffinBonus) e próxima faixa (schAffinNext);
  - o Deus da escola (godOfSch(s)): se descoberto (godFound), nome e trecho da lore (LORE em src/data/lore.js); se não, "Deus ainda não descoberto";
  - botão "Ver heróis de <escola>": abre a coleção (aba Heróis) já filtrada pela escola, usando o filtro de escola que já existe (fSch, em src/ui/heroes.js);
  - se for a Escola da Semana (weekSchool() === s), uma linha com weekSchoolBonusText().
- Santuário não tem obra, custo nem baú: sobe sozinho com a Afinidade.
- Selo: o santuário da Escola da Semana brilha (classe CSS, sem caixa nem pílula, como os nomes dos prédios).
- O botão Voltar do Android fecha o painel (src/ui/back-guard.js, como o painel dos prédios).

Etapa 5. Guias.
- src/data/guides.js e src/services/coach.js: se algum guia ou dica aponta para "Desafios" no Coliseu, ajuste para o prédio certo. Acrescente um guia curto na primeira vez que o jogador vê a Fase 2: "A Cidadela cresceu: arraste para os lados para ver os novos prédios e os santuários."
- tools/verify/guides.js e tutorial.js precisam passar.

REGRAS QUE NÃO PODEM QUEBRAR:
- Nenhum prédio nem santuário dá poder ou conveniência. O santuário só MOSTRA a Afinidade, que já existe; não cria bônus novo.
- Nada da Cidadela entra na lógica da batalha. tools/sim/test-replay.js precisa dar OK em todos os cenários.
- Nomes sem caixa, pílula ou moldura: texto com brilho.
- Sem SAVE_VER novo: a Fase 2 não precisa de campo novo no save. Se você achar que precisa, pare e descreva antes.
- Não invente valores de economia. Ficam null.
- Uma coisa de cada vez: se precisar mudar algo fora deste prompt, pare e descreva antes de fazer.

VALIDAÇÃO (ao fim de cada etapa e no final):
- npm run build e node --check nos arquivos tocados.
- tools/verify/smoke.js; tools/verify/tutorial.js e guides.js nos 5 tamanhos.
- tools/sim/test-replay.js: todos OK. Se faltar o navegador do Playwright, pare e peça ao Thiago para autorizar `npx playwright install`; não pule o teste.
- Teste à mão:
  - cada um dos 11 prédios abre a tela certa, com o filtro certo nos Desafios;
  - cada santuário abre o painel com a % de Afinidade igual à do perfil;
  - um save com Afinidade alta mostra santuários em estágios maiores.
- Prints da cena em 360×640, 390×844 e 768×1024: nas duas pontas e no meio, com todos os prédios no estágio 4 (para isso, mude P.cid.b só no console; nunca no código).

AO TERMINAR, responda com:
- os commits (hash e uma linha cada);
- os arquivos e as funções que mudaram;
- o resultado de cada teste;
- o que ficou fora do plano ou não funcionou;
- a atualização do GDD.md (aplicada ou sugerida).
```
