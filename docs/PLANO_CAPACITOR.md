# Plano: Forja de Linhagens como app Android (Capacitor)

> Escrito em 09/12/2026 a partir do código da `main`. **Nada foi implementado.** Este plano detalha a "Fase 1. Android" de `docs/estrategia-comercial.md` §9.
> Convenção: **[fato]** foi lido do código ou medido; **[regra externa]** é uma regra da Google ou do Firebase que conheço, mas que precisa ser conferida na documentação atual; **[hipótese]** precisa de teste.

## 1. Objetivo e o que fica de fora

**Objetivo:** um app Android (AAB para a Play Store e APK para instalar direto) com o mesmo jogo, offline, login do Google funcionando e cara de app (ícone, splash, botão voltar, música pausando em segundo plano). O site no Cloudflare continua como está.

**Fora deste plano** (fase seguinte, com plano próprio):
- AdMob (anúncio premiado) e Google Play Billing;
- validação de compra no servidor;
- iOS.

Nenhuma monetização entra aqui.

## 2. O que o código mostra hoje

| Ponto | Situação | Consequência no app |
|---|---|---|
| Tamanho dos recursos | **[fato]** `dist/` tem 485 MB: Essencial 260 MB (584 arquivos), Completo 225 MB (792). `public/img` sozinho tem 317 MB. | **[regra externa]** O download base de um AAB tem limite de ~200 MB. **Nem o Essencial cabe.** É o maior bloqueio. |
| Como as imagens carregam | **[fato]** Caminhos relativos (`img/<id>_R.png`) espalhados em pelo menos 12 arquivos de `src/` (cerca de 31 pontos), mais CSS e vídeos. Na web, o pacote Completo é baixado para o Cache Storage (`src/services/asset-manager.js`) e servido pelo service worker. | No app, um arquivo que não está no APK dá 404. Não há um ponto único para redirecionar o carregamento. |
| Service worker | **[fato]** `src/core/boot.js:28` registra o SW quando o protocolo é `https:` ou o host é `localhost`. O Capacitor serve o app em `https://localhost`. | O SW **seria registrado dentro do app**. Precisa ser desligado explicitamente. |
| Login | **[fato]** `src/services/firebase-cloud.js` usa `signInWithPopup` com reserva em `signInWithRedirect`, e `linkWithPopup` para converter convidado em conta Google. | **[regra externa]** O Google bloqueia login OAuth dentro de WebView embutida (`disallowed_useragent`). Popup e redirect não funcionam. Precisa de login nativo. |
| SDK do Firebase | **[fato]** Importado por URL do `gstatic.com` (versão 13.4.0). | Sem internet ao abrir, o login e o save na nuvem não carregam. O jogo precisa seguir sem eles; isso é verificado na etapa 2. |
| Save local | **[fato]** `localStorage`, chave `forja-progresso-v2`. | A origem do app (`https://localhost`) é outra que a do site: **o save do site não passa para o app**, só pela nuvem (conta Google). O convidado começa do zero no app. |
| Códigos de dev | **[fato]** `src/meta/codes.js`. | Tirar do build de loja (`estrategia-comercial.md` §10, item 3). |

## 3. A decisão principal: como encaixar 485 MB

| Opção | Como | A favor | Contra |
|---|---|---|---|
| **A. Comprimir e embutir tudo** (recomendada, se a medição permitir) | Quantizar os PNG (pngquant ou similar) **mantendo o nome `.png`**. Vídeos num *asset pack* `install-time` do Play Asset Delivery, ou recomprimidos. | Nenhuma mudança no carregamento de imagens. Offline completo. O site também fica mais leve. | Perda visual a avaliar arte por arte. **[hipótese]** O Capacitor servir arquivos de um *asset pack* `install-time` precisa de teste. |
| B. Manter o service worker dentro do app | Habilitar SW no WebView do Capacitor e reaproveitar o sistema Essencial/Completo. | Quase nenhum código novo no jogo. | **[hipótese]** Precisa de configuração nativa (`ServiceWorkerController`) e é pouco usado em Capacitor. Risco de quebrar em versões novas. |
| C. Função central `assetUrl()` | Trocar os ~31 pontos, o CSS e os vídeos para buscar no Cloudflare o que não está no APK. | Controle total, APK pequeno. | Mais trabalho e mais risco de esquecer um caminho. Exige CORS em `_headers`. |

**Proposta:** a Etapa 0 mede quanto a opção A reduz numa **cópia** das imagens, sem tocar no repositório. Com o número em mãos, escolhemos A, ou A com vídeos fora, ou C.

