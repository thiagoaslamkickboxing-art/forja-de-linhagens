#!/usr/bin/env python3
"""
Forja de Linhagens — recorte das artes do HUD de batalha (estilo "dourado heroico", 06/12/2026).
Fonte (não vai para o site): tools/hud/fonte/{muralha,molduras,icones,efeitos}.jpg, 2048x2048, fundo magenta.
Saída: public/img/hud/*.webp + hud.json (medidas usadas pelo jogo).

  muralha.jpg  2x2: intacto, rachado, danificado, ruína  -> wall_0..3.webp (mesmo recorte nos 4)
  molduras.jpg 2x2: barra de cima, barra de baixo, botão redondo, pílula
               barras -> bar_top_{L,M,C,R}.webp / bar_bot_{L,M,C,R}.webp (fatias: pontas e ornamento fixos, M estica)
               round.webp; pill.webp (miolo transparente: o jogo pinta o dourado do botão por baixo)
  icones.jpg   3x3: shield, bolt, heal / meteor, coin, heart / swords, pause, hourglass -> ico_<nome>.webp
  efeitos.jpg  2x2: fire, smoke, chips, sparkle -> fx_<nome>.webp

Uso: python tools/hud/cut_hud.py      (requer pillow numpy scipy)
"""
import json
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent.parent
SRC = ROOT / "tools" / "hud" / "fonte"
OUT = ROOT / "public" / "img" / "hud"


def key(rgb):
    """Chroma key magenta (mesma lógica do tools/anim_combo.py), com despill."""
    x = rgb.astype(np.float32)
    r, g, b = x[..., 0], x[..., 1], x[..., 2]
    mag = np.minimum(r, b) - g
    # só é fundo o que tem R e B parecidos (magenta/lilás); rubi e vermelho-rosado (B bem menor que R) ficam
    ratio = b / np.maximum(r, 1)
    mag = np.where((ratio > 0.62) & (ratio < 1.6), mag, np.minimum(mag, 0))
    a = np.full(mag.shape, 255.0, np.float32)
    soft = mag > 10
    a[soft] = (1 - np.clip((mag[soft] - 10) / 40, 0, 1)) * 255
    a[mag > 62] = 0
    spill = np.clip(mag, 0, 160)
    dsp = mag > 8
    out = x.copy()
    out[..., 0] = np.where(dsp, np.maximum(0, r - spill * 0.65), r)
    out[..., 2] = np.where(dsp, np.maximum(0, b - spill * 0.65), b)
    out[..., 1] = np.where(dsp, np.minimum(255, g + spill * 0.12), g)
    al = Image.fromarray(a.astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.6))
    return np.dstack([out.astype(np.uint8), np.array(al)])


def drop_specks(rgba, frac=0.004):
    m = rgba[..., 3] > 24
    lab, n = ndimage.label(m)
    if n > 1:
        sz = ndimage.sum(m, lab, range(1, n + 1))
        keep = np.zeros(n + 1, bool)
        keep[1:] = sz >= max(30, sz.max() * frac)
        rgba[..., 3] = np.where(keep[lab], rgba[..., 3], 0)
    return rgba


def fill_holes(rgba, color, alpha=255):
    """Buracos fechados (transparentes, sem ligação com a borda): pedras/vidro na cor do fundo que o recorte apagou."""
    clear = rgba[..., 3] < 128
    lab, n = ndimage.label(clear)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])))
    hole = clear & ~np.isin(lab, list(border))
    if hole.any():
        yy, xx = np.nonzero(hole)
        shade = 0.75 + 0.35 * (1 - (yy - yy.min()) / max(1, yy.max() - yy.min()))
        for i, c in enumerate(color):
            rgba[yy, xx, i] = np.clip(c * shade, 0, 255).astype(np.uint8)
        rgba[yy, xx, 3] = alpha
    return rgba, int(hole.sum())


def bbox(rgba, t=24):
    ys, xs = np.nonzero(rgba[..., 3] > t)
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1


def quads(img, n):
    h, w = img.shape[:2]
    cw, ch = w // n, h // n
    return [(c * cw, r * ch, (c + 1) * cw, (r + 1) * ch) for r in range(n) for c in range(n)]


