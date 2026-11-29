# -*- coding: utf-8 -*-
"""
Corrige tecnicamente os 38 sprites aprovados (CORRIGIR SO O RECORTE):
- Faz backup do original em tools/auditoria/backup_antigos/
- Remove manchas soltas minusculas (componentes desconectados < 0.8% da area opaca principal)
- Ajusta altura para target_h caso esteja fora de +-5%
- Adiciona margem transparente de 6px em todos os lados (elimina encosta na borda)
"""
import json
import shutil
import sys
from pathlib import Path
from collections import deque
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
import build_report as br

REPO = Path(__file__).resolve().parents[2]
METRICS = Path(__file__).resolve().parent / "tech_metrics.json"
BAK = Path(__file__).resolve().parent / "backup_antigos"
BAK.mkdir(parents=True, exist_ok=True)


def remove_tiny_islands(im: Image.Image, max_island_ratio: float = 0.008) -> tuple[Image.Image, int]:
    w, h = im.size
    px = im.load()
    vis = [[False] * w for _ in range(h)]
    comps = []
    for y in range(h):
        for x in range(w):
            if not vis[y][x] and px[x, y][3] >= 20:
                q = deque([(x, y)])
                vis[y][x] = True
                pts = []
                while q:
                    cx, cy = q.popleft()
                    pts.append((cx, cy))
                    for nx, ny in ((cx - 1, cy), (cx + 1, cy), (cx, cy - 1), (cx, cy + 1)):
                        if 0 <= nx < w and 0 <= ny < h and not vis[ny][nx] and px[nx, ny][3] >= 20:
                            vis[ny][nx] = True
                            q.append((nx, ny))
                comps.append(pts)
    if len(comps) <= 1:
        return im, 0
    comps.sort(key=len, reverse=True)
    main_area = len(comps[0])
    removed = 0
    for pts in comps[1:]:
        if len(pts) < main_area * max_island_ratio:
            for cx, cy in pts:
                px[cx, cy] = (0, 0, 0, 0)
            removed += 1
    return im, removed


def main():
    data = json.loads(METRICS.read_text(encoding="utf-8"))
    fixed = 0
    for it in data["items"]:
        sc = br.score_sprite(it)
        _, dec = br.decide(sc[:7], it["problems"])
        if dec != "CORRIGIR SÓ O RECORTE":
            continue
        p = REPO / "public" / "img" / it["file"]
        if not p.exists():
            continue
        bak_p = BAK / it["file"]
        if not bak_p.exists():
            shutil.copy2(p, bak_p)

        im = Image.open(p).convert("RGBA")
        im, rem = remove_tiny_islands(im)
        bbox = im.getbbox()
        if bbox:
            im = im.crop(bbox)

        cw, ch = im.size
        th = it["target_h"]
        # Ajusta altura se fora de +-5%
        if abs(ch - th) / th > 0.05:
            scale = th / ch
            im = im.resize((max(1, round(cw * scale)), th), Image.LANCZOS)

        nw, nh = im.size
        pad = 6
        canvas = Image.new("RGBA", (nw + 2 * pad, nh + 2 * pad), (0, 0, 0, 0))
        canvas.paste(im, (pad, pad), im)
        canvas.save(p, "PNG")
        fixed += 1
        print(f"Limpo {it['file']}: {cw}x{ch} -> {nw}x{nh} (+{pad}px pad, -{rem} ilhas)")

    print(f"Total limpos: {fixed}")


if __name__ == "__main__":
    main()