## 4. Etapas

### Etapa 0: medir e preparar (sem editar `src/`)
1. Rodar a compressão numa cópia de `public/img` na pasta temporária e medir o tamanho.
2. Montar uma comparação visual de 10 artes (heróis C/R/E/L, Deus, fundo, efeito).
3. **Você:** instalar o Android Studio (traz o JDK e o SDK) e separar um celular Android com depuração USB ligada. Se tiver um aparelho fraco, melhor ainda.
4. **Você decide** (ver §7): o `appId` (permanente), a opção A/B/C e se o app exige login.

### Etapa 1: esqueleto do app
- `package.json`: `@capacitor/core`, `@capacitor/cli`, `@capacitor/android`, `@capacitor/app`, `@capacitor/splash-screen`, `@capacitor/status-bar`. Novos scripts: `build:app` (`vite build --mode app`) e `app:sync` (`npx cap sync android`).
- `capacitor.config.json`: `webDir: "dist"`, `appId`, `appName`.
- Pasta `android/` gerada pelo Capacitor, versionada no git, sem as saídas de build (`.gitignore`).
- `src/core/boot.js:28`: não registrar o SW quando `window.Capacitor?.isNativePlatform?.()` for verdadeiro.
- `src/services/asset-manager.js`: no app, tratar os pacotes como já instalados (não oferecer download). O comportamento exato depende da opção do §3.
- `build/gen-assets.mjs` / `vite.config.mjs`: no modo `app`, não gerar o `service-worker.js` e aplicar a regra de recursos escolhida.
- Build de loja sem os códigos de dev (flag no modo `app`).
- **Pronto quando:** o APK de depuração abre no celular, joga uma fase e abre um baú.

### Etapa 2: login e Firebase
- Copiar os arquivos ESM do Firebase 13.4.0 para `public/vendor/firebase/` e trocar os 4 imports por caminhos relativos. Isso **também muda o site**, para melhor: deixa de depender do CDN.
- Login nativo: plugin `@capacitor-firebase/authentication`, que pega o token do Google pelo sistema Android e o passa ao SDK web com `signInWithCredential(GoogleAuthProvider.credential(idToken))`. Para o convidado, `linkWithCredential`.
- `firebase-cloud.js`: escolher o caminho nativo quando estiver no app. A web continua com popup e redirect.
- Console do Firebase: cadastrar o app Android com as impressões SHA-1 de depuração, de envio e da assinatura do Play, e baixar o `google-services.json`. **Custo: nenhum.** É o mesmo projeto e o login não é cobrado no uso atual.
- Testar o app abrindo **sem internet**: o jogo precisa iniciar e salvar localmente.
- **Pronto quando:** login Google, convidado, conversão de convidado para Google, save na nuvem e ranking funcionam no celular.

### Etapa 3: comportamento de app
- Botão voltar do Android (`@capacitor/app`): fechar o modal aberto ou pausar a partida. Sair do app só pela tela inicial e com confirmação. Hoje o botão voltar fecharia o app no meio da partida.
- Segundo plano (eventos `pause`/`resume`): pausar a música e a partida. **[hipótese]** Testar se o áudio continua tocando com a tela bloqueada.
- Tela cheia imersiva, retrato travado, cor da barra de status.
- Ícone adaptativo e splash, gerados de `img/icon-512-maskable.png` (`@capacitor/assets`).
- **Pronto quando:** o checklist do §5 passa num celular real.

### Etapa 4: assinatura e Play Store
- Gerar a chave de envio (*upload key*) e usar o Play App Signing. **Guarde a chave e a senha fora do repositório, com backup.**
- `versionCode`/`versionName`: subir a cada envio. Cada mudança no jogo passa a exigir um AAB novo e uma revisão. Atualização "ao vivo" (Capgo e similares) fica para depois, se fizer falta.
- Conta de desenvolvedor (US$ 25, uma vez). Para conta pessoal nova: **[regra externa]** teste fechado com 12 testadores por 14 dias antes da produção.
- Exigências da loja, que valem para qualquer caminho:
  - política de privacidade com URL pública;
  - **excluir conta** dentro do app e por um link web (apagar `saves/{uid}` e `rankings/{uid}` e a conta do Auth);
  - formulário de Segurança dos dados;
  - questionário de classificação etária (IARC);
  - página da loja (ícone, capturas, vídeo).
- O nome do jogo precisa estar decidido antes da página da loja.

## 5. Como testar

