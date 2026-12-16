# Prompt — Cidadela editável no editor do Godot (colar no Antigravity **depois** que o ajuste da 3a for aprovado)

---

Leia `D:\Forjaheroes\Forjaheroes\AGENTS.md` antes. Mesmas regras: HTML só leitura, sem commit, sem push, sem addons, **sem instalar nada sem o OK do Thiago**, e os testes continuam passando.

## Objetivo
Hoje a Cidadela é montada **por código** quando o jogo abre (`telas/cidadela_cena.gd`). No editor do Godot, a cena aparece vazia. As posições dos prédios são números em `dados/citadel.json` (`CID_B[id].g` = `{p, x, y, w}` e `CID_SAN_LOTS`), e esse arquivo é **regerado** pelo `ferramentas/extrair_dados.js`.

O Thiago quer abrir a Cidadela no editor, **ver** o chão, os prédios, os santuários, o portão e o pátio, e **arrastar e redimensionar** com o mouse. Ele não mexe em código.

## O que fazer
1. **Cena visível:** `telas/cidadela.tscn` passa a ter, como nós salvos na cena:
   - as camadas (céu, montanhas, planaltos, primeiro plano);
   - **um nó por prédio e por santuário**, cada um com a imagem do estágio 4 no editor, para ver o tamanho máximo;
   - o portão e o pátio de baús.

   Use `@tool` só no que for preciso para a imagem aparecer no editor. Nada de lógica de jogo rodando no editor.
2. **Posição e tamanho moram na cena:** o que o Thiago arrastar no editor é o que vale no jogo.
   - Na primeira vez, gere a cena a partir dos números atuais de `citadel.json` (`g.p`, `g.x`, `g.y`, `g.w`, lotes dos santuários), para começar **idêntica** ao que está hoje.
   - Depois, `citadel.json` **não** controla mais a posição. Ele continua mandando em regras, custos, requisitos e estágios.
   - Documente isso no `AGENTS.md`: posição da Cidadela = cena; regra = dados.
3. **No jogo:** em tempo de execução, cada prédio troca a imagem pelo estágio atual (`MetaCidadela`) e mantém a posição e a escala da cena. O crescimento de estágio continua no mesmo lugar: as artes usam o canvas inteiro, então **não recorte** as bordas.
4. **Planaltos espelhados:** os prédios do planalto esquerdo e do direito ficam como filhos do nó do planalto deles. Mover o planalto move tudo junto.
5. **Facilidades para o Thiago no editor:**
   - Os nós com nomes claros em português (`Forja`, `Mercado`, `Santuario_Fogo`, `Portao` etc.).
   - Uma área de toque de cada prédio **visível no editor** (retângulo semitransparente), oculta no jogo, para ele ver onde o dedo pega.
   - Uma régua do recorte de tela, com a área segura e as barras de cima e de baixo, desenhada só no editor, para ele não pôr nada importante embaixo da barra.
   - Um texto curto em `docs/COMO_EDITAR_CIDADELA.md` (no repositório Godot): abrir o editor, abrir a cena, mover, escalar, salvar, gerar o APK. Com passos numerados, para quem nunca usou o Godot.
6. **Desempenho:** a cena salva não pode piorar o zoom e o arrasto do ajuste da 3a. Meça de novo (FPS ou tempo de quadro na pinça) e relate.
7. **Teste:** um teste automático que abre a cena e confere que **todos** os prédios de `CID_ORDER` e todos os santuários existem como nós, com textura e área de toque. Se alguém apagar um prédio sem querer, o teste falha.

## APK
Exporte `export\cidadela_editavel.apk`. A Cidadela deve parecer **idêntica** ao APK do ajuste: só mudou onde as posições moram.

## Ao terminar, responda com
- A estrutura de nós da cena.
- Como o Thiago move e escala um prédio, em 3 a 5 passos.
- Os números do zoom antes e depois.
- A saída completa dos testes.
- O que exigiu decisão sua.
