# Plano: partida abandonada conta como derrota

> Escrito em 10/12/2026 a partir do código do branch `capacitor` (= `main` + app Android). **Só plano; nada foi implementado.** Mexe no save (`P`), então precisa de aprovação antes (CLAUDE.md, item 1).

## 1. O problema, no código de hoje

**Por onde o jogador sai no meio da partida:**
1. Botão **"Sair para o mapa (perde a fase)"** no menu de pausa: `$("bQuit")` em `src/ui/reveals.js:69` chama `goHome()`.
   - `goHome()` (`src/ui/home.js:127`) só faz `G=null`: **não chama `finish()`**, não registra nada e não aplica nenhuma perda. O texto "perde a fase" não é verdade hoje.
2. **Fechar o app ou a aba, recarregar, ou o Android matar o app em segundo plano.** `G` não fica salvo, então a partida simplesmente some.
3. **PvP:** `pvpQuit()` (`src/battle/pvp.js:246`) também vai para `goHome()` sem registrar derrota.

**Onde sair compensa (é aqui que a taxa de vitória fica falsa):**

| Modo | Derrota normal (`finish(false)`) | Sair hoje |
|---|---|---|
| **Escalada** | −20 Brasões (`ESC_LOSS`) e `P.esc.l++` | nada: não perde Brasões nem conta D |
| **Desafio semanal** | sequência volta à Etapa 1 | a sequência e a muralha da etapa continuam |
| **PvP (teste)** | −troféus e `duel.l++` | nada |
| Campanha, Infinito, outros desafios | sem contador de derrotas (só `track("wins")`); paga moedas e XP pelas ondas | nada |

Hoje o jogo **não tem contador geral de derrotas**: a "taxa de vitória" só existe na Escalada (`e.w`/`e.l`) e no PvP. O registro de partidas (`matchLogAdd` em `src/battle/replay.js`) fica só no aparelho e também não recebe as abandonadas.

## 2. Proposta

**Regra:** toda partida começada e não terminada conta como **derrota, sem nenhuma recompensa.** Uma derrota normal paga moedas e XP pelas ondas; a abandonada não paga nada. Sair nunca pode ser melhor do que perder jogando.

### 2.1 Marcador de partida em andamento (save)
- Novo campo `P.live = { mode, key, r, s, hard, endless, step, t }`. Ele é gravado ao começar a partida (`startPhase`, `src/battle/start.js`) com `persist(true)` e apagado em `finish()` (`src/battle/finish.js`).
- **Por que no save, e não num localStorage à parte:** o save vai para a nuvem. Quem começa a partida no celular, mata o app e abre no PC recebe a derrota no PC também. Com uma chave local, a punição só aconteceria no aparelho onde a partida começou.
- `SAVE_VER` 11 → 12, com migração: saves antigos ganham `P.live = null`. Nenhum progresso se perde.
- Ficam de fora: **tutorial** e partidas do **bot/benchmarks**. O bot usa perfis próprios, mas o `tools/bot` precisa passar por cima do marcador, para não gerar derrotas falsas nas simulações.

### 2.2 Aplicar a derrota de abandono
Uma função nova, `applyAbandon(live)`, em `src/battle/finish.js`, reaproveita as regras de derrota de cada modo **sem pagar nada**:
- **Escalada:** −`ESC_LOSS` (com o mesmo piso de liga da derrota normal) e `e.l++`.
- **Semanal:** zera a sequência (`weeklyStep=0`, `weeklyHp=100`).
- **PvP:** `duel.l++` e −troféus, como na derrota normal.
- **Todos os modos:** entrada `won:false, abandon:true` no registro de partidas, e o contador geral do §2.4, se você aprovar.
- XP do Passe: nenhum, nem o de derrota.

**Quando ela roda:**
1. **Ao tocar em "Sair":** antes, um aviso: *"Sair agora conta como derrota (−20 Brasões na Escalada). Sair mesmo?"*. O texto muda conforme o modo. Ao confirmar, aplica a derrota e mostra a tela de derrota (`#over`) com "Partida abandonada".
2. **Ao abrir o jogo**, se o save tiver `P.live`: aplica a derrota e mostra um aviso: *"A última partida foi interrompida e contou como derrota."*.
3. `pvpQuit()` e `goHome()` chamados com partida em andamento passam pelo mesmo caminho. A tela de fim (`finish`) apaga o marcador antes, então "Jogar de novo" e "Próxima fase" não são afetados.

