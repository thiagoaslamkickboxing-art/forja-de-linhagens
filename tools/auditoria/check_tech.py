#!/usr/bin/env python3
"""
Auditoria Técnica e Geração de Pranchas de Inspeção Visual — Forja de Linhagens.
SOMENTE LEITURA sobre img/ e index.html; escreve apenas em tools/auditoria/.
"""

import colorsys
import json
import math
import re
from collections import deque
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

REPO = Path(__file__).resolve().parent.parent.parent
IMG_DIR = REPO / "public" / "img"
ANIM_DIR = IMG_DIR / "anim"
AUD_DIR = REPO / "tools" / "auditoria"
REF_DIR = AUD_DIR / "ref"
SHEETS_DIR = AUD_DIR / "sheets"

# Sprites novos já no padrão (ignorar)
IGNORE_IDS = {
    "e_goblin", "e_javali", "e_besouro", "e_arqgob", "e_zumbi", "e_sapo",
    "e_mosquito", "e_bruxalodo", "e_lodo", "e_mumia", "e_escorpiao",
    "e_nomade", "e_abutre", "e_escaravelho", "e_kobold", "e_raposa",
    "e_golemgelo", "e_coruja", "e_troll", "e_salamandra", "e_diabrete",
    "e_lancador", "e_morcego", "e_golemmagma", "e_cria", "e_sombrarast",
    "e_cavaleiro", "e_olho", "e_sacerdote", "e_arauto",
    "polvora", "ifrit", "cronomante", "estandarte", "unicornio",
    "lobisomem", "espinhos", "tesla", "maldicao",
}

IGNORE_FILES = {"icon-192.png", "icon-512.png", "icon-512-maskable.png"}


def parse_index_tables():
    html = (REPO / "index.html").read_text(encoding="utf-8")
    roster = {}
    rm = re.search(r"const ROSTER=\[([\s\S]*?)\];", html)
    if rm:
        for line in rm.group(1).splitlines():
            m = re.search(r'\["([^"]+)",(\d),"([A-Z])","([^"]+)"', line)
            if m:
                hid, tier, sch, name = m.group(1), int(m.group(2)), m.group(3), m.group(4)
                roster[hid] = {"tier": tier, "school": sch, "name": name}
    anim_ids = set()
    if ANIM_DIR.exists():
        for jf in ANIM_DIR.glob("*_walk.json"):
            anim_ids.add(jf.name.replace("_walk.json", ""))
        for jf in ANIM_DIR.glob("*_atk.json"):
            anim_ids.add(jf.name.replace("_atk.json", ""))
    return roster, anim_ids


def classify_sprite(fname: str, roster: dict):
    stem = Path(fname).stem
    base_id = stem
    var = ""
    m = re.match(r"^(.+)_([CREL])$", stem)
    if m and m.group(1) in roster:
        base_id, var = m.group(1), m.group(2)

    if base_id in IGNORE_IDS or stem in IGNORE_IDS:
        return None
    if fname in IGNORE_FILES:
        return None

    if base_id in roster:
        info = roster[base_id]
        t = info["tier"]
        if t == 1:
            return {"tipo": "heroi-base", "prio": 1, "target_h": 300, "base_id": base_id, "var": "", "tier": 1, "school": info["school"], "name": info["name"]}
        if t == 5:
            return {"tipo": "Deus", "prio": 2, "target_h": 340, "base_id": base_id, "var": "", "tier": 5, "school": info["school"], "name": info["name"]}
        if t == 4:
            return {"tipo": f"fusao-nv4{(' '+var) if var else ' (base)'}", "prio": 3, "target_h": 300, "base_id": base_id, "var": var, "tier": 4, "school": info["school"], "name": info["name"]}
        return {"tipo": f"fusao-nv{t}{(' '+var) if var else ' (base)'}", "prio": 4, "target_h": 300, "base_id": base_id, "var": var, "tier": t, "school": info["school"], "name": info["name"]}

    if stem.startswith("e_"):
        return {"tipo": "inimigo", "prio": 5, "target_h": 320, "base_id": stem, "var": "", "tier": 0, "school": "-", "name": stem}
    if stem.startswith("b_"):
        return {"tipo": "chefe", "prio": 5, "target_h": 320, "base_id": stem, "var": "", "tier": 0, "school": "-", "name": stem}
    if stem.startswith("m_"):
        return {"tipo": "lacaio", "prio": 6, "target_h": 220, "base_id": stem, "var": "", "tier": 0, "school": "-", "name": stem}
    return {"tipo": "outro", "prio": 7, "target_h": 300, "base_id": stem, "var": "", "tier": 0, "school": "-", "name": stem}


