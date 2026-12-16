# Plano — Migração do Forja de Linhagens para o Godot

Escrito em 15/12/2026, a partir da entrevista com o Thiago. Quem executa é o Antigravity. Eu (Claude) escrevo os prompts de cada etapa e reviso o resultado antes de passar para a próxima.

---

## 1. Decisões do Thiago (15/12/2026)

| Tema | Decisão |
|---|---|
| Motivo da troca | Dar ao jogo "cara de jogo de loja" (animações, transições, efeitos), não de página web |
| Motor | **Godot 4** (GDScript) |
| Plataformas | Android, iPhone e PC (Steam). **Sem versão de navegador.** |
| Ordem de lançamento | Android → iPhone → Steam |
| Jogo HTML atual | **Congelado.** Só correções urgentes. |
| Base a copiar | **A `main`.** Conferido em 15/12: ela já contém a Fase B (escolas Ar e Terra) e o tutorial; os dois entram na cópia fiel. |
| Estratégia | **Cópia fiel primeiro** (mesmas regras e números), polimento depois |
| Heróis | Continuam **2D** (arte atual), com animação por deformação, partículas e shaders. 3D só na Cidadela e nos cenários. |
| Efeitos em vídeo | **Refeitos como efeitos do motor** (partículas e shaders), não convertidos |
| Modelos 3D da Cidadela | **Gerados com IA de 3D** a partir das 94 artes atuais. Eu escrevo os prompts, o Thiago gera e manda os arquivos. |
| Servidor | **Mesmo projeto Firebase**, acessado pela API REST |
| Login | Google / Play Games; Steam, se for viável |
| Compras com dinheiro real | **Não** na primeira versão; o espaço fica preparado |
| Papel do Thiago | Ajustes visuais no editor (posições, cores, efeitos) e testes no celular |

Como "cópia fiel" convive com "refazer efeitos" e "Cidadela 3D": na cópia fiel (Etapas 1 a 4), os efeitos em vídeo ficam com um substituto simples e a Cidadela usa as imagens 2,5D atuais. Os efeitos novos e o 3D entram no polimento (Etapa 6). Assim dá para comparar regra por regra com o HTML antes de mexer no visual.

---

## 2. O que existe hoje (fatos medidos em 15/12/2026)

- Cerca de 17.700 linhas de JS em 100 arquivos (`src/`):
  - `ui/` tem 30 arquivos e cerca de 6.200 linhas: a parte mais trabalhosa de migrar.
  - `battle/` tem cerca de 2.800 linhas, `render/` 2.400, `data/` 2.100, `services/` 2.000, `meta/` 1.100 e `core/` 400.
- O desenho é PixiJS. O APK sai pelo Capacitor (debug de 149 MB em 15/12; quase todo o peso é arte, vídeo e efeitos).
- Firebase: login anônimo, coleção `saves` (gravar e ler) e coleção `rankings` (gravar, top 50 por campo, contar posição). Nada em tempo real.
- **A batalha já é repetível** (corrigido em 15/12; a primeira versão deste plano dizia o contrário). Ela usa `rnd()`, um sorteio com semente (`core/util.js`), e funções de matemática determinística (`dlog`, `dexp`, `dpow`, `dhyp`). Os `Math.random` que restam em `battle/` são só visuais (partículas e o texto "errou").
- **Já existe um simulador sem tela** (`tools/sim/headless.js`): roda o jogo no Node e repete gravações de partida. O `tools/sim/test-replay.js` tem 8 cenários gravados com semente. Ele serve para extrair os dados (Etapa 1) e é a referência dos testes de paridade (Etapa 2).

---

## 3. O que você ganha e o que custa

**Ganha:**
- Editor visual: você posiciona prédios, ajusta cores, luzes e efeitos sem pedir código.
- Ferramentas de "jogo de loja" nativas: animação com linha do tempo (`AnimationPlayer`), interpolações (`Tween`), partículas na placa de vídeo, shaders, transições entre telas e tema de interface único.
- 3D de verdade na Cidadela: câmera, luz, sombra e prédios que crescem por estágio.
- Um código só para Android, iPhone e Steam, sem o navegador embutido do Capacitor.
- Motor gratuito e de código aberto, sem taxa por instalação ou faturamento.
- As cenas do Godot são arquivos de texto, então o Antigravity e eu conseguimos criar telas inteiras, não só código.

