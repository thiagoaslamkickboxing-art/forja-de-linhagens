# Forja de Linhagens: como transformar o jogo num produto que vende

> Análise feita em 29–30/11/2026 sobre o código e o GDD da branch `etapa3`. Os números **do jogo** foram lidos do código ou calculados com `tools/econ-sim.js`. Os números **de mercado** (retenção, ARPDAU, CPI) são **hipóteses de trabalho**, não dados medidos. Eles servem para mostrar a ordem de grandeza e o que precisa ser medido. Nada aqui foi implementado.

---

## 1. Veredito

O jogo já tem coisas que muitos jogos de loja não têm:
- um núcleo com gancho de verdade: descobrir o que cada fusão vira, em 270 versões, até chegar aos Deuses com vídeo;
- conteúdo para semanas: 60 fases, Infinito, Desafios e Escalada;
- arte consistente;
- uma base técnica sólida: build, simulador headless e save na nuvem.

**Hoje ele não vende nada por cinco motivos, todos resolvíveis, nesta ordem de gravidade:**

1. **Não há como pagar.** Não existe compra com dinheiro real nem anúncio. As gemas só vêm de graça.
2. **Ninguém encontra o jogo.** Um PWA num `workers.dev` não aparece em loja nem em busca. A distribuição real de jogos mobile acontece no Google Play e na App Store.
3. **Você não sabe o que acontece com os jogadores.** Não há analytics. Sem retenção D1, D7 e D30 e sem funil do tutorial, toda decisão é chute.
4. **O cliente é a autoridade.** Save, moedas e gemas ficam no `localStorage` e são enviados à nuvem como o cliente mandar. Para um jogo grátis sem venda, tudo bem. Com compra real, ranking ou PvP, é inaceitável: qualquer um edita o save.
5. **Só existe em português.** O mercado de língua portuguesa é uma fração do de inglês mais espanhol. Os textos estão espalhados no código, sem sistema de tradução.

**Caminho recomendado (detalhado na seção 9):**

| Passo | Prazo estimado | O quê |
|---|---|---|
| 1 | 2 a 4 semanas | Medir e preparar. |
| 2 | 1 mês | Android no Google Play em teste fechado. |
| 3 | junto | Monetização justa: anúncios recompensados, pacotes de gemas, passe de temporada e cosméticos. |
| 4 | — | *Soft launch* no Brasil com **metas numéricas** para continuar. |
| 5 | — | Só então inglês, espanhol, iOS e divulgação paga. |

---

## 2. Diagnóstico do produto

### Forças (o que vende)
- **Descoberta:** fusão por dupla de escolas, raridade sorteada e Grimório com 270 versões. É o mesmo motor de coleção de Pokémon e Clash: um "o que será que sai?" a cada partida.
- **Deuses com vídeo:** são o melhor material de divulgação. Um clipe de 15 s de "fusão divina" serve como anúncio e como post de TikTok.
- **Reações elementais e linhagens:** dão profundidade de deck sem complicar a partida. O jogador casual ignora, o dedicado otimiza.
- **Volume de conteúdo:** 60 fases, Infinito, Desafios, Escalada, 37 heróis-base, 54 de fusão e 6 Deuses.
- **Base técnica:**
  - bot determinístico e econ-sim, para mexer em balanceamento com segurança (poucos estúdios pequenos têm isso);
  - PWA pronto para empacotar com Capacitor;
  - sons e efeitos novos já no ar.

### Fraquezas que pesam em vendas
| Fraqueza | Por que pesa | Correção |
|---|---|---|
| Sem compra real nem anúncio | Receita zero. | Seção 5. |
| Sem analytics | Não há como saber se a mudança X melhorou ou piorou. | Firebase Analytics (já usa Firebase). |
| Cliente como autoridade | Compra e ranking seriam fraudados no 1º dia. | Validação no servidor (Cloud Functions). |
| Só PT-BR, texto no código | Mercado limitado. | Sistema de tradução (`t("chave")`). |
| Jogo fácil (relato seu) | Sem dificuldade não há motivo para evoluir carta, e sem isso não há motivo para gastar. | Chefes exigindo evolução (proposta pendente). |
| Inflação de moedas | Jogador médio tem cerca de 236 mil moedas no dia 60. Evoluir os 37 heróis até o nível 10 custa 157 mil. A moeda perde valor no meio do jogo. | Novos ralos de moeda (seção 6). |
| Arte gerada por IA | Google Play aceita. Steam exige declarar. Parte do público rejeita, e o risco de imagem é real. | Declarar com transparência; retocar à mão os ativos mais vistos (ícone, Deuses). |
| Nome em português | "Forja de Linhagens" não funciona em inglês para ASO. | Nome internacional (ex.: *Lineage Forge*, *Forge of Legends*) com o nome BR mantido no Brasil. Conferir marca registrada antes. |

