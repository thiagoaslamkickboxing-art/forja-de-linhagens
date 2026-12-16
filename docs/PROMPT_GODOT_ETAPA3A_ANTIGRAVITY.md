# Prompt — Etapa 3a da migração para o Godot: base visual, navegação, início e Cidadela (colar no Antigravity)

---

Você vai começar a **Etapa 3 (telas, cópia fiel)** no projeto Godot `D:\Forjaheroes\Forjaheroes`.

Antes de começar, leia:
- `D:\Forjaheroes\Forjaheroes\AGENTS.md`. Siga tudo.
- `D:\Forjaheroes\forja-de-linhagens\forja-de-linhagens\docs\PLANO_GODOT.md`, a Etapa 3.

A lógica inteira está pronta e testada (Etapas 1, 2a, 2b e 2c: 27 testes OK).

A Etapa 3 foi dividida em quatro partes:
- **3a (esta):** base visual, navegação, título, tela inicial e Cidadela 2,5D.
- **3b:** batalha.
- **3c:** coleção, heróis, deck, Arquitetos e Grimório.
- **3d:** baús e pacotes, loja, passe, missões, desafios, Escalada, mapa de reinos, perfil e configurações.

Faça **só a 3a**. Os botões que levam a telas das próximas partes abrem uma tela provisória "Em construção" com o nome da tela.

## Regras (além do AGENTS.md)
- O HTML é **só leitura** (commit `e344107`). Ele é a referência visual e de comportamento: rode-o no navegador para comparar (`npm.cmd run preview` dentro da pasta HTML serve em `http://127.0.0.1:8765/index.html`; o build já existe em `dist/`).
- Sem commit, sem push e sem addons de terceiros.
- **As telas não têm regra de jogo.** Toda decisão (pode iniciar obra? quanto custa? está bloqueado?) chama `logica/`. Se uma regra que a tela precisa não existir em `logica/`, porte-a para `logica/`, com teste de paridade no mesmo padrão das etapas anteriores, e cite no relatório.
- **Cópia fiel:** mesmos textos, mesma ordem, mesmas informações e mesmo fluxo do HTML. Melhorias visuais ficam para a Etapa 6. Onde o HTML usa vídeo ou um efeito pesado, use um substituto simples (imagem parada ou brilho básico) e anote.
- Os 27 testes continuam passando.

## Tarefas

### 1. Importação de arte, áudio e fontes (`ferramentas/importar_assets.js`)
Script Node, que dá para rodar de novo, para copiar do HTML para o projeto Godot **só o que é usado**.

**Arte**
- O HTML tem cerca de 2.270 imagens em `public/img` (333 MB), com PNG e WebP duplicados.
- Use as listas que o próprio jogo usa (`public/asset-manifest.json`, `public/img/spirits-webp.json`, `src/data/ui-art.js`, `img/ui/manifest.js` etc.) para saber o que é referenciado.
- Quando houver as duas versões de uma imagem, prefira a **PNG original**, que tem mais qualidade (o Godot comprime na importação), e registre a escolha.
- Destino: `arte/` (subpastas espelhando o HTML: `ui/`, `hud/`, `cid/`, `fundos/`, `herois/` etc.).
- **Não copie** `public/img/fx/` nem `public/videos/`. Os efeitos serão refeitos na Etapa 6.

**Áudio**
- `public/sfx/*.mp3` e `public/audio/*.mp3` vão como estão para `audio/`.
- `public/music/*.m4a`: **o Godot não toca `.m4a`.** Converta para **`.ogg`** (Vorbis) com `ffmpeg`, qualidade equivalente (ex.: `-q:a 5`).
  - Procure se o `ffmpeg` existe na máquina.
  - Se não existir, **pare e me avise**, com o comando de instalação sugerido. Não baixe executáveis de fontes não oficiais.

**Fontes:** `public/fonts/*.woff2` vão para `fontes/`. O Godot 4 importa WOFF2.

