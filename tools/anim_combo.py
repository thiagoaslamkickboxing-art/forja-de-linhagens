#!/usr/bin/env python3
"""
Forja de Linhagens — extrator de animação a partir de UM vídeo de 8 s (ciclo + pausa + ataque).

Fonte (não vai para o site): tools/anim-fonte/
  - herói:   <artKey>.mp4      (ex.: runas.mp4, dragao_L.mp4)  -> h_<artKey>_idle + h_<artKey>_atk
  - inimigo: e_<chave>.mp4     (ex.: e_swamp_g.mp4)            -> e_<chave>_walk + e_<chave>_atk
    (os vídeos separados e_<id>_walk.mp4 / _atk.mp4 continuam no tools/anim_worker.py)

Linha do tempo esperada: 0–4,5 s ciclo, 4,5–5,5 s pausa, 5,5–7 s um golpe, 7–8 s parado.
Não corta em tempo fixo: acha o golpe pelo pico de movimento e o ciclo pelo par de quadros
mais parecido antes dele.

Diferenças em relação ao anim_worker.py:
  - recorte FIXO (união das caixas de todos os quadros dos dois estados): a câmera é fixa,
    então não há realinhamento por quadro e os efeitos não tremem;
  - mesma escala para ciclo e ataque (o personagem não muda de tamanho ao atacar);
  - grade de até 4 colunas (atlas cabe em texturas de 4096 px no celular);
  - chroma key vetorizado (numpy).

Saída: public/img/anim/<id>_<estado>.webp/.json, prévias em tools/anim-fonte/preview/, e regenera index.json + manifest.js
com TODAS as animações da pasta (inimigos e heróis).

Uso:  python tools/anim_combo.py [--id runas] [--debug]
Requer: pip install pillow numpy ; ffmpeg no PATH.
"""
import argparse, json, re, shutil, subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "tools" / "anim-fonte"
OUT = ROOT / "public" / "img" / "anim"
PREV = SRC / "preview"  # prévias GIF ficam fora do site

TARGET_H = 200   # altura do personagem (quadro parado, mediana) dentro do atlas
PAD = 6
EDGE_FADE = 36.0  # px do vídeo
COLS = 4

CFG = {
    "hero":  {"loop": "idle", "n_loop": 24, "loop_min": 1.2, "loop_max": 3.2, "n_atk": 12, "fps_atk": 16.0},
    "enemy": {"loop": "walk", "n_loop": 8,  "loop_min": 0.45, "loop_max": 1.65, "n_atk": 8, "fps_atk": 12.0},
}


