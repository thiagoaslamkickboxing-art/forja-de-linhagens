# -*- coding: utf-8 -*-
"""Recorta arte gerada sobre fundo magenta (#FF00FF) e salva PNG transparente.

Uso:
  Arquivo único:
    python tools/recortar.py <entrada> <saida.png> [tamanho] [--moldura] [--aditivo]
  Em lote (grava em public/img/ui/ por padrão):
    python tools/recortar.py --lote <pasta> [alturaPadrao] [--saida <dir>] [--moldura] [--aditivo]

Modos:
  (padrão)   Chroma key adaptativo (tolera compressão JPG) + despill reforçado nas bordas +
             erosão 1 px + feather suave + remove manchas soltas pequenas + crop + resize.
  --moldura  Além do fundo externo, limpa também o centro/buracos magenta internos (9-slice).
             Usa dimensão máxima (lado maior = tamanho, ex.: 512 px).
  --aditivo  Imagem sobre fundo preto (fx_ui_*), sem chroma key; apenas redimensiona e salva PNG.
"""
import argparse
import math
from collections import deque
from pathlib import Path
from PIL import Image, ImageFilter

EXTS = {".png", ".jpg", ".jpeg", ".webp"}


def measure_bg(px, w, h):
    samples = []
    sx, sy = max(1, w // 32), max(1, h // 32)
    for x in range(0, w, sx):
        samples.append(px[x, 0][:3])
        samples.append(px[x, h - 1][:3])
    for y in range(0, h, sy):
        samples.append(px[0, y][:3])
        samples.append(px[w - 1, y][:3])
    mags = [c for c in samples if c[0] > 155 and c[2] > 155 and c[1] < 115]
    if not mags:
        return (255, 0, 255)
    mid = len(mags) // 2
    return (
        sorted(c[0] for c in mags)[mid],
        sorted(c[1] for c in mags)[mid],
        sorted(c[2] for c in mags)[mid],
    )


def is_bg_magenta(r, g, b, bg, tol=122.0):
    dr, dg, db = r - bg[0], g - bg[1], b - bg[2]
    dist = math.sqrt(dr * dr + dg * dg + db * db)
    mag = min(r, b) - g
    if dist < tol and mag > 38:
        return True
    if r > 165 and b > 150 and g < 135 and mag > 58 and r >= b - 18:
        return True
    return False


def cutout_magenta(
    img_path: Path,
    size: int = 300,
    moldura: bool = False,
    pad: int = 0,
    fit_max: bool = False,
    tol: float = 122.0,
) -> Image.Image:
    im = Image.open(img_path).convert("RGBA")
    w, h = im.size
    px = im.load()
    bg = measure_bg(px, w, h)

    # 1. Flood-fill a partir das bordas externas
    bg_mask = [[False] * w for _ in range(h)]
    q = deque()
    for x in range(w):
        for y in (0, h - 1):
            r, g, b, _ = px[x, y]
            if is_bg_magenta(r, g, b, bg, tol) and not bg_mask[y][x]:
                bg_mask[y][x] = True
                q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            r, g, b, _ = px[x, y]
            if is_bg_magenta(r, g, b, bg, tol) and not bg_mask[y][x]:
                bg_mask[y][x] = True
                q.append((x, y))

    while q:
        x, y = q.popleft()
        for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
            if 0 <= nx < w and 0 <= ny < h and not bg_mask[ny][nx]:
                r, g, b, _ = px[nx, ny]
                if is_bg_magenta(r, g, b, bg, tol):
                    bg_mask[ny][nx] = True
                    q.append((nx, ny))

    # 2. Buracos internos de magenta (em --moldura usa tolerancia completa; em icones exige proximidade real do fundo #FF00FF para nao furar gemas rubi/violeta)
    for y in range(h):
        for x in range(w):
            if not bg_mask[y][x]:
                r, g, b, _ = px[x, y]
                if moldura:
                    if is_bg_magenta(r, g, b, bg, tol):
                        bg_mask[y][x] = True
                else:
                    dr, dg, db = r - bg[0], g - bg[1], b - bg[2]
                    dist = math.sqrt(dr * dr + dg * dg + db * db)
                    if dist < 52.0 and g < 55 and r > 205 and b > 205:
                        bg_mask[y][x] = True

    # 3. Distancia ao fundo (proporcional ao tamanho da imagem, ate ~24 px em 1024px) para despill de halos JPG rosados
    max_despill_dist = max(10, min(28, max(w, h) // 42))
    dist_bg = [[-1] * w for _ in range(h)]
    dq = deque()
    for y in range(h):
        for x in range(w):
            if bg_mask[y][x]:
                dist_bg[y][x] = 0
                dq.append((x, y))
    while dq:
        x, y = dq.popleft()
        d = dist_bg[y][x]
        if d >= max_despill_dist:
            continue
        nd = d + 1
        for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
            if 0 <= nx < w and 0 <= ny < h and dist_bg[ny][nx] == -1:
                dist_bg[ny][nx] = nd
                dq.append((nx, ny))

    # 4. Aplica transparencia + despill reforcado nas bordas (preserva roxo/violeta onde B > R + 18)
    for y in range(h):
        for x in range(w):
            if bg_mask[y][x]:
                px[x, y] = (0, 0, 0, 0)
                continue
            d = dist_bg[y][x]
            if d == -1:
                continue
            r, g, b, a = px[x, y]
            mag = min(r, b) - g
            is_pink_mag = (r >= b - 18)
            if d <= 3 and mag > 30 and is_pink_mag:
                px[x, y] = (0, 0, 0, 0)
                continue
            if mag > 8 and (is_pink_mag or d <= 3):
                lum = (r + g + b) / 3.0
                if lum > 85 and mag > 12 and is_pink_mag:
                    # Halo brilhante rosado (chama/ouro misturado com magenta): reduz alfa perto da borda e remove azul/magenta
                    edge_factor = max(0.0, 1.0 - (d / float(max_despill_dist)))
                    t = min(1.0, (mag - 10.0) / 70.0)
                    fade = t * (0.35 + 0.65 * edge_factor)
                    new_a = int(max(0, min(255, round(255 * (1.0 - fade * 0.85)))))
                    if new_a < 24 and d <= 6:
                        px[x, y] = (0, 0, 0, 0)
                        continue
                    # Remove excesso de azul que cria o rosa, preservando dourado/laranja quente
                    nb = max(0, min(b, int(g * 0.55)))
                    nr = min(255, max(r, g))
                    px[x, y] = (nr, g, nb, new_a if d <= 8 else a)
                elif d <= 8:
                    # Contorno escuro: despill neutro
                    nr = min(r, g + 4)
                    nb = min(b, g + 4)
                    px[x, y] = (nr, g, nb, a)

    # 5. Erode 1 px + feather suave apenas na borda externa
    alpha = im.getchannel("A")
    eroded = alpha.filter(ImageFilter.MinFilter(3))
    feathered = eroded.filter(ImageFilter.GaussianBlur(0.75))
    ep, fp, ap = eroded.load(), feathered.load(), alpha.load()
    for y in range(h):
        for x in range(w):
            ev = ep[x, y]
            if ev == 0:
                ap[x, y] = 0
            elif ev < 250:
                ap[x, y] = min(ev, fp[x, y])
            else:
                ap[x, y] = 255
    im.putalpha(alpha)

    # 6. Remove manchas soltas muito pequenas (< 0.15% da area principal ou < 25 px; preservado em moldura)
    px = im.load()
    if not moldura:
        vis = [[False] * w for _ in range(h)]
        comps = []
        for y in range(h):
            for x in range(w):
                if not vis[y][x] and px[x, y][3] >= 25:
                    cq = deque([(x, y)])
                    vis[y][x] = True
                    pts = []
                    while cq:
                        cx, cy = cq.popleft()
                        pts.append((cx, cy))
                        for nx, ny in ((cx - 1, cy), (cx + 1, cy), (cx, cy - 1), (cx, cy + 1)):
                            if 0 <= nx < w and 0 <= ny < h and not vis[ny][nx] and px[nx, ny][3] >= 25:
                                vis[ny][nx] = True
                                cq.append((nx, ny))
                    comps.append(pts)
        if len(comps) > 1:
            comps.sort(key=len, reverse=True)
            thresh = max(25, int(len(comps[0]) * 0.0015))
            for pts in comps[1:]:
                if len(pts) < thresh:
                    for cx, cy in pts:
                        px[cx, cy] = (0, 0, 0, 0)

    # 7. Crop e resize
    bbox = im.getbbox()
    if bbox:
        im = im.crop(bbox)
    cw, ch = im.size
    if fit_max or moldura:
        scale = size / max(1, max(cw, ch))
    else:
        scale = size / max(1, ch)
    nw = max(1, round(cw * scale))
    nh = max(1, round(ch * scale))
    im = im.resize((nw, nh), Image.LANCZOS)

    # Despill final pos-LANCZOS
    px2 = im.load()
    for y in range(nh):
        for x in range(nw):
            r, g, b, a = px2[x, y]
            if a < 18:
                px2[x, y] = (0, 0, 0, 0)
            elif a < 220 and (min(r, b) - g) > 18 and (r >= b - 20):
                if (r + g + b) / 3.0 > 100:
                    px2[x, y] = (r, g, min(b, int(g * 0.8)), a)
                else:
                    px2[x, y] = (min(r, g + 6), g, min(b, g + 6), a)

    if pad > 0:
        canvas = Image.new("RGBA", (nw + 2 * pad, nh + 2 * pad), (0, 0, 0, 0))
        canvas.paste(im, (pad, pad), im)
        return canvas
    return im


def process_additive(img_path: Path, size: int = 512) -> Image.Image:
    im = Image.open(img_path).convert("RGB")
    cw, ch = im.size
    scale = size / max(1, max(cw, ch))
    nw, nh = max(1, round(cw * scale)), max(1, round(ch * scale))
    return im.resize((nw, nh), Image.LANCZOS)


def process_full_width(img_path: Path, width: int = 1080) -> Image.Image:
    im = Image.open(img_path).convert("RGB")
    cw, ch = im.size
    scale = width / max(1, cw)
    nw, nh = max(1, round(cw * scale)), max(1, round(ch * scale))
    return im.resize((nw, nh), Image.LANCZOS)


ALIASES = {
    "btn_barra": "frm_barra",
    "pas_on": "pas_no_on",
}


def normalize_out_name(stem: str) -> str:
    # Mantem sufixos maiusculos de escola/raridade (_F, _G, _L, _N, _R, _S, _T, _W, _C, _E, _D)
    if stem and stem[0].isupper():
        stem = stem[0].lower() + stem[1:]
    stem = ALIASES.get(stem, stem)
    return stem + ".png"


def main():
    p = argparse.ArgumentParser(description="Recorte de sprites e artes de UI sobre fundo magenta.")
    p.add_argument("--lote", metavar="PASTA", help="Recorta todas as imagens da pasta para --saida (padrão: public/img/ui)")
    p.add_argument("--saida", default="public/img/ui", help="Pasta de saída no modo --lote")
    p.add_argument("--moldura", action="store_true", help="Apaga também o magenta interno (molduras 9-slice)")
    p.add_argument("--aditivo", action="store_true", help="Imagem aditiva sobre fundo preto (sem chroma key)")
    p.add_argument("--tol", type=float, default=122.0, help="Tolerância de distância de cor do chroma key (padrão 122)")
    p.add_argument("args", nargs="*", help="Arquivo único: <entrada> <saida.png> [tamanho] | Lote: [alturaPadrão]")
    ns = p.parse_args()

    if ns.lote:
        src_dir = Path(ns.lote)
        out_dir = Path(ns.saida)
        out_dir.mkdir(parents=True, exist_ok=True)
        default_sz = int(ns.args[0]) if ns.args else 128
        valid_prefixes = ("ico_", "frm_", "btn_", "fx_ui_", "pas_")
        files = sorted(f for f in src_dir.iterdir() if f.is_file() and f.suffix.lower() in EXTS)
        for f in files:
            out_name = normalize_out_name(f.stem)
            low = out_name.lower()
            if " " in f.stem or not low.startswith(valid_prefixes):
                print(f"IGN [invalido] {f.name}")
                continue
            is_banner = low.startswith("pas_banner_")
            is_verso = low.startswith("pas_verso_")
            is_add = ns.aditivo or low.startswith("fx_ui_")
            is_frm = ns.moldura or low.startswith(("frm_", "btn_", "pas_premio_"))
            is_small_frm = low.startswith(("frm_nivel", "frm_nav"))
            if is_banner:
                im = process_full_width(f, width=1080)
                mode = "banner"
            elif is_verso:
                im = cutout_magenta(f, size=512, moldura=False, fit_max=True, tol=ns.tol)
                mode = "verso"
            elif is_add:
                im = process_additive(f, size=512 if not ns.args else default_sz)
                mode = "aditivo"
            else:
                if ns.args and not (is_frm and default_sz == 128):
                    sz = default_sz
                elif is_small_frm:
                    sz = 256
                elif is_frm:
                    sz = 512
                else:
                    sz = default_sz
                im = cutout_magenta(f, size=sz, moldura=is_frm, fit_max=True, tol=ns.tol)
                mode = "moldura" if is_frm else "icone"
            dst = out_dir / out_name
            im.save(dst, "PNG", optimize=True)
            print(f"OK [{mode:<7}] {f.name} -> {dst.name} ({im.size[0]}x{im.size[1]})")
        return

    if len(ns.args) < 2:
        p.error("Informe <entrada> <saida.png> [tamanho] ou use --lote <pasta>")
    src, dst = Path(ns.args[0]), Path(ns.args[1])
    sz = int(ns.args[2]) if len(ns.args) >= 3 else (512 if ns.moldura else 300)
    dst.parent.mkdir(parents=True, exist_ok=True)
    if ns.aditivo:
        im = process_additive(src, size=sz)
    else:
        im = cutout_magenta(src, size=sz, moldura=ns.moldura, fit_max=ns.moldura, tol=ns.tol)
    im.save(dst, "PNG", optimize=True)
    print(f"{dst.name}: {im.size[0]}x{im.size[1]}")


if __name__ == "__main__":
    main()
