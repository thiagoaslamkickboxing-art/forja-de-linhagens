Coloque aqui os vídeos .mp4 gerados no Flow (4 segundos cada) usando os nomes do catálogo:
- bg_<nome>.mp4    → Camada 1 (Fundo, atrás do personagem)
- gnd_<nome>.mp4   → Camada 2 (Chão, na base dos pés)
- front_<nome>.mp4 → Camada 3 (Frente, sobreposição viva)

Depois rode:
  node tools/import-fx-videos.mjs
(ou npm.cmd run import:fx)

O script extrai automaticamente 18 quadros com loop contínuo, aplica modo aditivo (lighter) em vídeos de fundo preto #000000 ou chroma-key em #00FF00 / #FF00FF, e já libera todas as camadas no jogo e no Estúdio.
