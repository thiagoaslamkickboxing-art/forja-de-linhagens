# Prompt — Etapa 0 da migração para o Godot (colar no Antigravity)

---

Você vai preparar a migração do jogo **Forja de Linhagens** (hoje em HTML/JS com PixiJS e Capacitor) para o **Godot 4**. O plano completo está em `D:\Forjaheroes\forja-de-linhagens\forja-de-linhagens\docs\PLANO_GODOT.md`: leia-o inteiro antes de começar. Esta é só a **Etapa 0 (Preparação)**. Não comece a Etapa 1.

## Regras
- **Não altere nada** dentro de `D:\Forjaheroes\forja-de-linhagens\forja-de-linhagens`. Esse repositório está congelado; só leia.
- Não faça commit nem push em nenhum repositório. O Thiago faz isso pelo GitHub Desktop.
- Não crie conta, não aceite termos e não pague nada. Se precisar, pare e diga o que falta.
- Escreva tudo em português do Brasil (comentários, nomes de pasta de documentação e mensagens).

## Tarefas

1. **Godot**
   - Baixe do site oficial (godotengine.org) a versão **estável mais recente do Godot 4.x, edição padrão (GDScript, não .NET)**, para Windows 64 bits.
   - Coloque em `D:\Ferramentas\Godot\` e instale os **export templates** da mesma versão.
   - Anote a versão exata. Ela fica fixada para o projeto todo.

2. **Repositório novo**
   - Use a pasta `D:\Forjaheroes\Forjaheroes\` (já existe e está vazia): rode `git init` nela e crie o projeto Godot ali dentro, na raiz.
   - Configuração do projeto:
     - Nome: "Forja de Linhagens".
     - Tela em **retrato**, resolução base 1080×1920, `stretch mode = canvas_items`, `aspect = expand`.
     - Renderizador **Mobile**.
   - Estrutura de pastas:
     ```
     dados/        (tabelas do jogo — vazio por enquanto)
     logica/       (regras sem interface — vazio)
     telas/        (cenas de interface — vazio)
     efeitos/      (partículas e shaders — vazio)
     arte/         (imagens importadas)
     audio/
     servicos/     (Firebase, login — vazio)
     testes/
     ferramentas/  (scripts de conversão)
     ```
   - `.gitignore` próprio do Godot (inclua `.godot/` e `export/`).

3. **`AGENTS.md`** na raiz de `D:\Forjaheroes\Forjaheroes`, com:
   - A versão do Godot fixada e o caminho do executável.
   - A regra "o repositório HTML em `D:\Forjaheroes\forja-de-linhagens\forja-de-linhagens` é só leitura; é a referência de regras e números".
   - As convenções:
     - GDScript com tipos declarados (`var x: int`).
     - Nomes de arquivo em `snake_case`.
     - Lógica de jogo **nunca** dentro de cenas de interface: a lógica fica em `logica/`, sem depender de nós de tela.
     - Todo sorteio passa por um gerador com semente (a ser criado na Etapa 1), **nunca** `randf()`/`randi()` soltos.
   - Como abrir o editor e como exportar o APK (preencher após a tarefa 4).

4. **Linha de produção Android (o mais importante desta etapa)**
   - Configure o export Android usando o Android SDK e o JDK que já existem na máquina (o projeto HTML compila APK pelo Capacitor; descubra os caminhos em `D:\Forjaheroes\forja-de-linhagens\forja-de-linhagens\android\` e nas variáveis de ambiente).
   - Use uma keystore **de debug**.
   - Crie uma cena `telas/teste_inicial.tscn` com:
     - fundo escuro;
     - o título "Forja de Linhagens";
     - uma imagem de herói copiada de `img/` do projeto HTML para `arte/`;
     - um botão "Testar" que, ao tocar, anima a imagem (pulo com `Tween`) e mostra uma contagem de toques.
   - Exporte o APK em `D:\Forjaheroes\Forjaheroes\export\teste_etapa0.apk`.

## Ao terminar, responda com
- A versão exata do Godot instalada.
- A árvore de pastas criada.
- O tamanho do APK de teste em MB.
- Os caminhos de SDK e JDK usados.
- Qualquer coisa que não funcionou ou que exigiu decisão sua.

O Thiago vai instalar o APK no celular (`adb install` ou copiando o arquivo) para validar.
