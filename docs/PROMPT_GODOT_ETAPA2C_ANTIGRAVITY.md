# Prompt — Etapa 2c: correção do sorteio fora da batalha (colar no Antigravity)

---

A Etapa 2b passou nos 25 testes, mas a revisão achou um problema que os testes não cobrem, porque eles sempre passam uma semente fixa. Corrija antes da Etapa 3. Leia `D:\Forjaheroes\Forjaheroes\AGENTS.md` antes. Mesmas regras de sempre: HTML só leitura, sem commit, sem push, sem addons, não ajustar referência para passar.

## O problema
1. **Partida sem semente.**
   - Em `logica/batalha/partida.gd` (por volta da linha 285), quando nem `spec.seed` nem `ph.seed` existem, a semente vira **0**.
   - No HTML (`src/battle/field.js:42`), ela é sorteada com `Math.floor(Math.random()*1e6)`.
   - No jogo real, toda partida de campanha sairia igual.
2. **O meta usa o gerador da batalha.**
   - `altar.gd`, `passe.gd` e `fim_batalha.gd` chamam `Aleatorio.rnd()`, que é o mesmo fluxo da partida.
   - No HTML, esses sorteios usam `Math.random`, que é independente da partida.
   - Fora da batalha, o fluxo está onde a última partida parou, ou começa em 0 ao abrir o app. Resultado: baús previsíveis, e o mesmo resultado a cada abertura do jogo.

## O que fazer
1. **Dois fluxos separados em `logica/aleatorio.gd`:**
   - **Fluxo da partida:** o atual, com semente, `rnd_seed`/`rnd`. É usado **só** pela lógica da batalha, exatamente como hoje, sem mudar a paridade da 2a.
   - **Fluxo do jogo:** equivalente ao `Math.random` do JS. Novo, independente. Exemplos: `Aleatorio.jogo()` devolve um float em [0,1) e `Aleatorio.nova_semente()` devolve `floor(jogo()*1e6)`.
     - Em produção, ele começa com uma semente imprevisível, uma vez por abertura do app (ex.: `Crypto.new().generate_random_bytes(8)`, ou `Time.get_ticks_usec()` combinado com `Time.get_unix_time_from_system()`).
     - Nos testes, dá para fixar a semente (ex.: `Aleatorio.fixar_semente_jogo(s)`).
     - Use o mesmo algoritmo de 32 bits do `rnd` (outra instância de estado), para o Node conseguir reproduzir nos testes.
2. **Auditoria de `Math.random` no HTML:** liste **todas** as chamadas em `src/`, classificadas em:
   - **(a) Visual:** partículas, animação, som. Não são portadas.
   - **(b) Lógica fora da partida:** baús, bolsa, passe, autodeck, sementes de partidas novas (`field.js:42`, `pvp.js:130`) e qualquer outra que mude o `P` ou escolha uma semente. Elas passam a usar o **fluxo do jogo**.
   - **(c) Dentro da partida, mas que mudam a lógica:** se existir alguma, pare e me avise com o arquivo e a linha.
3. **Corrija os usos:**
   - Toda chamada da categoria (b) usa o fluxo do jogo.
   - O `fim_batalha.gd` deve usar o fluxo que o JS usa em cada ponto. Exemplo: o `nextSpec.seed` do desafio "loan" usa `rnd()` no JS, então continua no fluxo da partida. Confira cada sorteio do `finish` um por um contra o JS.
   - A semente de partida nova (sem `seed`) vem de `Aleatorio.nova_semente()`.
4. **Referências:**
   - No `ferramentas/gerar_meta.js`, troque o atalho `Math.random = () => rnd()` por um **segundo gerador** com o mesmo algoritmo e estado próprio, com a mesma semente fixa que o teste usa no Godot. Assim, o teste prova a separação dos dois fluxos.
   - Regenere as referências do meta.
5. **Testes novos:**
   - **Partidas diferentes:** duas partidas iniciadas sem semente, com o fluxo do jogo em produção, têm sementes diferentes.
   - **Baús independentes:**
     - Abrir um baú não muda o estado do fluxo da partida.
     - Jogar uma partida não muda o estado do fluxo do jogo.
   - **Os 25 testes anteriores continuam passando.** Os de batalha, sem regenerar as referências da 2a.
6. **`AGENTS.md`:** documente a regra dos dois fluxos (qual usar onde) e substitua a frase "todo sorteio passa por um gerador com semente" por essa regra.

## Ao terminar, responda com
- A tabela da auditoria de `Math.random`: arquivo:linha, categoria (a/b/c) e o que foi feito.
- Cada sorteio do `finish` e o fluxo que ele usa (com a linha do JS que justifica).
- A saída completa do executor de testes.
- O que exigiu decisão sua.
