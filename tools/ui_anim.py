# -*- coding: utf-8 -*-
"""Recorta um vídeo curto em atlas de quadros para as animações de interface (baús, pacotinho, cartas, luzes).

Uso:
  python tools/ui_anim.py <video.mp4> <chave> [--add] [--h 360] [--ini 0.0] [--fim 99] [--fps 15] [--max 36] [--gif]

  objeto (padrão): fundo magenta → transparente (chroma + despill), mesmo enquadramento em todos os quadros.
  --add          : luz sobre preto (sem recorte; o jogo desenha em "screen" e tinge).
Saída: public/img/anim/ui/<chave>.webp + entrada em public/img/anim/ui/manifest.js (window.UI_ANIM_META).
Decodifica com ffmpeg se houver; senão Media Foundation do Windows (tools/anim_worker.py).
"""
import argparse, json, math, re, sys
from pathlib import Path
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
from anim_worker import load_video_frames  # noqa: E402

OUT = ROOT / "public" / "img" / "anim" / "ui"
MAN = OUT / "manifest.js"


def key_magenta(im, tol=120.0, soft=60.0):
    """Magenta → alfa. Distância ao fundo medido nas bordas; rampa suave; despill nas bordas."""
    im = im.convert("RGB"); w, h = im.size; px = im.load()
    samp = [px[x, 0] for x in range(0, w, 8)] + [px[x, h - 1] for x in range(0, w, 8)] + [px[0, y] for y in range(0, h, 8)] + [px[w - 1, y] for y in range(0, h, 8)]
    mags = [c for c in samp if c[0] > 140 and c[2] > 140 and c[1] < 120] or [(255, 0, 255)]
    br = sorted(c[0] for c in mags)[len(mags) // 2]; bg = sorted(c[1] for c in mags)[len(mags) // 2]; bb = sorted(c[2] for c in mags)[len(mags) // 2]
    out = Image.new("RGBA", (w, h)); op = out.load()
    for y in range(h):
        for x in range(w):
            r, g, b = px[x, y]
            d = math.sqrt((r - br) ** 2 + (g - bg) ** 2 + (b - bb) ** 2)
            # "magenta-ness": vermelho e azul acima do verde
            m = min(r, b) - g
            if d < tol and m > 60:
                a = 0 if d < tol - soft else int(255 * (d - (tol - soft)) / soft)
            else:
                a = 255
            if a and m > 25:  # despill: tira o rosa da borda
                lim = g + 25
                r, b = min(r, lim + (r - b if r > b else 0) // 3), min(b, lim)
            op[x, y] = (r, g, b, a)
    a = out.getchannel("A").filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.6))
    out.putalpha(a)
    return out


def light_alpha(im, black=34):
    """Luz sobre preto: sobe o ponto de preto (o "preto" do vídeo é azulado/ruidoso) → preto puro, comprime bem.
    O jogo converte em alfa ao carregar (pack-reveal.js uiAnimImg), sem depender de mix-blend-mode."""
    im = im.convert("RGB")
    lut = [0 if v <= black else int((v - black) * 255 / (255 - black)) for v in range(256)]
    return im.point(lut * 3)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video"); ap.add_argument("chave")
    ap.add_argument("--add", action="store_true")
    ap.add_argument("--h", type=int, default=360)
    ap.add_argument("--ini", type=float, default=0.0); ap.add_argument("--fim", type=float, default=99.0)
    ap.add_argument("--fps", type=float, default=15.0); ap.add_argument("--max", type=int, default=36)
    ap.add_argument("--loop", action="store_true"); ap.add_argument("--gif", action="store_true")
    ns = ap.parse_args()

    frames, vfps = load_video_frames(Path(ns.video))
    if not frames:
        sys.exit("sem quadros")
    a, b = int(ns.ini * vfps), min(len(frames), int(ns.fim * vfps) + 1)
    frames = frames[a:b]
    step = max(1.0, vfps / ns.fps)
    pick = [frames[int(i * step)] for i in range(int(len(frames) / step))]
    fps = ns.fps
    if len(pick) > ns.max:  # menos quadros, mesma duração
        fps = ns.fps * ns.max / len(pick)
        k = len(pick) / ns.max; pick = [pick[int(i * k)] for i in range(ns.max)]

    if ns.add:
        pick = [light_alpha(f) for f in pick]
        boxes = [f.convert("L").point(lambda v: 255 if v > 12 else 0).getbbox() for f in pick]
    else:
        pick = [key_magenta(f) for f in pick]
        boxes = [f.getchannel("A").point(lambda v: 255 if v > 40 else 0).getbbox() for f in pick]
    boxes = [bx for bx in boxes if bx]
    if not boxes:
        sys.exit("nada visível nos quadros")
    x0 = min(bx[0] for bx in boxes); y0 = min(bx[1] for bx in boxes); x1 = max(bx[2] for bx in boxes); y1 = max(bx[3] for bx in boxes)
    pad = 6; W0, H0 = pick[0].size
    x0, y0, x1, y1 = max(0, x0 - pad), max(0, y0 - pad), min(W0, x1 + pad), min(H0, y1 + pad)
    s = min(1.0, ns.h / (y1 - y0))
    fw, fh = max(1, int((x1 - x0) * s)), max(1, int((y1 - y0) * s))
    cells = [f.crop((x0, y0, x1, y1)).resize((fw, fh), Image.LANCZOS) for f in pick]

    n = len(cells); cols = max(1, min(n, 4096 // fw, math.ceil(math.sqrt(n * fh / fw))))
    rows = math.ceil(n / cols)
    atlas = Image.new("RGB" if ns.add else "RGBA", (cols * fw, rows * fh), (0, 0, 0) if ns.add else (0, 0, 0, 0))
    meta = []
    for i, c in enumerate(cells):
        x, y = (i % cols) * fw, (i // cols) * fh
        atlas.paste(c, (x, y)); meta.append({"x": x, "y": y, "w": fw, "h": fh})
    OUT.mkdir(parents=True, exist_ok=True)
    img = OUT / (ns.chave + ".webp")
    atlas.save(img, "WEBP", quality=78, method=6)
    if ns.gif:
        cells[0].save(ROOT / "arte_ui_bruta" / "animacoes" / ("preview_" + ns.chave + ".gif"), save_all=True, append_images=cells[1:], duration=int(1000 / fps), loop=0, disposal=2)

    data = {}
    if MAN.exists():
        m = re.search(r"window\.UI_ANIM_META=(\{.*\});", MAN.read_text(encoding="utf-8"), re.S)
        if m:
            data = json.loads(m.group(1))
    data[ns.chave] = {"image": "img/anim/ui/" + ns.chave + ".webp", "fps": round(fps, 2), "loop": bool(ns.loop), "add": bool(ns.add),
                      "frameW": fw, "frameH": fh, "frames": meta}
    MAN.write_text("// Gerado por tools/ui_anim.py — atlas das animações de interface (baús, pacotinho, cartas, luzes).\n"
                   "window.UI_ANIM_META=" + json.dumps(data, separators=(",", ":"), sort_keys=True) + ";\n", encoding="utf-8")
    print(f"OK {ns.chave}: {n} quadros {fw}x{fh} @ {fps:.1f} fps → {img.name} ({img.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