def save(arr, name, max_w=None, max_h=None):
    im = Image.fromarray(arr, "RGBA")
    s = 1.0
    if max_w and im.width > max_w: s = min(s, max_w / im.width)
    if max_h and im.height > max_h: s = min(s, max_h / im.height)
    if s < 1: im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    im.save(OUT / (name + ".webp"), quality=90, alpha_quality=100, method=6)
    return im.width, im.height


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    meta = {}

    # ---- muralha: recorte comum aos 4 estados (posição idêntica) ----
    im = np.array(Image.open(SRC / "muralha.jpg").convert("RGB"))
    cells = [key(im[y0:y1, x0:x1]) for (x0, y0, x1, y1) in quads(im, 2)]
    cells = [drop_specks(c) for c in cells]
    bb = [bbox(c) for c in cells]
    X0 = min(b[0] for b in bb); Y0 = min(b[1] for b in bb); X1 = max(b[2] for b in bb); Y1 = max(b[3] for b in bb)
    # bordas laterais: o desenho encosta no limite do quadro; usa a largura toda para os trechos encaixarem
    X0, X1 = 0, cells[0].shape[1]
    for i, c in enumerate(cells):
        w, h = save(c[Y0:Y1, X0:X1], f"wall_{i}", max_w=480)
    meta["wall"] = {"w": w, "h": h, "states": 4}

    # ---- molduras ----
    im = np.array(Image.open(SRC / "molduras.jpg").convert("RGB"))
    q = quads(im, 2)
    for qi, nm in [(0, "bar_top"), (1, "bar_bot")]:
        x0, y0, x1, y1 = q[qi]
        c = drop_specks(key(im[y0:y1, x0:x1]))
        c, _ = fill_holes(c, (60, 140, 220))
        bx0, by0, bx1, by1 = bbox(c)
        c = c[by0:by1, bx0:bx1]
        H, Wd = c.shape[:2]
        # pontas: 22% de cada lado; ornamento central: 40% do meio; trechos lisos entre eles esticam (M)
        capw = int(Wd * 0.18); cw = int(Wd * 0.36); cx = Wd // 2
        L = c[:, :capw]; R = c[:, Wd - capw:]; C = c[:, cx - cw // 2: cx + cw // 2]
        mx = capw + (cx - cw // 2 - capw) // 2
        M = c[:, mx - 3: mx + 3]
        sw = 1 if H <= 160 else 160 / H
        parts = {}
        for k, arr in (("L", L), ("M", M), ("C", C), ("R", R)):
            pw, ph = save(arr, f"{nm}_{k}", max_h=160)
            parts[k] = [pw, ph]
        meta[nm] = parts
    # botão redondo
    x0, y0, x1, y1 = q[2]
    c = drop_specks(key(im[y0:y1, x0:x1])); bx0, by0, bx1, by1 = bbox(c)
    meta["round"] = save(c[by0:by1, bx0:bx1], "round", max_w=192)
    # pílula: pedras laterais (roxas, apagadas pelo recorte) viram azuis; miolo escuro vira transparente
    x0, y0, x1, y1 = q[3]
    c = drop_specks(key(im[y0:y1, x0:x1]))
    c, nh = fill_holes(c, (60, 150, 230))
    bx0, by0, bx1, by1 = bbox(c); c = c[by0:by1, bx0:bx1].copy()
    hh, ww = c.shape[:2]
    cen = c[hh // 2 - 5: hh // 2 + 5, ww // 2 - 5: ww // 2 + 5, :3].reshape(-1, 3).mean(0)
    d = np.sqrt(((c[..., :3].astype(float) - cen) ** 2).sum(-1)) < 38
    lab, n = ndimage.label(d)
    inner = lab == lab[hh // 2, ww // 2]
    c[inner, 3] = 0
    meta["pill"] = save(c, "pill", max_w=512)
    meta["pill_holes_filled"] = nh

    # ---- ícones ----
    im = np.array(Image.open(SRC / "icones.jpg").convert("RGB"))
    names = ["shield", "bolt", "heal", "meteor", "coin", "heart", "swords", "pause", "hourglass"]
    for (x0, y0, x1, y1), nm in zip(quads(im, 3), names):
        c = drop_specks(key(im[y0:y1, x0:x1]))
        if nm == "hourglass":
            c, _ = fill_holes(c, (170, 215, 240), alpha=150)  # vidro lilás apagado -> vidro azul-claro translúcido
        bx0, by0, bx1, by1 = bbox(c)
        s = max(bx1 - bx0, by1 - by0); pad = int(s * 0.04)
        sq = np.zeros((s + 2 * pad, s + 2 * pad, 4), np.uint8)
        ox = pad + (s - (bx1 - bx0)) // 2; oy = pad + (s - (by1 - by0)) // 2
        sq[oy:oy + by1 - by0, ox:ox + bx1 - bx0] = c[by0:by1, bx0:bx1]
        save(sq, "ico_" + nm, max_w=128)
    meta["icons"] = names

    # ---- efeitos (quadros com borda cinza: recorta por dentro) ----
    im = np.array(Image.open(SRC / "efeitos.jpg").convert("RGB"))
    for (x0, y0, x1, y1), nm in zip(quads(im, 2), ["fire", "smoke", "chips", "sparkle"]):
        ins = 40
        c = drop_specks(key(im[y0 + ins:y1 - ins, x0 + ins:x1 - ins]), frac=0.0005)
        bx0, by0, bx1, by1 = bbox(c)
        save(c[by0:by1, bx0:bx1], "fx_" + nm, max_w=256, max_h=256)
    meta["fx"] = ["fire", "smoke", "chips", "sparkle"]

    (OUT / "hud.json").write_text(json.dumps(meta, indent=1), encoding="utf-8")
    print(json.dumps(meta))


if __name__ == "__main__":
    main()
