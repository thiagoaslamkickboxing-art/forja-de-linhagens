# -*- coding: utf-8 -*-
"""Gera as animações de interface QUADRO A QUADRO a partir das artes paradas (sem vídeo, sem crédito de IA).

  python tools/ui_frames.py            # todos: bau_<m|p|o|l|e>_abrir e pack_rasgar
  python tools/ui_frames.py bau_o pack # só alguns

Baú: aperta → a tampa (recorte da arte fechada acima da junta) levanta com luz pela fresta → clarão →
arte aberta com pulo. Pacote: treme → a tira de cima (pack_topo) voa → corpo aberto (pack_aberto).
Saída: public/img/anim/ui/<chave>.webp + window.UI_ANIM_META (mesmo player de tools/ui_anim.py), com
  box  = retângulo do objeto parado dentro do quadro (o jogo encaixa o quadro na arte parada sem pulo);
  hit  = quadro do clarão (o jogo dispara som/partículas nele).
"""
import json, math, re, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
UI = ROOT / "public" / "img" / "ui"
OUT = ROOT / "public" / "img" / "anim" / "ui"
MAN = OUT / "manifest.js"
HINGE = {"m": 0.43, "p": 0.45, "o": 0.45, "l": 0.45, "e": 0.43}  # junta tampa/corpo na arte fechada (fração da altura)
FPS = 20


def ease_out(t): return 1 - (1 - t) ** 3
def ease_in(t): return t * t


def bright(im, k):
    if abs(k - 1) < 0.01: return im
    a = im.getchannel("A"); rgb = ImageEnhance.Brightness(im.convert("RGB")).enhance(k); rgb.putalpha(a); return rgb


def scaled(im, sx, sy):
    w, h = im.size; return im.resize((max(1, round(w * sx)), max(1, round(h * sy))), Image.LANCZOS)


def glow(w, h, col, alpha):
    """elipse de luz suave (para a fresta)."""
    g = Image.new("L", (w, h), 0); d = ImageDraw.Draw(g)
    d.ellipse((w * 0.08, h * 0.3, w * 0.92, h * 0.7), fill=255)
    g = g.filter(ImageFilter.GaussianBlur(max(2, h * 0.18)))
    g = g.point(lambda v: int(v * alpha))
    out = Image.new("RGBA", (w, h), col + (0,)); out.putalpha(g); return out