---

## 3. Mercado e posicionamento

- **Gênero:** *merge lane defense* com deck, a mesma família de Rush Royale e Random Dice. A categoria é comprovada, mas os líderes vivem de **PvP e cooperativo em tempo real**, coisa que exige servidor e equipe.
- **Onde o Forja é diferente:**
  - campanha *single-player* com história de reinos;
  - **descoberta de fusões e Deuses**, em vez de dados abstratos;
  - arte de personagens com carisma.
- **Posicionamento recomendado:** "o jogo de fusão de heróis que você joga no seu ritmo: sem pagar para vencer, com Deuses para descobrir". Nada de competir em PvP em tempo real agora; isso é briga de estúdio grande.
- **PvP assíncrono** (enfrentar o deck salvo de outro jogador, sem tempo real) é o meio-termo viável mais tarde. Dá competição sem servidor de partida, só validação.

---

## 4. A economia atual em números (lidos do código)

| Item | Valor |
|---|---|
| Gemas grátis por semana (calendário 75 + diárias 35 + semanais 100) | **≈ 210 g**, ou seja, 1,17 Baú de Ouro por semana |
| Chance de ao menos 1 Lendário num Baú de Ouro (8 sorteios de 0,5%) | **3,9%** |
| Baús de Ouro esperados por carta Lendária (com garantia em 20) | **≈ 14 baús, ≈ 2.500 g**, cerca de **12 semanas** jogando só de graça |
| Carta Lendária pela oferta do dia | **350 g**: 7× mais barata que pelo Baú de Ouro |
| Carta Lendária pelo Baú Lendário (900 g, 6 sorteios de 30%) | **≈ 500 g** por carta |
| Cartas até o nível 10: Comum / Raro / Épico / Lendário | 557 / 311 / 171 / **89** |
| Moedas para levar 1 herói ao nível 10 | 4.255 (as mesmas para qualquer raridade) |

**O que esses números dizem:**
- **Lendário é o ralo infinito.** Levar 1 Lendário ao nível 10 exige 89 cartas, ou cerca de **31 mil gemas** se todas viessem da oferta do dia. Para monetizar é bom (sempre há o que comprar), mas o jogador grátis precisa *sentir* progresso.
  - **Sugestão:** fragmentos de Lendário. Duplicatas de Épicos no nível máximo viram fragmentos, e X fragmentos viram 1 carta Lendária à escolha.
- **A oferta do dia desvaloriza o Baú de Ouro** para quem busca Lendário. Hoje isso é bom para o jogador e não atrapalha. Com dinheiro real, a ordem de valor precisa ser intencional: oferta do dia para uma carta específica, baú para variedade.
- **As moedas sobram.** Abaixo, ralos que não vendem poder.

---

## 5. Monetização proposta (justa, nada de "pague para vencer" na campanha)

Princípio: **o jogador grátis termina a campanha; quem paga vai mais rápido, ganha visual e conforto.** É o que mantém boas avaliações (nota ≥ 4,3 na loja), e a nota é o que traz instalação orgânica.

### 5.1 Anúncios recompensados (o jogador escolhe assistir)
Essa é a maior fonte de receita em jogo casual no Brasil, onde pouca gente paga.
- **Usos:**
  - dobrar a recompensa de uma vitória (1×/fase);
  - acelerar 30 min do baú no altar (até 3×/dia);
  - **reviver a muralha com 30% uma vez por fase** (não vale em Desafio nem na Escalada);
  - +1 oferta do dia.
- **Sem anúncio forçado** (intersticial) nas primeiras 2 semanas do jogador. Depois, no máximo 1 a cada 3 partidas, e só para quem nunca comprou.
- Comprar qualquer pacote **remove os intersticiais** para sempre. Isso costuma converter.

### 5.2 Pacotes de gemas (escada de preços em R$; ajustar depois com dados)
| Pacote | Preço | Gemas | Gemas/R$ |
|---|---|---|---|
| Punhado | R$ 4,90 | 80 | 16 |
| Bolsa | R$ 9,90 | 180 (1 Baú de Ouro) | 18 |
| Baú | R$ 24,90 | 500 | 20 |
| Cofre | R$ 49,90 | 1.100 | 22 |
| Tesouro | R$ 99,90 | 2.400 | 24 |

- **Pacote inicial (uma vez, 72 h depois do tutorial):** R$ 7,90 por 300 gemas, 1 Baú de Ouro, 1 Épico à escolha e moldura exclusiva. É o melhor custo-benefício da loja e serve para converter o 1º pagamento, que é o mais difícil.