def measure_outline_and_color(im_rgb, fg_mask, w, h, bbox):
    """Calcula saturação média, brilho médio (HSV) e mediana da largura do contorno escuro (lum < 25%) normalizada pela altura."""
    x0, y0, x1, y1 = bbox
    bh = max(1, y1 - y0 + 1)
    px = im_rgb.load()

    sats = []
    vals = []
    # Passo adaptativo para velocidade em imagens grandes (refs 1536x2752)
    step = max(1, bh // 260)
    for y in range(y0, y1 + 1, step):
        row = fg_mask[y]
        for x in range(x0, x1 + 1, step):
            if row[x]:
                r, g, b = px[x, y]
                _, s, v = colorsys.rgb_to_hsv(r / 255.0, g / 255.0, b / 255.0)
                sats.append(s)
                vals.append(v)

    mean_sat = sum(sats) / len(sats) if sats else 0.0
    mean_val = sum(vals) / len(vals) if vals else 0.0

    # Espessura do contorno: varre linhas horizontais/verticais a partir da borda externa do personagem
    widths = []
    scan_step = max(1, bh // 80)
    max_run = max(6, int(bh * 0.06))
    for y in range(y0 + 2, y1 - 1, scan_step):
        row = fg_mask[y]
        # Da esquerda para direita
        for x in range(x0, x1 + 1):
            if row[x]:
                run = 0
                for k in range(max_run):
                    if x + k > x1 or not row[x + k]:
                        break
                    r, g, b = px[x + k, y]
                    lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255.0
                    if lum < 0.25:
                        run += 1
                    else:
                        break
                if run > 0:
                    widths.append(run / float(bh))
                break
        # Da direita para esquerda
        for x in range(x1, x0 - 1, -1):
            if row[x]:
                run = 0
                for k in range(max_run):
                    if x - k < x0 or not row[x - k]:
                        break
                    r, g, b = px[x - k, y]
                    lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255.0
                    if lum < 0.25:
                        run += 1
                    else:
                        break
                if run > 0:
                    widths.append(run / float(bh))
                break

    widths.sort()
    med_outline_rel = widths[len(widths) // 2] if widths else 0.0
    return mean_sat, mean_val, med_outline_rel


def analyze_references():
    refs = []
    for rf in sorted(REF_DIR.iterdir()):
        if not rf.is_file():
            continue
        im = Image.open(rf).convert("RGB")
        # Reduz para máx 600 px de altura só em memória para medição rápida e uniforme
        w0, h0 = im.size
        if h0 > 600:
            sc = 600.0 / h0
            im = im.resize((int(round(w0 * sc)), 600), Image.Resampling.BILINEAR)
        w, h = im.size
        px = im.load()
        fg = [[False] * w for _ in range(h)]
        x0, y0, x1, y1 = w, h, -1, -1
        for y in range(h):
            for x in range(w):
                r, g, b = px[x, y]
                if not (r > 180 and b > 180 and g < 90):
                    fg[y][x] = True
                    if x < x0: x0 = x
                    if x > x1: x1 = x
                    if y < y0: y0 = y
                    if y > y1: y1 = y
        sat, val, out_rel = measure_outline_and_color(im, fg, w, h, (x0, y0, x1, y1))
        refs.append({
            "file": rf.name, "orig_size": [w0, h0],
            "sat": round(sat, 4), "val": round(val, 4),
            "outline_rel": round(out_rel, 5),
            "outline_px_at_300": round(out_rel * 300.0, 2)
        })
    avg_sat = sum(r["sat"] for r in refs) / len(refs)
    avg_val = sum(r["val"] for r in refs) / len(refs)
    avg_out = sum(r["outline_rel"] for r in refs) / len(refs)
    return {
        "items": refs,
        "avg_sat": round(avg_sat, 4),
        "avg_val": round(avg_val, 4),
        "avg_outline_rel": round(avg_out, 5),
        "avg_outline_px_at_300": round(avg_out * 300.0, 2),
    }


def count_stray_islands(fg, w, h, bbox):
    """Conta ilhas de pixels opacos separadas do corpo principal (ignora micro-ruído < 2 px, mas registra ilhas >= 3 px)."""
    x0, y0, x1, y1 = bbox
    visited = [[False] * w for _ in range(h)]
    sizes = []
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if fg[y][x] and not visited[y][x]:
                q = deque([(x, y)])
                visited[y][x] = True
                cnt = 0
                while q:
                    cx, cy = q.popleft()
                    cnt += 1
                    for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1), (-1, -1), (1, -1), (-1, 1), (1, 1)):
                        nx, ny = cx + dx, cy + dy
                        if x0 <= nx <= x1 and y0 <= ny <= y1 and fg[ny][nx] and not visited[ny][nx]:
                            visited[ny][nx] = True
                            q.append((nx, ny))
                sizes.append(cnt)
    if not sizes:
        return 0, 0
    sizes.sort(reverse=True)
    main = sizes[0]
    # Ilhas separadas que não são o corpo principal (considera >= 4 px para evitar 1px de ponta de cabelo/partícula mínima ou >= 1px)
    stray = [s for s in sizes[1:] if s >= 4]
    return len(stray), sum(stray)


def analyze_sprite(fpath: Path, meta: dict, ref_stats: dict, has_anim: bool):
    im_raw = Image.open(fpath)
    has_alpha = im_raw.mode in ("RGBA", "LA") or ("transparency" in im_raw.info)
    im = im_raw.convert("RGBA")
    w, h = im.size
    px = im.load()

    fg = [[False] * w for _ in range(h)]
    op = [[False] * w for _ in range(h)]
    x0, y0, x1, y1 = w, h, -1, -1
    edge_opaque = False

    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a > 10:
                fg[y][x] = True
                if x < x0: x0 = x
                if x > x1: x1 = x
                if y < y0: y0 = y
                if y > y1: y1 = y
                if x == 0 or y == 0 or x == w - 1 or y == h - 1:
                    edge_opaque = True
            if a > 200:
                op[y][x] = True

    if x1 < x0 or y1 < y0:
        return {"file": fpath.name, **meta, "empty": True, "problems": ["imagem vazia"]}

    bw = x1 - x0 + 1
    bh = y1 - y0 + 1
    target_h = meta["target_h"]
    h_err_pct = (bh - target_h) / float(target_h) * 100.0
    h_ok = abs(h_err_pct) <= 5.0

    # Franja magenta: pixels semitransparentes (10 < a < 245) ou de borda (fg com vizinho a <= 10)
    border_total = 0
    border_magenta = 0
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            r, g, b, a = px[x, y]
            if a <= 10:
                continue
            is_border = (a < 245)
            if not is_border:
                if x == 0 or x == w - 1 or y == 0 or y == h - 1:
                    is_border = True
                elif not (fg[y - 1][x] and fg[y + 1][x] and fg[y][x - 1] and fg[y][x + 1]):
                    is_border = True
            if is_border:
                border_total += 1
                if r > 180 and b > 180 and g < 90:
                    border_magenta += 1

    mag_pct = (100.0 * border_magenta / border_total) if border_total > 0 else 0.0
    mag_bad = mag_pct > 0.5

    # Centralização horizontal
    content_cx = (x0 + x1) / 2.0
    img_cx = (w - 1) / 2.0
    offset_x = content_cx - img_cx
    offset_x_pct = abs(offset_x) / float(w) * 100.0
    center_bad = offset_x_pct > 6.0  # > 6% da largura deslocado

    # Manchas soltas (ilhas opacas separadas do corpo principal)
    stray_cnt, stray_px = count_stray_islands(op, w, h, (x0, y0, x1, y1))

    # Saturação, brilho e espessura do contorno
    sat, val, out_rel = measure_outline_and_color(im.convert("RGB"), fg, w, h, (x0, y0, x1, y1))

    problems = []
    if not has_alpha:
        problems.append("sem canal alfa")
    if edge_opaque:
        problems.append("encosta na borda")
    if not h_ok:
        problems.append(f"altura {bh}px (alvo {target_h}px, {h_err_pct:+.1f}%)")
    if mag_bad:
        problems.append(f"franja magenta {mag_pct:.2f}% ({border_magenta}px)")
    if center_bad:
        problems.append(f"descentralizado {offset_x:+.1f}px ({offset_x_pct:.1f}%)")
    if stray_cnt > 0:
        problems.append(f"{stray_cnt} mancha(s) solta(s) ({stray_px}px)")

    return {
        "file": fpath.name,
        **meta,
        "has_anim": has_anim,
        "img_w": w, "img_h": h,
        "bbox_w": bw, "bbox_h": bh,
        "h_err_pct": round(h_err_pct, 1),
        "h_ok": h_ok,
        "has_alpha": has_alpha,
        "edge_opaque": edge_opaque,
        "magenta_px": border_magenta,
        "border_px": border_total,
        "magenta_pct": round(mag_pct, 3),
        "offset_x": round(offset_x, 1),
        "offset_x_pct": round(offset_x_pct, 1),
        "stray_islands": stray_cnt,
        "stray_px": stray_px,
        "sat": round(sat, 3),
        "sat_diff": round(sat - ref_stats["avg_sat"], 3),
        "val": round(val, 3),
        "val_diff": round(val - ref_stats["avg_val"], 3),
        "outline_rel": round(out_rel, 5),
        "outline_px_at_300": round(out_rel * 300.0, 2),
        "outline_ratio": round(out_rel / max(1e-5, ref_stats["avg_outline_rel"]), 2),
        "problems": problems,
    }


def make_contact_sheets(items, ref_images):
    SHEETS_DIR.mkdir(parents=True, exist_ok=True)
    # Remove pranchas antigas dentro de tools/auditoria/sheets/
    for old in SHEETS_DIR.glob("lote_*.png"):
        old.unlink()

    # Agrupa em lotes de no máximo 20 sprites, mantendo variantes do mesmo base_id juntas
    batches = []
    cur = []
    i = 0
    while i < len(items):
        # Pega grupo do mesmo base_id
        bid = items[i]["base_id"]
        grp = []
        while i < len(items) and items[i]["base_id"] == bid:
            grp.append(items[i])
            i += 1
        if len(cur) + len(grp) > 20 and cur:
            batches.append(cur)
            cur = []
        cur.extend(grp)
    if cur:
        batches.append(cur)

    cols = 5
    cell_w, cell_h = 260, 240
    header_h = 155
    bg_col = (24, 34, 30, 255)
    card_col = (34, 48, 42, 255)

    sheet_paths = []
    for bi, batch in enumerate(batches, 1):
        rows = math.ceil(len(batch) / cols)
        W = cols * cell_w
        H = header_h + rows * cell_h
        canvas = Image.new("RGBA", (W, H), bg_col)
        draw = ImageDraw.Draw(canvas)

        # Cabeçalho com as 3 referências lado a lado
        draw.rectangle([0, 0, W, header_h - 4], fill=(18, 24, 22, 255))
        draw.text((12, 8), f"LOTE {bi}/{len(batches)} ({len(batch)} sprites) — REFERENCIAS:", fill=(235, 200, 100, 255))
        rx = 340
        for rname, rim in ref_images:
            th = rim.copy()
            th.thumbnail((130, 125), Image.Resampling.LANCZOS)
            canvas.paste(th, (rx, 20), th if th.mode == "RGBA" else None)
            draw.text((rx, 4), rname, fill=(210, 220, 210, 255))
            rx += 155

        for idx, it in enumerate(batch):
            r = idx // cols
            c = idx % cols
            ox = c * cell_w
            oy = header_h + r * cell_h
            draw.rectangle([ox + 4, oy + 4, ox + cell_w - 5, oy + cell_h - 5], fill=card_col, outline=(70, 95, 85, 255))
            sp = Image.open(IMG_DIR / it["file"]).convert("RGBA")
            # Sprite principal (máx 155x165)
            sp1 = sp.copy()
            sp1.thumbnail((155, 165), Image.Resampling.LANCZOS)
            canvas.alpha_composite(sp1, (ox + 10 + (155 - sp1.width) // 2, oy + 26 + (165 - sp1.height) // 2))
            # Miniatura 100px de altura (teste de legibilidade F)
            sc100 = 100.0 / max(1, sp.height)
            w100 = max(1, min(80, int(round(sp.width * sc100))))
            h100 = max(1, int(round(sp.height * (w100 / max(1, sp.width)))))
            sp2 = sp.resize((w100, h100), Image.Resampling.LANCZOS)
            canvas.alpha_composite(sp2, (ox + 172 + (80 - w100) // 2, oy + 75 + (100 - h100) // 2))
            # Rótulo + info técnica
            lbl = f"{it['file']} [{it['school']}]"
            draw.text((ox + 10, oy + 8), lbl, fill=(240, 235, 210, 255))
            sub = f"H:{it['bbox_h']}/{it['target_h']} Out:{it['outline_ratio']:.2f}x Mag:{it['magenta_pct']:.1f}%"
            draw.text((ox + 10, oy + cell_h - 22), sub, fill=(255, 160, 140, 255) if it["problems"] else (150, 225, 160, 255))

        out_p = SHEETS_DIR / f"lote_{bi:02d}.png"
        canvas.convert("RGB").save(out_p, optimize=True)
        sheet_paths.append(str(out_p.relative_to(REPO)))
    return sheet_paths


def main():
    AUD_DIR.mkdir(parents=True, exist_ok=True)
    roster, anim_ids = parse_index_tables()
    ref_stats = analyze_references()

    # Carrega miniaturas das 3 referências (com magenta removido só em memória para o cabeçalho visual)
    ref_images = []
    for rf in sorted(REF_DIR.iterdir()):
        if rf.is_file():
            ref_images.append((rf.name, Image.open(rf).convert("RGBA")))

    items = []
    skipped = []
    for f in sorted(IMG_DIR.glob("*.png")):
        meta = classify_sprite(f.name, roster)
        if meta is None:
            skipped.append(f.name)
            continue
        has_anim = meta["base_id"] in anim_ids
        res = analyze_sprite(f, meta, ref_stats, has_anim)
        items.append(res)

    # Ordena por prioridade (heróis-base -> Deuses -> nv4 -> nv2/3 -> inimigos/chefes -> lacaios), base_id e variante
    var_ord = {"": 0, "C": 1, "R": 2, "E": 3, "L": 4}
    items.sort(key=lambda x: (x["prio"], x["tier"], x["base_id"], var_ord.get(x["var"], 9)))

    sheets = make_contact_sheets(items, ref_images)

    out_data = {
        "references": ref_stats,
        "total_analyzed": len(items),
        "skipped_files": skipped,
        "sheets": sheets,
        "items": items,
    }
    (AUD_DIR / "tech_metrics.json").write_text(json.dumps(out_data, indent=2, ensure_ascii=False), encoding="utf-8")

    # Resumo no stdout
    print(f"Referencias (media): sat={ref_stats['avg_sat']} val={ref_stats['avg_val']} outline_px@300={ref_stats['avg_outline_px_at_300']}px")
    print(f"Total analisados: {len(items)} | Ignorados: {len(skipped)} | Pranchas geradas: {len(sheets)}")
    by_tipo = {}
    for it in items:
        k = it["tipo"].split(" ")[0]
        by_tipo[k] = by_tipo.get(k, 0) + 1
    print("Por grupo:", by_tipo)
    with_prob = sum(1 for it in items if it["problems"])
    print(f"Com algum problema tecnico: {with_prob}/{len(items)}")


if __name__ == "__main__":
    main()
