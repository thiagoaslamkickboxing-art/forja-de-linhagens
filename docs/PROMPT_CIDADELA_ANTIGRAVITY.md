# Prompt para o Antigravity — Cidadela, Fase 1

```
Tarefa: implementar a FASE 1 da Cidadela da Partilha (a Cidadela vira a tela principal do jogo).

LEIA ANTES, nesta ordem:
1. CLAUDE.md (regras do projeto: save com migração, partida repetível, fallback de arte, validação).
2. docs/PLANO_CIDADELA.md: o plano completo e aprovado. Siga as Etapas do §5 com o recorte da Fase 1 do §5.1.
3. docs/ARTE_CIDADELA.md: §6.1 (situação de cada arte e como usar cada camada) e §7 (nomes finais).

GIT:
- Crie o branch `cidadela` a partir do branch atual (`capacitor`).
- Um commit por etapa, em português. NÃO faça push e NÃO mescle em outro branch.

O QUE ENTRA NA FASE 1:
- Prédios: Forja, Mercado, Biblioteca, Coliseu (com os 8 Desafios, até a Fase 2) e Muralha. Mais as ilhas no horizonte, os baús no pátio e as camadas da cena.
- Etapas do §5: 1, 2, 3, 4, 5, 7 e 8. A Etapa 6 (santuários) NÃO entra. A Etapa 9 (calibração) NÃO é sua: é do Claude.
- Na CID_B, os 11 prédios já existem, mas os 6 da Fase 2 ficam com phase:2 e não aparecem na cena (nem como ruína).

ARTE (Etapa 0, antes da Etapa 2, num commit só):
- Os brutos estão em img/novas/cidadela/ (pasta fora do git). Leve-os para public/img/cid/ com os nomes do §7 do ARTE_CIDADELA.md (ex.: cid_forja_4.webp → forja_4.webp; cid_muralha_2_recortada.png → muralha_2.webp; cid_montanhas_recortada.png → montanhas.webp; cid_ceu.webp → ceu.webp; cid_nevoa.webp → nevoa.webp; cid_andaimes_recortada.png → andaimes.webp). Converta tudo para WebP.
- Quando houver uma versão `_recortada.png`, use ELA, e não o .webp de mesmo nome (este ainda tem o fundo magenta).
- Amplie biblio_4 (1125×1500) e torre_1 (844×1125) para 1500×2000 (mesma proporção).
- NÃO corte as bordas vazias de cada estágio: todos os estágios de um prédio usam o canvas inteiro, para o prédio crescer no mesmo lugar ao trocar de estágio. O tamanho de cada prédio na cena é um número de escala por prédio na CID_B (a Forja é o maior).
- A Torre (torre_1..4) entra em public/img/cid, mas não aparece na Fase 1.
- img/cid entra no pacote Completo, não no Essencial (build/gen-assets.mjs). Meça o APK antes e depois.
- Muralha da batalha: qual arte vale para cada estágio fica numa tabela editável, WALL_STAGE em src/data/citadel.js. Aprovado pelo Thiago: {1:"pedra", 2:"reforcada", 3:"atual", 4:"runas"}, em que "atual" = os wall_0..3 de hoje. Arquivos: public/img/hud/wall_<material>_<0-3>.webp, com o mesmo tamanho dos wall_0..3 (480×253). Hoje só existem as intactas (_0) de pedra, reforcada e runas (img/novas/cidadela/wall_*_0_recortada.png). Se faltar um estado de dano de um material, usar a muralha de hoje no lugar. A Etapa 7 tem que funcionar só com os arquivos de hoje.

VALORES DA ECONOMIA:
- Requisitos, custos, tempos e baús ficam null na CID_B (o Claude calibra depois com o econ-sim).
- Para testar as obras, crie uma tabela de teste CID_DEV (custo 1 moeda, tempo 1 minuto, baú de Madeira), ativa SÓ quando o modo desenvolvedor já existente do jogo estiver ligado. Nunca ativa para um jogador comum.

REGRAS QUE NÃO PODEM QUEBRAR:
- Nenhum prédio dá poder nem conveniência: a obra muda a arte e paga um baú, só isso.
- Nada da Cidadela entra na lógica da batalha. A muralha da batalha é só desenho, lida uma vez no início da partida. tools/sim/test-replay.js precisa dar OK em todos os cenários.
- Ícones e nomes dos prédios SEM caixa, pílula ou moldura: texto com brilho (regra do Thiago).
- Cena em DOM + CSS (translate3d por camada), não em Pixi nem em canvas. Giroscópio e primeiro plano desligados com prefers-reduced-motion e na qualidade baixa.
- Uma coisa de cada vez: se precisar mudar algo fora do plano, pare e descreva antes de fazer.

VALIDAÇÃO (ao fim de cada etapa e no final):
- npm run build e node --check nos arquivos tocados.
- tools/verify/smoke.js; tools/verify/tutorial.js e guides.js nos 5 tamanhos (a Etapa 8 mexe no tutorial e nos guias).
- tools/sim/test-replay.js: todos OK. Bot DET=1 contra um build do branch capacitor: as partidas iguais.
- Save: carregar um save v12 sem perder nada; uma obra que termina com o app fechado conclui ao abrir.
- Prints da cena em 360×640, 390×844 e 768×1024.

AO TERMINAR, responda com: commits (hash + uma linha cada), arquivos e funções mudados, resultado de cada teste, tamanho do APK antes e depois, o que ficou fora do plano ou não funcionou, e a atualização do GDD.md (aplicada ou sugerida).
```