**Custa:**
- Reescrever tudo. Nenhuma linha de JS roda no Godot.
- O jogo atual parado durante a migração.
- Firebase sem kit oficial: tudo passa pela API REST. Saves e ranking são simples. O login Google funciona trocando o token do Google por um token do Firebase.
- **Login Steam com Firebase** exige uma Cloud Function para validar o ticket da Steam, e Cloud Functions exige o plano Blaze (pago por uso). Antes de fazer, estimar o custo e pedir o seu OK.
- **iPhone** exige Mac (ou build na nuvem) e a conta Apple Developer, que é paga e anual. Regra da Apple a reconfirmar na etapa: um app com login Google costuma ter de oferecer também o "Entrar com a Apple".
- **Steam** cobra uma taxa por jogo publicado (Steam Direct).
- **Google Play com conta pessoal nova** pede um teste fechado com testadores antes da produção. Reconfirmar as regras na hora.

**Prazo:** não vou inventar um número. O tamanho está acima, em linhas por área. Vou medir o ritmo real do Antigravity depois das Etapas 0 e 1 e só então estimar.

**Risco principal:** uma reescrita grande conduzida por IA pode sair com diferenças sutis de regra (dano, chances, economia). A defesa são os testes de paridade da Etapa 2 e a minha revisão de cada etapa antes da próxima.

---

## 4. Etapas

Cada etapa termina com algo que você consegue testar e com a minha revisão. Só se começa a seguinte depois do seu OK.

### Etapa 0 — Preparação
- Marcar o estado congelado do HTML (uma tag na `main` feita pelo GitHub Desktop, com o seu OK).
- Instalar o Godot 4 (versão estável mais recente, **fixada** para o projeto todo) e os modelos de exportação.
- Criar um repositório novo e separado: `D:\Forjaheroes\Forjaheroes` (fora do OneDrive; pasta escolhida pelo Thiago).
- Montar a estrutura de pastas e o arquivo de regras para IA (`AGENTS.md`: convenções, o que nunca fazer, como rodar os testes).
- **Validar a linha de produção logo no começo:** um APK "olá mundo" instalado no seu celular, com uma tela em retrato, um botão e uma imagem de herói.
- **Pronto quando:** o APK abre no seu celular.

### Etapa 1 — Fundação de dados e estado
- Converter `src/data/*.js` (heróis, habilidades, economia, reinos, fases, maestria, arquitetos, cidadela, passe, missões, escalada, lore) em arquivos de dados do Godot (JSON ou Resources) por um script de conversão automático, não à mão.
- Estado do jogo e save local (equivalentes de `core/state.js` e `core/save.js`).
- Gerador aleatório com semente própria, usado por toda a lógica.
- **Pronto quando:** um teste confere que cada valor convertido bate com o JS (mesma contagem de heróis, mesmos custos e mesmas tabelas).

### Etapa 2 — Lógica (batalha, economia e meta), sem interface
Dividida em **2a (batalha)** e **2b (economia, progresso e meta)**.

- Portar `battle/` (campo, fusões, habilidades, reações, ressonância, ondas, PvP, replay) e `meta/` (progresso, altar, desafios, escalada, passe sem compras, cidadela, arquitetos, maestria).
- **Testes de paridade com o HTML:** gravar partidas com semente no simulador sem tela (`tools/sim/headless.js`), repetir as mesmas gravações no Godot e comparar o resultado passo a passo. Os números da economia são comparados com o econ-sim.
- **Pronto quando:** um conjunto de batalhas e de simulações de economia dá o mesmo resultado nos dois.

### Etapa 3 — Telas (cópia fiel)
Dividida em **3a** (base visual, navegação, título, início e Cidadela 2,5D), **3b** (batalha), **3c** (coleção, heróis, deck, Arquitetos e Grimório) e **3d** (baús e pacotes, loja, passe, missões, desafios, Escalada, reinos, perfil e configurações). As músicas `.m4a` precisam ser convertidas para `.ogg`.

- Tema único de interface: fontes, quadros e botões, usando a arte de `ui_frames`.
- Recriar as telas de `ui/`: início, Cidadela em 2,5D com as imagens atuais, batalha, coleção, montador de deck, baú e pacote, passe, missões, ranking e configurações.
- Efeitos em vídeo com um substituto simples (uma imagem ou um brilho básico).
- Áudio e música.
- **Pronto quando:** dá para jogar do começo ao fim no celular, igual ao HTML na regra, ainda sem o polimento.