### 5.3 Passe da Forja (temporada de 4 semanas, junto com a Escalada que já existe)
- **Trilha grátis e trilha paga** (R$ 19,90), com cerca de 30 níveis alimentados pelo XP das partidas.
- **A trilha paga dá:**
  - gemas que somam ~150% do preço;
  - cartas;
  - **1 cosmético exclusivo da temporada.**
- É a receita mais **previsível**. Retém melhor que gema solta porque dá um objetivo diário.

### 5.4 Cosméticos (o PixiJS é o que torna isto possível)
- **Efeitos de fusão alternativos** (cor, partículas, anel): a camada GPU já tem `GPUFX.fuse`, então é questão de ter temas.
- **Muralhas e castelos**, molduras de carta, fundo do menu, **auras dos Deuses** e emotes na Escalada.
- Não mexem em balanceamento, não geram reclamação de "pague para vencer" e vendem bem para quem ama o jogo.

### 5.5 O que NÃO fazer
- **Não vender baú por dinheiro direto.** Vender gemas e deixar o jogador escolher o baú já é o padrão de mercado.
  - Há discussão regulatória sobre *loot box* para menores no Brasil e na Europa.
  - Mantenha as **probabilidades sempre visíveis** (o jogo já mostra; ótimo).
- **Não dar Lendário à venda direta** nas 2 primeiras semanas do jogador. Isso mata a descoberta, que é o gancho.

---

## 6. Ralos de moeda (dar valor às moedas que sobram)
- **Encantamento de carta:** depois do nível 10, níveis de estrela (+2% por estrela, sem afetar campanha nem Escalada, só o Infinito).
- **Rerolar a oferta do dia** com moedas, a preço crescente.
- **Catalisadores de partida:** item consumível que garante a escola da próxima invocação. Só fora da Escalada.
- **Cosméticos básicos** comprados com moedas, e os raros com gemas.
- **Entrada em desafios especiais** com recompensa maior.

---

## 7. Contas de receita (cenários com hipóteses explícitas)

**Modelo:**
- curva de retenção em lei de potência ajustada por D1 e D30, somada em 180 dias = dias ativos por jogador;
- LTV = dias ativos × ARPDAU (receita por usuário ativo por dia);
- 15% para a loja (Google cobra 15% até US$ 1 milhão por ano);
- câmbio US$ 1 = R$ 5,50.

| Cenário | D1 | D30 | ARPDAU (US$) | Dias ativos/jogador | LTV (US$) | Receita líquida: 10 mil / 100 mil / 1 milhão de instalações | CPI máximo para empatar |
|---|---|---|---|---|---|---|---|
| Conservador (só anúncio, retenção fraca) | 30% | 3% | 0,015 | 5,2 | 0,08 | R$ 3,7 mil / 37 mil / 365 mil | US$ 0,07 |
| **Base** (anúncio + gemas) | 38% | 5% | 0,035 | 7,9 | 0,28 | **R$ 13 mil / 130 mil / 1,3 milhão** | US$ 0,24 |
| Otimista (passe + cosméticos + boa retenção) | 45% | 8% | 0,07 | 12,1 | 0,85 | R$ 40 mil / 397 mil / 4 milhões | US$ 0,72 |

**O que isso ensina:**
1. **O dinheiro está na retenção, não no preço.** Do cenário conservador ao otimista, o LTV sobe 11×, e a maior parte disso vem de D1 e D30, não de cobrar mais.
2. **Divulgação paga (UA) só se paga no cenário otimista.** Até medir que o jogo está lá, a estratégia é **orgânica**: loja (ASO), vídeos curtos dos Deuses, criadores de conteúdo BR e comunidade (Discord).
3. **Escala:** 10 mil instalações rendem pouco em qualquer cenário. O objetivo do *soft launch* não é dinheiro, é **medir D1, D7, D30 e ARPDAU** para saber em qual linha você está.

**Metas para avançar do *soft launch* para o lançamento global (*gates*):**
- D1 ≥ 35%, D7 ≥ 12%, D30 ≥ 4%;
- conclusão do tutorial ≥ 80%;
- nota na loja ≥ 4,3;
- falhas (crash/ANR) < 1%.

Se não bater, o investimento vai para retenção, não para divulgação.

---

## 8. Retenção: o que fazer no jogo

**Primeira sessão (decide o D1)**
- Medir o funil: abrir → tutorial → 1ª vitória → 1º baú → 1ª fusão nível 2 → fase 1-5.
- Os primeiros 10 minutos precisam ter:
  - 1 fusão com "NOVA VERSÃO!";
  - 1 abertura de baú (a nova animação ajuda muito);
  - o Deus do Sol do tutorial como promessa.
- Cortar tudo que não leva a isso.

**Primeira semana (decide o D7)**
- O calendário de 7 dias já existe; garantir que o dia 7 seja memorável (Épico à escolha).
- Missões diárias de 5 a 10 minutos.
- **Notificação local** (com Capacitor): "Seu baú de Ouro está pronto".