**Importação:** defina os padrões de importação das texturas.
- Arte de interface e de heróis: compressão **sem perda** ou **com perda de alta qualidade**. Escolha e justifique.
- Mipmaps desligados para a interface.
- Filtro linear.

**Relatório:** quantos arquivos foram copiados, o tamanho de origem e o tamanho do projeto depois da importação (`.godot/imported`).

### 2. Tema único (`telas/tema/`)
- Recrie em um **`Theme` do Godot** a identidade de `src/styles/theme.css`, `base.css` e `fonts.css`: cores, fontes, tamanhos de texto, botões (normal, pressionado, desativado), painéis e quadros (de `arte/ui`, os quadros do `ui_frames`), barras de progresso e abas.
- Os quadros com borda decorada usam `StyleBoxTexture` com margens de 9 fatias, para esticar sem deformar.
- Crie também um arquivo de constantes visuais (`telas/tema/cores.gd`) com as cores das escolas e raridades vindas de `dados/`, sem copiar à mão.

### 3. Estrutura de navegação
- **Uma cena raiz** (`telas/raiz.tscn`) que troca as telas, com transição simples (esmaecer), e guarda a pilha de telas.
- **Botão voltar do Android:** mesmo comportamento de `src/ui/back-guard.js` (fecha a camada de cima, e na tela inicial pergunta antes de sair).
- **Área segura:** respeitar o recorte da câmera e a barra de gestos em celulares, com `DisplayServer.get_display_safe_area()`. Nada importante pode ficar escondido.
- **Barra de baixo:** só **JOGAR, Passe e Missões**, como decidido na Cidadela. Confira em `src/ui/tabs.js` e `home.js`.
- **HUD do topo** (`src/ui/hud.js`): moedas, gemas, nível e XP do jogador, lendo de `Estado.p` e atualizando quando mudam.
- **Áudio:** um gerenciador (`servicos/audio.gd`, autoload) equivalente a `src/services/audio-manager.js` e `sfx-files.js`: música com troca suave, efeitos sonoros e volumes das configurações.

### 4. Telas desta parte
- **Abertura e título** (`src/ui/title-menu.js`, `account.js` só a parte visual): sem login nesta etapa. "Jogar" entra com o save local. O vídeo de abertura vira uma imagem parada.
- **Tela inicial / Cidadela 2,5D** (`src/ui/home.js`, `src/ui/citadel.js`, `src/styles/citadel.css`, imagens de `arte/cid/`):
  - Os 3 planaltos e os prédios no estágio atual de cada um, nas mesmas posições do HTML.
  - Tocar num prédio abre o painel dele: estágio, requisitos com progresso, custo, tempo, baú, botão de iniciar obra, bloqueio e motivo.
  - Obra em andamento, com o tempo correndo, aceleração e conclusão.
  - Tudo chamando `MetaCidadela` (`logica/meta/cidadela.gd`).
  - Prédios que levam a telas (Coliseu, Biblioteca, Forja etc.) abrem as telas provisórias.
  - Rolagem e zoom com o dedo, iguais ao HTML.
- **Relógio vivo:** timers de altar e obra usam `Relogio` e avançam com o tempo real.

### 5. APK de teste
- Troque a cena inicial para `telas/raiz.tscn`.
- Exporte `export\etapa3a.apk` (debug, mesmo pacote `com.forjadelinhagens.godot`).
- Para teste, o APK deve abrir com um **save de demonstração** (um `P` de meio de jogo, com cidadela, moedas e heróis). Use um dos saves de referência da Etapa 1/2b. Deixe uma opção nas configurações provisórias para voltar ao save em branco.

## Ao terminar, responda com
- Os números da importação: arquivos, tamanho de origem, tamanho importado e o tamanho do APK.
- O que foi convertido (músicas) e como.
- As escolhas de compressão de textura e por quê.
- A lista de telas feitas e de telas provisórias.
- As regras que faltavam em `logica/` e foram portadas, com os testes.
- A saída completa do executor de testes.
- Onde a cópia ficou diferente do HTML e por quê (incluindo os substitutos de vídeo e efeito).
- O que exigiu decisão sua.