### Etapa 4 — Servidor e login
- Firebase pela API REST: saves, ranking (top 50 e posição) e PvP.
- Login Google / Play Games no Android.
- Revisar as regras de segurança do Firestore para o cliente novo.
- **Pronto quando:** você joga em dois aparelhos com a mesma conta e aparece no ranking.

### Etapa 5 — Tutorial
- Portar o tutorial da `main` (`services/tutorial.js`, `ui/tutorial-setup.js`, `services/coach.js`, `data/guides.js`), usando `PLANO_TUTORIAL.md` como referência de intenção.

### Etapa 6 — Polimento "jogo de loja"
- Auras e efeitos de escola como partículas e shaders, substituindo as 63 tiras de vídeo.
- Revelação do baú e do pacote refeita como efeito do motor.
- Heróis 2D com animação por deformação (respirar, impacto, golpe).
- Transições entre telas, botões com resposta, vibração e tremor de tela.
- **Cidadela 3D:** eu escrevo os prompts para a IA de 3D, você gera e manda os modelos (`.glb`), e o Antigravity monta a cena. Você ajusta a câmera e as posições no editor.
- **Pronto quando:** você joga no celular e aprova a sensação.

### Etapa 7 — Lançamento Android
- Build de produção assinado, ficha na Play Console e teste fechado.

### Etapa 8 — iPhone
- Build iOS (Mac ou nuvem), "Entrar com a Apple" se ainda for exigido, e TestFlight.

### Etapa 9 — Steam
- Adaptar a tela para paisagem e mouse.
- Integração com a Steam pelo GodotSteam (extensão da comunidade).
- Login Steam pela Cloud Function, com estimativa de custo e o seu OK antes.

---

## 5. Regras de trabalho

- O Antigravity conduz e trabalha **só no repositório `D:\Forjaheroes\Forjaheroes`**. O repositório HTML fica congelado.
- Uma etapa por vez. Cada etapa tem um prompt pronto, escrito por mim, em `docs/PROMPT_GODOT_ETAPA<N>_ANTIGRAVITY.md`.
- Eu reviso o resultado de cada etapa antes de você testar.
- Push só com o seu OK, pelo GitHub Desktop.
- Custos (Firebase Blaze, Apple, Steam): sempre avisados e estimados antes.

## 6. Em aberto

- Login anônimo: não foi escolhido. Sem ele, o jogador precisa entrar com o Google antes de jogar. Confirmar na Etapa 4.
- Monetização: fora da primeira versão.

## 7. Pendências anotadas nas revisões
- **Ilhas em 3D (pedido do Thiago, 15/12):** só **depois do plano inteiro**. As ilhas saíram do céu da Cidadela; agora o portão da muralha abre a Tela das Ilhas (uma ilha grande por vez, flutuando, como a versão antiga). A ilha fica numa cena própria (`telas/ilha_flutuante.tscn`), para trocar a imagem pelo modelo 3D sem mexer no resto.
- **Arte da muralha da frente com portão e do chão plano:** os prompts estão em `ARTE_CIDADELA.md` §8 (`cid_muralha_frente_1-4`, `cid_chao_plano`). Por enquanto o portão usa a imagem do prédio `muralha`.
- **Save de demonstração (3a):** o APK de teste carrega um save de meio de jogo quando não existe save. **Remover antes de qualquer versão para jogadores** (Etapa 7, no máximo).
- **Ícone do app (3a):** o export usa o ícone padrão do Godot; apontar `application/config/icon` para o ícone do jogo.
- **Peso do APK (3a):** 144,7 MB em debug, com as duas arquiteturas e a música em `.ogg` (28 MB), contra 149 MB do HTML. A troca de motor ainda não reduziu o peso; reavaliar no AAB de lançamento e na Etapa 6 (efeitos no lugar de vídeo).
- **Velocidade da batalha no celular (2a):** medir na 3b.
- **Instalação de programas:** na 3a o Antigravity instalou o FFmpeg (winget, Gyan.FFmpeg 9.1) sem pedir, contra a regra do prompt. Os próximos prompts reforçam: instalar qualquer coisa só com OK do Thiago.
