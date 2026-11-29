# -*- coding: utf-8 -*-
"""
Recorta sprites gerados com fundo magenta (#FF00FF), faz despill,
remove ilhas minusculas, ajusta altura alvo com margem transparente
e gera prancha comparativa (Referencias vs Antigo vs Novo vs 100px).
Salva apenas em tools/auditoria/teste_geracao/.
"""
from pathlib import Path
from collections import deque
from PIL import Image, ImageDraw, ImageFilter

REPO = Path(__file__).resolve().parents[2]
ART_DIR = Path(r"C:\Users\thiag\.gemini\antigravity\brain\a1ad4769-878d-4fc1-90e1-e105267d0d73")
OUT_DIR = Path(__file__).resolve().parent / "teste_geracao"
OUT_DIR.mkdir(parents=True, exist_ok=True)

TESTS = [
    ("arcanjo", ART_DIR / "arcanjo_raw_1795920783584.jpg", 300),
    ("rainha",  ART_DIR / "rainha_raw_1795920874722.jpg",  300),
    ("corvos",  ART_DIR / "corvos_raw_1795920817854.jpg",  300),
]

REFS = [
    REPO / "tools/auditoria/ref/e_golemmagma.jpeg",
    REPO / "tools/auditoria/ref/e_troll.jpeg",
    REPO / "tools/auditoria/ref/maldicao.jpg",
]


def is_bg_magenta(r, g, b):
    # Fundo magenta puro ou comprimido em JPEG (~#E40ED0 .. #FF00FF)
    return (r > 150 and b > 150 and g < 110 and (r - g) > 60 and (b - g) > 60)


def chroma_cutout(img_path: Path, target_h: int = 300, pad: int = 6) -> Image.Image:
    im = Image.open(img_path).convert("RGBA")
    w, h = im.size
    px = im.load()

    # 1. Flood-fill a partir das bordas para marcar fundo magenta conectado
    bg = [[False] * w for _ in range(h)]
    q = deque()
    for x in range(w):
        for y in (0, h - 1):
            r, g, b, _ = px[x, y]
            if is_bg_magenta(r, g, b) and not bg[y][x]:
                bg[y][x] = True
                q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            r, g, b, _ = px[x, y]
            if is_bg_magenta(r, g, b) and not bg[y][x]:
                bg[y][x] = True
                q.append((x, y))

    while q:
        x, y = q.popleft()
        for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
            if 0 <= nx < w and 0 <= ny < h and not bg[ny][nx]:
                r, g, b, _ = px[nx, ny]
                if is_bg_magenta(r, g, b):
                    bg[ny][nx] = True
                    q.append((nx, ny))

    # Tambem limpa buracos internos de fundo magenta puro (ex: entre braco e cajado)
    for y in range(h):
        for x in range(w):
            if not bg[y][x]:
                r, g, b, _ = px[x, y]
                if r > 195 and b > 195 and g < 70 and (r - g) > 130 and (b - g) > 130:
                    bg[y][x] = True

    # 2. Aplica mascara + despill de 2px na borda + erodir franja semi-magenta
    for y in range(h):
        for x in range(w):
            if bg[y][x]:
                px[x, y] = (0, 0, 0, 0)

    # Dilata a borda do fundo em 1-2px para remover halos JPEG magenta
    to_clear = []
    to_despill = []
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            if not bg[y][x]:
                near_bg = (
                    bg[y - 1][x] or bg[y + 1][x] or bg[y][x - 1] or bg[y][x + 1]
                    or bg[y - 1][x - 1] or bg[y + 1][x + 1] or bg[y - 1][x + 1] or bg[y + 1][x - 1]
                )
                if near_bg:
                    r, g, b, a = px[x, y]
                    # Se ainda tem forte componente magenta de JPEG, apaga
                    if (r - g) > 45 and (b - g) > 45 and r > 90 and b > 90:
                        to_clear.append((x, y))
                    else:
                        to_despill.append((x, y))
    for x, y in to_clear:
        px[x, y] = (0, 0, 0, 0)
        bg[y][x] = True

    # Segunda passada de despill suave nos pixels agora adjacentes ao fundo
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            if not bg[y][x]:
                if bg[y - 1][x] or bg[y + 1][x] or bg[y][x - 1] or bg[y][x + 1]:
                    r, g, b, a = px[x, y]
                    if r > g and b > g and min(r - g, b - g) > 20:
                        # Puxa para cor escura do contorno (despill)
                        nr = min(r, g + 10)
                        nb = min(b, g + 10)
                        px[x, y] = (nr, g, nb, a)

    # 3. Crop no bounding box opaco
    bbox = im.getbbox()
    if bbox:
        im = im.crop(bbox)

    # 4. Redimensiona para altura exata target_h preservando proporcao
    cw, ch = im.size
    scale = target_h / ch
    nw = max(1, round(cw * scale))
    nh = target_h
    im = im.resize((nw, nh), Image.LANCZOS)

    # Limpa alpha residual bem baixo e qualquer resquicio magenta apos LANCZOS
    px2 = im.load()
    for y in range(nh):
        for x in range(nw):
            r, g, b, a = px2[x, y]
            if a < 28:
                px2[x, y] = (0, 0, 0, 0)
            elif a < 220 and r > g + 25 and b > g + 25:
                px2[x, y] = (min(r, g + 8), g, min(b, g + 8), a)

    # 5. Adiciona margem transparente (pad px) para nao encostar na borda
    canvas = Image.new("RGBA", (nw + 2 * pad, nh + 2 * pad), (0, 0, 0, 0))
    canvas.paste(im, (pad, pad), im)
    return canvas


