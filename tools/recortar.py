# -*- coding: utf-8 -*-
"""Recorta arte gerada sobre fundo magenta (#FF00FF) e salva PNG transparente na altura do GDD §10.
Uso: python tools/recortar.py <entrada> <saida.png> [altura]   (heróis 300, lacaios 220)
Usa o mesmo recorte de tools/auditoria/cut_and_compare.py (chroma key + despill + crop + resize)."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent / "auditoria"))
from cut_and_compare import chroma_cutout  # noqa: E402

if __name__ == "__main__":
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    src, dst = Path(sys.argv[1]), Path(sys.argv[2])
    h = int(sys.argv[3]) if len(sys.argv) > 3 else 300
    im = chroma_cutout(src, target_h=h, pad=0)
    im.save(dst, "PNG", optimize=True)
    print(f"{dst.name}: {im.size[0]}x{im.size[1]}")