### 2.3 O que não muda
- A lógica da batalha (`src/battle/` durante a partida) não é tocada. O abandono é regra de progresso, fora da simulação, então não usa `rnd()` e não afeta a partida repetível.
- Pausar, abrir o Grimório ou as Configurações na pausa, e o app ir para segundo plano e voltar não contam como abandono enquanto o app continuar vivo.

### 2.4 Opcional: contador geral de vitórias e derrotas
Para existir uma "taxa de vitória real" fora da Escalada: `P.rec = { w, l, ab }` por modo (campanha, infinito, escalada, desafios), exibido no Perfil, por exemplo: *"Campanha: 120V · 35D (8 abandonos)"*. Entra no mesmo `SAVE_VER` 12. **Decisão sua** (§4).

## 3. Riscos e premissas frágeis
1. **O Android pode matar o app em segundo plano por conta própria** (falta de memória, ligação longa) e isso vira uma derrota injusta. Não há como distinguir isso de um abandono de propósito. Mitigações possíveis (decisão sua):
   - aceitar, e deixar claro no aviso;
   - **tolerância só fora dos modos competitivos:** na campanha e no Infinito, o abandono por fechar o app não conta, e na Escalada, no semanal e no PvP conta;
   - no futuro, **retomar a partida**: a gravação `G.rec` e a partida repetível permitem reconstruir a batalha ao reabrir. É um projeto maior, mas acabaria com a injustiça.
2. **Recarregar o site** no meio da partida também conta. Isso é desejado: o atalho de "F5 quando está perdendo" é justamente o que se quer fechar.
3. **Sincronização com a nuvem:** `persist(true)` no início da partida grava localmente. Se a nuvem só sincroniza ao sair do app (`syncCloudNow` no `visibilitychange`), quem troca de aparelho muito rápido pode escapar. Conferir em `src/core/save.js` e, se precisar, forçar a sincronização ao começar uma partida da **Escalada** (custo de escrita no Firestore: 1 gravação por partida da Escalada, muito pequeno; estimo antes de ativar).
4. **Ferramentas:** `npm run verify` e o bot vão acusar diferença no save (o campo `P.live` novo). Isso é esperado; a comparação válida é com um build da `main`, porque a linha de base de 29/11 já está desatualizada.

## 4. Decisões que dependem de você
1. **Abandono paga alguma coisa?** A proposta é nada (pior que perder jogando).
2. **Fechar o app conta em todos os modos**, ou só na Escalada, no semanal e no PvP (o item 1 do §3)?
3. **Contador geral V/D no Perfil** (§2.4): sim ou não?
4. **Texto do aviso ao sair:** usar o proposto ou outro.

## 5. Arquivos que mudam
- `src/data/realms.js`: `SAVE_VER` 12.
- `src/core/state.js`: migração v11 → v12 (`P.live`, e `P.rec` se aprovado).
- `src/battle/start.js`: grava `P.live`.
- `src/battle/finish.js`: apaga `P.live` e ganha `applyAbandon()`.
- `src/ui/reveals.js`: aviso e derrota no `bQuit`.
- `src/ui/home.js`: `goHome()` com partida viva passa pelo abandono.
- `src/battle/pvp.js`: `pvpQuit()`.
- `src/core/boot.js` (ou o carregamento do save): abandono pendente ao abrir.
- `src/ui/profile.js`: contador, se aprovado.
- `tools/bot/bot.js`: ignora o marcador.
- `GDD.md`: regra de abandono e o `SAVE_VER` novo.

## 6. Como testar
- **Manual, no site e no APK:**
  - Escalada: sair pela pausa (−20 e +1D);
  - recarregar no meio (derrota aplicada ao abrir);
  - fechar o app no meio (o mesmo);
  - semanal na Etapa 2: sair (sequência zerada);
  - terminar normalmente (sem abandono);
  - tutorial (sem abandono).
- **Save:** carregar um save v11 (o da `main`) e conferir a migração sem perda.
- **Automatizado:** `npm run build`, `node --check`, smoke. Bot `DET=1` contra um build da `main`: as partidas precisam ser idênticas (a batalha não muda). `test-replay.js`: 6 cenários OK.
- **APK novo** compilado no fim, como em toda mudança.