def main():
    cut_paths = {}
    for name, raw_path, target_h in TESTS:
        out_im = chroma_cutout(raw_path, target_h=target_h, pad=6)
        out_path = OUT_DIR / f"{name}.png"
        out_im.save(out_path, "PNG")
        cut_paths[name] = out_path
        bbox = out_im.getbbox()
        bh = (bbox[3] - bbox[1]) if bbox else 0
        print(f"Salvo {out_path.name}: canvas={out_im.size}, char_h={bh}/{target_h}px")

    # Monta prancha comparativa: Referencias no topo + 3 linhas (Antigo | Novo 300px | Novo 100px)
    W = 1120
    H = 220 + 3 * 360
    sheet = Image.new("RGBA", (W, H), (28, 36, 32, 255))
    draw = ImageDraw.Draw(sheet)

    draw.text((20, 14), "REFERENCIAS OFICIAIS (padrao do artista)", fill=(240, 210, 120, 255))
    for i, rp in enumerate(REFS):
        rim = Image.open(rp).convert("RGBA")
        rim.thumbnail((170, 170), Image.LANCZOS)
        x = 260 + i * 220
        sheet.paste(rim, (x, 38), rim)
        draw.text((x, 20), rp.name, fill=(210, 220, 215, 255))

    y0 = 220
    for idx, (name, _, _) in enumerate(TESTS):
        ry = y0 + idx * 360
        draw.rectangle([10, ry, W - 10, ry + 348], outline=(70, 95, 82, 255), width=2)
        draw.text((24, ry + 10), f"{name.upper()} — ANTIGO (img/{name}.png)", fill=(255, 160, 140, 255))
        draw.text((400, ry + 10), f"NOVO RECORTADO (300px + margem)", fill=(130, 245, 170, 255))
        draw.text((820, ry + 10), f"NOVO EM 100px (silhueta)", fill=(160, 220, 255, 255))

        old_im = Image.open(REPO / "public" / "img" / f"{name}.png").convert("RGBA")
        new_im = Image.open(cut_paths[name]).convert("RGBA")
        small_im = new_im.copy()
        small_im.thumbnail((100, 100), Image.LANCZOS)

        # Centraliza em cada coluna
        sheet.paste(old_im, (180 - old_im.width // 2, ry + 38 + (300 - old_im.height) // 2), old_im)
        sheet.paste(new_im, (570 - new_im.width // 2, ry + 34 + (312 - new_im.height) // 2), new_im)
        sheet.paste(small_im, (920 - small_im.width // 2, ry + 130), small_im)

    comp_path = OUT_DIR / "comparativo_teste.png"
    sheet.save(comp_path, "PNG")
    print(f"Comparativo salvo em {comp_path}")


if __name__ == "__main__":
    main()