def decode(path: Path):
    ff = shutil.which("ffmpeg")
    if not ff:
        raise SystemExit("ffmpeg não encontrado no PATH")
    pr = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                         "stream=width,height,r_frame_rate", "-of", "csv=p=0", str(path)],
                        capture_output=True, text=True).stdout.strip().split(",")
    w, h = int(pr[0]), int(pr[1])
    num, den = pr[2].split("/")
    fps = float(num) / float(den or 1)
    raw = subprocess.run([ff, "-v", "error", "-i", str(path), "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                         capture_output=True).stdout
    fr = np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3)
    return fr, fps


def bg_color(f):
    h, w, _ = f.shape
    pts = np.concatenate([f[2:14, 2:14].reshape(-1, 3), f[2:14, -14:-2].reshape(-1, 3),
                          f[-14:-2, 2:14].reshape(-1, 3), f[-14:-2, -14:-2].reshape(-1, 3)]).astype(float)
    mag = np.minimum(pts[:, 0], pts[:, 2]) - pts[:, 1]
    pts = pts[mag > 30]
    return pts.mean(0) if len(pts) else np.array([255.0, 0, 255.0])


def key(f):
    """Chroma key magenta (mesmos limiares do anim_worker.py) + despill + erosão 1 px + feather."""
    x = f.astype(np.float32)
    r, g, b = x[..., 0], x[..., 1], x[..., 2]
    bg = bg_color(f)
    mag = np.minimum(r, b) - g
    dist = np.sqrt(((x - bg) ** 2).sum(-1))
    a = np.full(mag.shape, 255.0, np.float32)
    # Faixa mais larga que a do anim_worker: o Flow ilumina o fundo nos golpes (magenta vira lilás);
    # nenhuma cor dos heróis tem min(R,B) bem acima de G, exceto gemas rosa pequenas.
    soft = mag > 10
    a[soft] = (1 - np.clip((mag[soft] - 10) / 40, 0, 1)) * 255
    a[(mag > 62) & (dist < 175)] = 0
    # Raios que encostam na borda do vídeo: some aos poucos em vez de virar um retângulo
    hh, ww = mag.shape
    yy, xx = np.mgrid[0:hh, 0:ww]
    edge = np.minimum(np.minimum(xx, ww - 1 - xx), np.minimum(yy, hh - 1 - yy)).astype(np.float32)
    a *= np.clip(edge / EDGE_FADE, 0, 1)
    spill = np.clip(mag, 0, 160)
    dsp = (mag > 8) & ((a < 255) | (mag > 22))
    out = x.copy()
    out[..., 0] = np.where(dsp, np.maximum(0, r - spill * 0.65), r)
    out[..., 2] = np.where(dsp, np.maximum(0, b - spill * 0.65), b)
    out[..., 1] = np.where(dsp, np.minimum(255, g + spill * 0.12), g)
    al = Image.fromarray(a.astype(np.uint8))
    ae = al.filter(ImageFilter.MinFilter(3))
    af = np.array(ae.filter(ImageFilter.GaussianBlur(0.65)))
    af[np.array(ae) < 8] = 0
    return np.dstack([out.astype(np.uint8), af])


def small(f, w=90):
    im = Image.fromarray(f).resize((w, int(w * f.shape[0] / f.shape[1])), Image.BILINEAR)
    return np.asarray(im).astype(np.float32)


def segment(frames, fps, cfg):
    sm = np.stack([small(f) for f in frames])
    n = len(sm)
    d = np.r_[0, np.abs(np.diff(sm, axis=0)).mean(axis=(1, 2, 3))]
    k = max(1, int(round(fps * 0.12)))
    ds = np.convolve(d, np.ones(k) / k, mode="same")
    lo = int(fps * 3.0)
    p = lo + int(np.argmax(ds[lo:]))
    base = float(np.median(ds[int(fps * 0.3):int(fps * 4.0)]))
    thr = max(base * 1.6, base + 1.0)
    a0 = p
    while a0 > lo and ds[a0 - 1] > thr:
        a0 -= 1
    a1 = p
    while a1 < n - 1 and ds[a1 + 1] > thr:
        a1 += 1
    # ciclo: par (s, e) mais parecido antes do golpe, com movimento no meio
    lim = max(int(fps * 1.0), a0 - int(fps * 0.4))
    mn, mx = int(round(fps * cfg["loop_min"])), int(round(fps * cfg["loop_max"]))
    best, pair = 1e18, (int(fps * 0.3), int(fps * 0.3) + mn)
    for s in range(int(fps * 0.2), max(int(fps * 0.2) + 1, lim - mn)):
        for e in range(s + mn, min(lim, s + mx) + 1):
            diff = np.abs(sm[s] - sm[e]).mean()
            mot = np.abs(sm[s] - sm[(s + e) // 2]).mean()
            if mot < 0.6:
                continue
            sc = diff - min(mot, 6) * 0.1
            if sc < best:
                best, pair = sc, (s, e)
    return pair, (a0, a1), p, base, thr


def bbox(alpha, t=24):
    ys, xs = np.where(alpha > t)
    if not len(xs):
        return None
    return xs.min(), ys.min(), xs.max(), ys.max()


def clean_alpha(rgba):
    """Remove pontinhos soltos longe do personagem (componentes pequenos) para não inflar o recorte."""
    a = rgba[..., 3]
    m = (a > 24).astype(np.uint8)
    try:
        from scipy import ndimage
        lab, nl = ndimage.label(m)
        if nl > 1:
            sizes = ndimage.sum(m, lab, range(1, nl + 1))
            keep = np.zeros(nl + 1, bool)
            keep[1:] = sizes >= max(40, sizes.max() * 0.002)
            rgba[..., 3] = np.where(keep[lab], a, 0)
    except ImportError:
        pass
    return rgba


def round_flash(keyed, li, ai):
    """O Flow costuma pintar o clarão do golpe como uma faixa opaca até a borda do vídeo.
    Fora da silhueta do ciclo parado (união dilatada), o alfa cai numa elipse: clarão redondo, sem caixa."""
    sil = np.zeros(keyed[li[0]].shape[:2], bool)
    for i in li:
        sil |= keyed[i][..., 3] > 24
    sil = np.array(Image.fromarray(sil.astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(9))) > 0
    ys, xs = np.where(sil)
    if not len(xs):
        return
    cx, cy = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2
    rx, ry = (xs.max() - xs.min()) / 2 * 1.05, (ys.max() - ys.min()) / 2 * 0.9
    hh, ww = sil.shape
    yy, xx = np.mgrid[0:hh, 0:ww]
    d = np.sqrt(((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2)
    fall = np.clip((1.0 - d) / 0.35, 0, 1) ** 1.5
    soft = np.array(Image.fromarray((sil * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(6))) / 255.0
    mul = soft + (1 - soft) * fall * 0.85
    for i in set(ai) - set(li):
        a = keyed[i][..., 3].astype(np.float32) * mul
        keyed[i][..., 3] = a.astype(np.uint8)


def pick(lo, hi, n, closed):
    if closed:  # loop: exclui o último (igual ao primeiro)
        return [lo + int(round(i * (hi - lo) / n)) for i in range(n)]
    return [lo + int(round(i * (hi - lo) / max(1, n - 1))) for i in range(n)]


def build(name, frames, fps, kind, debug=False):
    cfg = CFG[kind]
    (s, e), (a0, a1), p, base, thr = segment(frames, fps, cfg)
    loop_dur = (e - s) / fps
    print(f"[{name}] {len(frames)} quadros a {fps:g} fps | ciclo {s/fps:.2f}–{e/fps:.2f} s ({loop_dur:.2f} s)"
          f" | golpe {a0/fps:.2f}–{a1/fps:.2f} s, pico {p/fps:.2f} s (limiar {thr:.2f}, base {base:.2f})")
    if a1 - a0 < fps * 0.3:
        print("  !! golpe muito curto: confira o vídeo (o Flow pode não ter atacado)")
    li = pick(s, e, cfg["n_loop"], True)
    ai = pick(a0, a1, cfg["n_atk"], False)
    keyed = {i: clean_alpha(key(frames[i])) for i in sorted(set(li + ai))}
    round_flash(keyed, li, ai)
    boxes = [bbox(keyed[i][..., 3]) for i in li + ai]
    boxes = [b for b in boxes if b]
    x0 = min(b[0] for b in boxes); y0 = min(b[1] for b in boxes)
    x1 = max(b[2] for b in boxes); y1 = max(b[3] for b in boxes)
    lb = [bbox(keyed[i][..., 3]) for i in li]
    ref_h = float(np.median([b[3] - b[1] + 1 for b in lb if b]))
    foot_y = float(np.median([b[3] for b in lb if b]))
    cx = float(np.median([(b[0] + b[2]) / 2 for b in lb if b]))
    sc = TARGET_H / ref_h
    cw = int(np.ceil((x1 - x0 + 1) * sc)) + PAD * 2
    ch = int(np.ceil((y1 - y0 + 1) * sc)) + PAD * 2
    piv = {"x": round((cx - x0) * sc + PAD), "y": round((foot_y - y0) * sc + PAD)}
    OUT.mkdir(parents=True, exist_ok=True)
    states = [(cfg["loop"], li, len(li) / loop_dur, True), ("atk", ai, cfg["fps_atk"], False)]
    for st, idx, sfps, loop in states:
        cols = min(COLS, len(idx))
        rows = (len(idx) + cols - 1) // cols
        atlas = Image.new("RGBA", (cw * cols, ch * rows), (0, 0, 0, 0))
        rects, cells = [], []
        for j, i in enumerate(idx):
            im = Image.fromarray(keyed[i][y0:y1 + 1, x0:x1 + 1], "RGBA")
            im = im.resize((cw - PAD * 2, ch - PAD * 2), Image.LANCZOS)
            cell = Image.new("RGBA", (cw, ch), (0, 0, 0, 0)); cell.paste(im, (PAD, PAD))
            cx_, cy_ = (j % cols) * cw, (j // cols) * ch
            atlas.paste(cell, (cx_, cy_))
            rects.append({"x": cx_, "y": cy_, "w": cw, "h": ch}); cells.append(cell)
        imp = 0
        if st == "atk":
            imp = int(np.argmin([abs(i - p) for i in idx]))
        oid = f"{name}_{st}"
        for old in OUT.glob(f"{oid}.*"):
            if old.suffix in (".png", ".webp"):
                old.unlink()
        atlas.save(OUT / f"{oid}.webp", quality=90, alpha_quality=100, method=6)
        meta = {"id": name, "state": st, "image": f"img/anim/{oid}.webp", "fps": round(sfps, 2), "loop": loop,
                "frameW": cw, "frameH": ch, "pivot": piv, "refH": TARGET_H, "frames": rects, "impactFrame": imp,
                "src": {"from": round(idx[0] / fps, 3), "to": round(idx[-1] / fps, 3)}}
        (OUT / f"{oid}.json").write_text(json.dumps(meta, indent=2), encoding="utf-8")
        gif = []
        for c in cells:
            bgc = Image.new("RGBA", c.size, (24, 42, 36, 255)); bgc.alpha_composite(c)
            gif.append(bgc.convert("P", palette=Image.ADAPTIVE, colors=255))
        PREV.mkdir(parents=True, exist_ok=True)
        gif[0].save(PREV / f"preview_{oid}.gif", save_all=True, append_images=gif[1:],
                    duration=max(40, int(1000 / sfps)), loop=0)
        print(f"  -> img/anim/{oid}.webp ({atlas.width}x{atlas.height}, {len(idx)} quadros, {sfps:.1f} fps,"
              f" célula {cw}x{ch}, pivô {piv['x']},{piv['y']}" + (f", impacto #{imp}" if st == "atk" else "") + ")")


def rebuild_index():
    idx, full = {}, {}
    pj = re.compile(r"^([eh]_[A-Za-z0-9_]+?)_(walk|atk|idle)\.json$")
    for jf in sorted(OUT.glob("*.json")):
        m = pj.match(jf.name)
        if not m:
            continue
        aid, st = m.group(1), m.group(2)
        idx.setdefault(aid, {})[st] = f"img/anim/{jf.name}"
        full.setdefault(aid, {})[st] = json.loads(jf.read_text(encoding="utf-8"))
    (OUT / "index.json").write_text(json.dumps(idx, indent=2), encoding="utf-8")
    (OUT / "manifest.js").write_text("window.ENEMY_ANIM_META=" + json.dumps(full, separators=(",", ":")) + ";\n",
                                     encoding="utf-8")
    print(f"index.json + manifest.js: {len(idx)} animação(ões)")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--id", default="")
    ap.add_argument("--debug", action="store_true")
    a = ap.parse_args()
    pat = re.compile(r"^((e_)?[A-Za-z0-9]+(?:_[A-Za-z0-9]+)?)\.mp4$")
    done = 0
    for f in sorted(SRC.glob("*.mp4")):
        if re.search(r"_(walk|atk)\.mp4$", f.name):
            continue  # vídeos separados: anim_worker.py
        m = pat.match(f.name)
        if not m or (a.id and m.group(1) != a.id):
            continue
        kind = "enemy" if m.group(2) else "hero"
        name = m.group(1) if kind == "enemy" else "h_" + m.group(1)
        frames, fps = decode(f)
        build(name, frames, fps, kind, a.debug)
        done += 1
    if not done:
        print("Nenhum vídeo em tools/anim-fonte/ (esperado: <heroi>.mp4 ou e_<chave>.mp4)")
        return 1
    rebuild_index()
    return 0


if __name__ == "__main__":
    sys.exit(main())