def beam(w, h, col, alpha):
    """facho de luz subindo (trapézio que abre para cima, some no topo)."""
    m = Image.new("L", (w, h), 0); d = ImageDraw.Draw(m)
    d.polygon([(w * 0.3, h), (w * 0.7, h), (w * 0.9, 0), (w * 0.1, 0)], fill=255)  # longe das bordas: o desfoque não corta
    grad = Image.linear_gradient("L").resize((w, h)).point(lambda v: v * v // 255)  # 0 em cima → 255 embaixo, some cedo
    m = Image.composite(m, Image.new("L", (w, h), 0), grad).filter(ImageFilter.GaussianBlur(max(2, w * 0.03)))
    m = m.point(lambda v: int(v * alpha))
    out = Image.new("RGBA", (w, h), col + (0,)); out.putalpha(m); return out


def comp(dst, src, x, y):
    """alpha_composite que aceita posição negativa/fora do quadro (corta)."""
    sx, sy = max(0, -x), max(0, -y); x, y = max(0, x), max(0, y)
    w = min(src.width - sx, dst.width - x); h = min(src.height - sy, dst.height - y)
    if w > 0 and h > 0: dst.alpha_composite(src, (x, y), (sx, sy, sx + w, sy + h))


def write(key, frames, box, hit, fps=FPS, max_h=None):
    """frames: lista de RGBA do mesmo tamanho. box: (x,y,w,h) do objeto parado no quadro."""
    fw, fh = frames[0].size
    if max_h and fh > max_h:
        s = max_h / fh; frames = [f.resize((round(fw * s), round(fh * s)), Image.LANCZOS) for f in frames]
        box = tuple(round(v * s) for v in box); fw, fh = frames[0].size
    n = len(frames); cols = max(1, min(n, 4096 // fw, math.ceil(math.sqrt(n * fh / fw)))); rows = math.ceil(n / cols)
    atlas = Image.new("RGBA", (cols * fw, rows * fh), (0, 0, 0, 0)); meta = []
    for i, f in enumerate(frames):
        x, y = (i % cols) * fw, (i // cols) * fh; atlas.paste(f, (x, y)); meta.append({"x": x, "y": y, "w": fw, "h": fh})
    OUT.mkdir(parents=True, exist_ok=True)
    img = OUT / (key + ".webp"); atlas.save(img, "WEBP", quality=80, method=6)
    data = {}
    if MAN.exists():
        m = re.search(r"window\.UI_ANIM_META=(\{.*\});", MAN.read_text(encoding="utf-8"), re.S)
        if m: data = json.loads(m.group(1))
    data[key] = {"image": "img/anim/ui/" + key + ".webp", "fps": fps, "loop": False, "add": False, "frameW": fw, "frameH": fh,
                 "frames": meta, "box": list(box), "hit": hit, "src": "frames"}
    MAN.write_text("// Gerado por tools/ui_anim.py (vídeo) e tools/ui_frames.py (quadros das artes paradas).\n"
                   "window.UI_ANIM_META=" + json.dumps(data, separators=(",", ":"), sort_keys=True) + ";\n", encoding="utf-8")
    print(f"OK {key}: {n} quadros {fw}x{fh} @ {fps} fps, clarão no {hit} → {img.name} ({img.stat().st_size // 1024} KB)")


def chest(t, obj_w=300):
    cl = Image.open(UI / f"bau_{t}_fechado.png").convert("RGBA")
    op = Image.open(UI / f"bau_{t}_aberto.png").convert("RGBA")
    s = obj_w / cl.width; cl = scaled(cl, s, s); op = scaled(op, obj_w / op.width, obj_w / op.width)  # mesma largura do corpo
    cw, ch = cl.size; hy = round(ch * HINGE[t])
    # quadro: folga para o aperto/pulo dos lados e para a tampa/abertura em cima
    W = round(cw * 1.34); H = round(max(ch, op.height) * 1.42)
    base = H - round(ch * 0.06)                     # linha do chão (fundo do baú)
    bx, by = (W - cw) // 2, base - ch               # caixa do baú fechado parado
    lid = cl.crop((0, 0, cw, hy)); body = cl.crop((0, hy, cw, ch))
    warm = (255, 226, 140)

    def put(frame, im, sx, sy, rot=0.0, dy=0):
        """cola im ancorado no centro de baixo (chão), com escala/rotação."""
        im2 = scaled(im, sx, sy)
        if rot: im2 = im2.rotate(rot, resample=Image.BICUBIC, expand=True)
        comp(frame, im2, W // 2 - im2.width // 2, base - im2.height + dy)

    def cracked(lift, glow_a, rot):
        """baú com a tampa levantada `lift` (fração da altura) e luz na fresta."""
        top_room = round(ch * 0.35)
        loc = Image.new("RGBA", (cw, ch + top_room), (0, 0, 0, 0))
        oy = top_room
        gap = round(ch * lift)
        gh = max(6, gap + round(ch * 0.05))
        if glow_a > 0:  # luz de dentro, atrás da tampa
            b = beam(round(cw * 0.9), round(ch * 0.5), warm, 0.6 * glow_a)
            comp(loc, b, (cw - b.width) // 2, oy + hy - b.height + gh // 3)
        loc.alpha_composite(body, (0, oy + hy))
        if glow_a > 0:  # fresta acesa (interior dourado)
            g = glow(round(cw * 0.9), gh, (255, 214, 120), glow_a)
            comp(loc, g, (cw - g.width) // 2, oy + hy - gap // 2 - gh // 2)
        lf = lid.rotate(rot, resample=Image.BICUBIC, expand=True) if rot else lid
        comp(loc, lf, (cw - lf.width) // 2, oy - gap - (lf.height - hy) // 2 - (lf.height - hy) % 2)
        if glow_a > 0:  # fachos na frente, saindo da fresta
            b = beam(round(cw * 1.1), round(ch * 0.7), (255, 240, 190), 0.32 * glow_a)
            comp(loc, b, (cw - b.width) // 2, oy + hy - gap // 2 - b.height)
            g = glow(round(cw * 0.75), max(4, round(gh * 0.45)), (255, 252, 235), glow_a)
            comp(loc, g, (cw - g.width) // 2, oy + hy - gap // 2 - g.height // 2)
        return loc

    frames = []
    def new(): return Image.new("RGBA", (W, H), (0, 0, 0, 0))
    # 1) aperto (0,3 s)
    for i in range(6):
        k = ease_in((i + 1) / 6); f = new()
        put(f, bright(cl, 1 + 0.25 * k), 1 + 0.06 * k, 1 - 0.10 * k, rot=(2 if i % 2 else -2) * k); frames.append(f)
    # 2) tampa levanta e vaza luz (0,35 s)
    for i in range(7):
        k = ease_out((i + 1) / 7); f = new()
        loc = bright(cracked(0.17 * k, min(1.0, 0.3 + k), -5 * k), 1.12)
        sx, sy = 1.06 - 0.08 * k, 0.90 + 0.14 * k
        put(f, loc, sx, sy); frames.append(f)
    # 3) clarão + troca pela arte aberta, com pulo
    hit = len(frames)
    keys = [(1.14, 0.90, 2.6, 0), (1.04, 1.04, 2.0, -4), (0.95, 1.10, 1.6, -8), (0.98, 1.05, 1.3, -5),
            (1.03, 0.98, 1.15, 0), (1.01, 0.995, 1.05, 0), (1.0, 1.0, 1.0, 0)]
    for sx, sy, b, dy in keys:
        f = new(); put(f, bright(op, b), sx, sy, dy=round(ch * dy / 100)); frames.append(f)
    for _ in range(3): frames.append(frames[-1].copy())
    write(f"bau_{t}_abrir", frames, (bx, by, cw, ch), hit)


def pack():
    cl = Image.open(UI / "pack_fechado.png").convert("RGBA")
    op = Image.open(UI / "pack_aberto.png").convert("RGBA")
    tp = Image.open(UI / "pack_topo.png").convert("RGBA")
    pw, ph = cl.size; tp = scaled(tp, pw / tp.width, pw / tp.width)
    L, R, T, B = round(pw * 0.25), round(pw * 0.9), round(ph * 0.55), round(ph * 0.06)
    W, H = pw + L + R, ph + T + B; px, py = L, T; cx, cy = px + pw // 2, py + ph // 2
    seam_y = py + round(ph * 0.195)

    def new(): return Image.new("RGBA", (W, H), (0, 0, 0, 0))
    def put_c(f, im, sx=1, sy=1, rot=0.0):
        im2 = scaled(im, sx, sy)
        if rot: im2 = im2.rotate(rot, resample=Image.BICUBIC, expand=True)
        comp(f, im2, cx - im2.width // 2, cy - im2.height // 2)

    frames = []
    for i in range(6):  # treme e aperta
        k = ease_in((i + 1) / 6); f = new()
        put_c(f, bright(cl, 1 + 0.3 * k), 1 + 0.06 * k, 1 - 0.05 * k, rot=(3 if i % 2 else -3) * (0.4 + 0.6 * k))
        g = glow(round(pw * 0.92), max(6, round(ph * 0.04)), (255, 246, 210), 0.6 * k)
        comp(f, g, cx - g.width // 2, seam_y - g.height // 2); frames.append(f)
    hit = len(frames)
    n = 11
    for i in range(n):  # rasga: tira voa, corpo pula, luz na fresta
        p = ease_out((i + 1) / n); f = new()
        pop = 1.15 - 0.15 * min(1, p * 1.6) if p < 0.6 else 1.0 + 0.05 * (1 - p)
        put_c(f, bright(op, 1 + 1.2 * (1 - p)), pop, pop)
        gh = max(6, round(ph * (0.05 + 0.18 * p)))
        g = glow(round(pw * (0.95 + 0.2 * p)), gh, (255, 246, 210), max(0.0, 1 - p * 1.1))
        comp(f, g, cx - g.width // 2, seam_y - g.height // 2)
        t2 = tp.rotate(-38 * p, resample=Image.BICUBIC, expand=True)
        a = t2.getchannel("A").point(lambda v: int(v * max(0.0, 1 - p ** 2))); t2.putalpha(a)
        tx = px + round(pw * 0.55 * p) + (tp.width - t2.width) // 2
        ty = py - round(tp.height * 1.9 * p) + (tp.height - t2.height) // 2
        comp(f, t2, tx, ty); frames.append(f)
    for _ in range(2): frames.append(frames[-1].copy())
    write("pack_rasgar", frames, (px, py, pw, ph), hit)


if __name__ == "__main__":
    want = sys.argv[1:] or ["bau_m", "bau_p", "bau_o", "bau_l", "bau_e", "pack"]
    for w in want:
        if w == "pack": pack()
        elif w.startswith("bau_"): chest(w[4:])