**O site não pode mudar de comportamento:**
- `npm run build` e `node --check` nos arquivos editados;
- `npm run preview` + `npm run verify`, comparando com `tools/baseline/out/`;
- `node tools/verify/smoke.js`.

As etapas 1 e 3 só tocam no site atrás da checagem `isNativePlatform`. A etapa 2 troca o CDN por arquivos locais e precisa passar no smoke com login.

**App, num celular real, a cada etapa:**
- instalação limpa → tutorial → fase 1 → baú → fusão → Grimório → vídeo de Deus;
- login Google, convidado, convidado → Google, fechar e reabrir (o save permanece);
- abrir em modo avião;
- botão voltar em cada tela, bloquear a tela durante a partida, girar o aparelho;
- fps num aparelho fraco com efeitos no padrão.

O bot e a simulação não rodam dentro do app. A lógica de batalha é a mesma do site, então eles continuam valendo pelo build web.

## 6. Riscos

1. **O tamanho pode não caber nem com compressão.** Nesse caso, a opção C é obrigatória e a etapa 1 cresce bastante. A Etapa 0 existe para descobrir isso antes de instalar qualquer coisa.
2. **Login nativo é o ponto mais frágil.** SHA-1 errado ou faltando a impressão da assinatura do Play é a causa mais comum de "login funciona no teste e falha na loja".
3. **Perda de progresso na migração site → app** para convidados (origens diferentes). Mitigar com um aviso no site: "entre com o Google para levar seu progresso ao app".
4. **Duas versões no ar.** O site atualiza na hora; o app, só com AAB novo. Um save mais novo (`SAVE_VER` maior) aberto num app antigo pela nuvem pode quebrar. Precisa de uma regra: o app antigo recusa save de versão maior e pede atualização.
5. **Antigravity e o plano visual em andamento** mexem em `src/`. Este trabalho precisa entrar quando não houver outra ferramenta editando.

## 7. Decisões que dependem de você

1. **`appId`** (ex.: `com.seunome.forja`): **não muda nunca depois de publicar.** Não precisa ser o nome final do jogo, mas o nome de exibição sim, antes da loja.
2. **Opção de recursos** (A, B ou C), depois da medição da Etapa 0.
3. **Login obrigatório no app?** Exigir o Google evita o problema do convidado perder o save ao trocar de aparelho, mas afasta parte dos jogadores.
4. **Quando:** antes ou depois de terminar o plano visual e o Passe no Antigravity.

## 7b. Resultado da Etapa 0 (09/12/2026)

- Branch de backup: `backup-pre-capacitor`, criado no commit `021b80d`. Nada em `src/` nem em `public/` foi alterado.
- Medição feita em memória sobre `public/img`, com Pillow sem libimagequant. O pngquant tende a dar qualidade melhor no mesmo tamanho. Tamanhos em MiB, contados pelo `dist/asset-manifest.json`.

| Cenário | Essencial | Completo | Total |
|---|---|---|---|
| Hoje | 248 | 214 | 462 |
| PNG com paleta de 256 cores, JPG em qualidade 82, mesmos nomes de arquivo (s1) | 42 | 119 | 161 |
| s1 + `fx` de 2048 para 1024 (s2) | 32 | 119 | 151 |
| **Proposta:** s2, mas `fx` em 1024 **com cores reais** (sem paleta) e ícones originais | ~65 | 119 | **~185** |

**Achados:**
- **[fato] `public/img/novas/` (53 arquivos, ~50 MB) são as artes brutas, antes do recorte.** Nenhum arquivo de `src/` as usa, mas elas vão para o site **dentro do pacote Essencial**. O `.gitignore` tem `img/novas/`, que não cobre `public/img/novas/`. Os números acima já tiram essa pasta. Corrigir isso deixa o site 50 MB mais leve hoje, independente do app.
- **Qualidade:** nas folhas de comparação (heróis, Deus, Arquiteto, inimigo, fundo, banner, ilha), a diferença não aparece a olho nu.
- **Os efeitos `fx` (brilhos e degradês) ficam com faixas visíveis com paleta**, e o degradê do `icon-512` também. Por isso a proposta mantém cores reais no `fx` e não mexe nos ícones.
- **[hipótese]** 1024 px basta para os `fx` na tela do celular. Precisa ser conferido dentro do jogo.
- **Os ~185 MB ficam perto do limite de ~200 MB.** Se apertar, os vídeos dos Deuses (68 MB) passam a ser baixados depois (opção C só para vídeo), e o app fica em ~117 MB.
- **Conclusão: a opção A serve.** O jogo inteiro cabe no app sem mudar o carregamento das imagens.