**Primeiro mês (decide o D30)**
- A temporada da Escalada com o passe.
- Eventos semanais com **herói por tempo limitado** (reaproveita fusões existentes com regras novas).
- Ranking global da Escalada, validado no servidor.
- Coleção: recompensa por completar uma escola no Grimório.

**Social (depois do *soft launch*)**
- PvP assíncrono "Duelo de Muralhas".
- Clãs só se os números pedirem.

---

## 9. Plano de execução

| Fase | Duração estimada | Entregas | Como saber se deu certo |
|---|---|---|---|
| **0. Medir e preparar** | 2–4 semanas | Firebase Analytics (eventos do funil); Crashlytics ou registro de erros; política de privacidade (LGPD); **excluir conta** dentro do jogo (o Play exige); balanceamento "chefe exige evoluir"; ralos de moeda | Painel com o funil funcionando |
| **1. Android** | 3–4 semanas | Capacitor (Android); ícone e splash; notificações locais; página da loja (título, descrição, 8 capturas, vídeo de 30 s com os Deuses); **teste fechado** (contas pessoais novas no Play precisam de **12 testadores por 14 dias** antes da produção; confirmar a regra atual) | App instalável pela loja; teste fechado cumprido |
| **2. Monetização** | 3–4 semanas | AdMob (recompensado); Google Play Billing; **validação de compra no servidor** (Cloud Functions + API do Play); gemas creditadas pelo servidor; passe da Forja; loja de cosméticos | 0 compras fraudadas nos testes; recibo validado |
| **3. Soft launch BR/PT** | 4–8 semanas | Lançamento só no Brasil e em Portugal; atualizações semanais guiadas por dados | Metas da seção 7 |
| **4. Global** | contínuo | Tradução EN + ES (o sistema de tradução pode ser feito antes); iOS (exige Mac ou build na nuvem e US$ 99/ano); PvP assíncrono; divulgação paga só se o LTV ≥ 1,5× o CPI | LTV/CPI, receita mensal |

**Custos fixos mínimos**
- Google Play: US$ 25 uma única vez.
- Apple: US$ 99 por ano.
- Firebase: plano Blaze, pago conforme o uso. Pequeno no começo, mas **Cloud Functions exige o Blaze**.
- Domínio próprio: cerca de R$ 40 por ano.
- Cloudflare: já está ok.

---

## 10. Riscos e premissas frágeis (leia antes de investir dinheiro)

1. **As hipóteses de mercado da seção 7 não foram medidas.** O *soft launch* existe para trocá-las por números reais. Não invista em divulgação antes disso.
2. **Fraude:** sem servidor validando compras, gemas e ranking, a primeira compra com dinheiro real abre a porta para editar o save. O save na nuvem confia no cliente. Para gemas pagas, o **saldo pago precisa morar no servidor**.
3. **O código de desenvolvedor como hash SHA-256 no cliente** pode ser quebrado por força bruta se o código for curto, e de qualquer forma o `localStorage` é editável. Na versão de loja, **remova os códigos de dev** do build de produção.
4. **Loot box e menores:** risco regulatório crescente. Probabilidades visíveis, sem venda direta de baú e classificação etária correta (IARC).
5. **Arte de IA:** confira os termos da ferramenta usada quanto a uso comercial, e declare na Steam se um dia for para PC.
6. **Escopo:** você é uma pessoa, com IA ajudando. PvP em tempo real, clãs e chat são projetos de equipe; ficam fora até o jogo provar retenção.
7. **Desempenho em celular fraco:** o público brasileiro tem muitos aparelhos de entrada. A camada PixiJS tem modo de desligar, e o "Efeitos: Baixo" deve virar o padrão automático em aparelho fraco (medir fps nos primeiros 30 s).

---

## 11. Próximos passos concretos (em ordem)

1. **Testar a branch `etapa3`** (`?pixi=1` no preview) e decidir se o PixiJS segue para unidades, inimigos e tiros.
2. **Aprovar o balanceamento** "chefe exige evoluir carta". É ele que dá motivo para gastar.
3. **Analytics + exclusão de conta + política de privacidade** (Fase 0). Pequeno e destrava todo o resto.
4. **Sistema de tradução** (`t("chave")`) e extração dos textos. Mecânico, dá para fazer em lotes com verificação automática.
5. **Capacitor Android + teste fechado.** Instale o Android Studio no PC (eu configuro o resto).
6. **Monetização com validação no servidor**, na ordem anúncio recompensado → pacotes → passe → cosméticos.

Se quiser, transformo qualquer item acima num plano técnico detalhado (arquivos, riscos e testes), como fizemos na modularização.
