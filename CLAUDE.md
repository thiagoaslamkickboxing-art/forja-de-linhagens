# Instruções para o Claude Code — Forja de Linhagens

Leia `GDD.md` antes de qualquer tarefa: ele descreve os sistemas, os números e o fluxo de trabalho. Se o código divergir do GDD, o código vale; aponte a divergência e proponha a atualização do GDD.

## Sobre o projeto
- Jogo PWA em HTML/JS sem build: `index.html` (arquivo grande, ~490 KB, com linhas longas) + `tutorial.js`, `audio-manager.js`, `asset-manager.js`, `firebase-cloud.js`, `service-worker.js`.
- Publicado no Netlify a partir da branch `main`. Não há framework nem npm no jogo em si.
- O dono (Thiago) fala português do Brasil, quer respostas diretas e críticas, sem elogios, e quer que erros e premissas frágeis sejam apontados antes da execução.

## Como trabalhar
1. **Planejar antes de mudanças grandes:** sistemas novos, save, login, economia e balanceamento exigem um plano curto (o que muda, onde, riscos, como testar) e a aprovação dele antes de editar. Correções pequenas e localizadas podem ir direto.
2. **Ler antes de editar:** use busca (grep) para localizar funções e tabelas no `index.html`; não reescreva o arquivo inteiro. Faça edições pontuais.
3. **Uma ferramenta por vez:** pergunte se o Antigravity está com alguma tarefa aberta antes de editar; edições simultâneas no `index.html` se sobrescrevem.
4. **Validar:** depois de editar, extraia os `<script>` e rode `node --check`. Quando possível, rode um teste headless (Playwright/Chrome) que abra o jogo, faça fusões e confira o console sem erros.
5. **Balanceamento:** qualquer mudança em números de combate, inimigos, raridade ou economia passa pela simulação headless (bot) e reporta antes/depois. Metas no GDD (vitória por reino, Infinito ~14 ondas, níveis 4 dentro de ±15% da média).
6. **Saves:** nunca mudar a estrutura de `P` sem migração e incremento de `SAVE_VER`. Não pode haver perda de progresso.
7. **Robustez:** nenhum erro dentro de `tick`/`draw`/UI pode parar o laço do jogo; use fallback e `console.warn` uma única vez.
8. **Recursos:** novos arquivos de arte, som ou vídeo exigem fallback se faltarem. Após mudar recursos, regenerar o `asset-manifest.json` (`generate-assets.ps1`) e subir o `CACHE_VERSION` do service worker se `index.html` ou `service-worker.js` mudarem.
9. **Segredos:** o código de desenvolvedor fica só como hash SHA-256. Não guardar e-mail no save. A config do Firebase é pública; a proteção são as regras do Firestore.
10. **Git:** commits pequenos e descritivos em português; não fazer push sem o dono pedir.

## Convenções
- Ids de heróis e arquivos: ver GDD seções 3 e 10 (`img/<id>.png`, `img/<id>_<C|R|E|L>.png`, `videos/v_<id>.mp4`, `music/*.m4a`).
- Tabelas editáveis importantes: `FUSION_SAME`, `FUSION_SUM`, `FUSION_PITY_MAX`, `RAR`, `CHESTS`, `PITY_FIRST/PITY_MAX`, `REALM_UNLOCK`, `REALM_MULT`, `BAL`, `PREP_TIME`, `PREP_GOLD_PER_SEC`, `HEAL_CAP_PER_SEC`, `ABIL`, `LINEAGES`, `TRIG`, `TROLE`, `FXART`, `MART`.
- Papéis: `V`, `A`, `M`, `SUPP` (suporte antigo), `SUP`, `ARM`, `INV`, `CAT`. A raridade `S` é Supremo; não confundir com papel.

## Ao terminar uma tarefa
Responder com: o que mudou (arquivos e funções), como testar, resultado dos testes/simulação e qualquer atualização necessária no `GDD.md` (já aplicada ou sugerida).