## 7c. Opção D, proposta pelo Thiago: app leve + pacote Completo baixado dentro do app (recomendada)

**Ideia:** o APK leva só o Essencial. O pacote Completo é baixado pela tela que já existe. O que não foi baixado aparece com a arte padrão.

**O jogo já tem a arte padrão** (lido no código):
- arte de raridade (`_C/_R/_E/_L`): `tryRarArt` em `src/render/sprites-bg.js` tenta carregar e, se falhar, mantém a arte base do herói;
- efeitos `fx`: `src/render/fx.js` usa o efeito desenhado pelo código quando o sprite falta;
- vídeos e músicas: **[hipótese]** conferir o comportamento de `god-video.js` e `audio-manager.js` sem o arquivo.

**Tamanho do APK, sem paleta nas artes:**

| Cenário | Essencial no APK |
|---|---|
| Essencial de hoje | 248 MiB (não cabe) |
| Tirando `img/novas` | ~198 MiB (no limite, arriscado) |
| Tirando `img/novas` e `fx` reduzidos para 1024 em cores reais | **~103 MiB** |
| Tirando `img/novas` e `fx` passando para o Completo | ~65 MiB, mas sem os efeitos em sprite até baixar |

**O que falta construir:**
- Hoje, na web, quem serve os arquivos baixados com o mesmo caminho (`img/x_R.png`) é o service worker. No app, propõe-se **um interceptador nativo único** em `android/.../MainActivity`, uma subclasse do `BridgeWebViewClient` do Capacitor. **[hipótese]** O Capacitor permite trocar esse cliente; confirmar na versão usada.
- Para cada pedido de arquivo, ele procura nesta ordem:
  1. dentro do APK;
  2. na pasta de dados do app (pacote baixado);
  3. no site do Cloudflare, se estiver online;
  4. se nada der certo, responde 404 e o jogo usa a arte padrão.
- Os ~31 pontos de carregamento em `src/` não mudam.
- `src/services/asset-manager.js`, no app: salvar os downloads na pasta de dados (plugin `@capacitor/filesystem`) em vez do Cache Storage. A tela e as regras do pacote continuam as mesmas.
- Os `fx` carregam uma vez ao abrir o jogo: os efeitos baixados aparecem na próxima vez que o app abrir. Os heróis de raridade carregam quando precisam.

**Comparado com a opção A:** a D não perde nada de qualidade nas artes e deixa o APK bem menor, mas exige código nativo (o interceptador) e o salvamento em arquivo. A compressão com paleta (A) pode vir depois, só se o tamanho apertar.

## 7d. Estado da execução (09/12/2026, branch `capacitor`)

**Feito, com os commits `f52e837` e `9a072a3`:**
- Opção D implementada: `android/.../ForjaWebViewClient.java` e `MainActivity.java`; modo app em `build/gen-assets.mjs`; `asset-manager.js` usa o disco do app.
- Firebase em `public/vendor/firebase/13.4.0/`. Login Google nativo em `firebase-cloud.js`, pela ponte `Capacitor.nativePromise`.
- `src/services/native-app.js`: botão voltar e pausa em segundo plano. Retrato travado no `AndroidManifest.xml`.
- **Validação do site:** comparado direto com a `main` (`backup-pre-capacitor`), o bot deu partidas idênticas, snapshot e save sem diferença e 18 de 19 telas iguais (a de resumo, animada, variou 731 px).
- **Atenção:** a linha de base em `tools/baseline/out/` está desatualizada. A própria `main` já dá "DIFERENTE" contra ela (dados de heróis e telas novas). Precisa ser regenerada.

**Falta para testar no celular:**
1. Android Studio instalado (pelo Thiago).
2. Login Google: cadastrar o app Android no Firebase com a impressão SHA-1 da chave de depuração e colocar o `google-services.json` em `android/app/`. Sem isso, o convidado funciona e o login Google falha.
3. Ícone e splash ainda são os padrões do Capacitor.

**Etapa 4 (loja): adiada a pedido do Thiago.** Os códigos de dev continuam no app de teste.

## 8. Estimativa (hipótese, não medida)

Para você mais IA, com o Android Studio instalado:
- Etapa 0: 1 dia.
- Etapas 1 a 3: cerca de 1 a 2 semanas se a opção A servir; mais se precisar da C.
- Etapa 4: a parte técnica é curta. O prazo depende dos 14 dias de teste fechado e da revisão da Google, que não controlamos.
