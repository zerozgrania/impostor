"""Generuje ikonę aplikacji i ekran startowy dla Androida (Pillow).

Uruchom z katalogu projektu:  python tools/make_icons.py
"""
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
RES = ROOT / "android" / "app" / "src" / "main" / "res"
BG = (18, 13, 36, 255)        # #120d24
PINK = (255, 91, 127)         # #ff5b7f
PURPLE = (138, 92, 255)       # #8a5cff
SS = 4                        # supersampling


def quad(p0, p1, p2, n=40):
    return [((1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0],
             (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1])
            for t in (i / n for i in range(n + 1))]


def gradient(size):
    img = Image.new("RGBA", (size, size))
    px = img.load()
    for y in range(size):
        for x in range(size):
            t = (x + y) / (2 * (size - 1))
            px[x, y] = tuple(int(PINK[i] + (PURPLE[i] - PINK[i]) * t) for i in range(3)) + (255,)
    return img


def draw_face(draw, scale, ox, oy, color=BG):
    """Rysuje kapelusz, okulary i uśmiech (współrzędne jak w logo SVG 120x120)."""
    tr = lambda pts: [(ox + x * scale, oy + y * scale) for x, y in pts]
    brim = quad((26, 52), (60, 36), (94, 52)) + [(88, 58)] + quad((88, 58), (60, 48), (32, 58))
    crown = quad((38, 44), (42, 18), (60, 18)) + quad((60, 18), (78, 18), (82, 44)) + quad((82, 44), (60, 38), (38, 44))
    draw.polygon(tr(brim), fill=color)
    draw.polygon(tr(crown), fill=color)
    for x0, y0, w, h, r in [(30, 64, 26, 16, 8), (64, 64, 26, 16, 8), (54, 69, 12, 4, 2)]:
        draw.rounded_rectangle([ox + x0 * scale, oy + y0 * scale, ox + (x0 + w) * scale, oy + (y0 + h) * scale],
                               radius=r * scale, fill=color)
    r = 2.5 * scale
    for p in tr(quad((48, 92), (60, 98), (72, 92), n=200)):
        draw.ellipse([p[0] - r, p[1] - r, p[0] + r, p[1] + r], fill=color)


def full_logo(size):
    """Okrągłe logo z gradientem na przezroczystym tle."""
    big = size * SS
    grad = gradient(big)
    mask = Image.new("L", (big, big), 0)
    ImageDraw.Draw(mask).ellipse([big * 4 / 120, big * 4 / 120, big * 116 / 120, big * 116 / 120], fill=255)
    img = Image.new("RGBA", (big, big), (0, 0, 0, 0))
    img.paste(grad, (0, 0), mask)
    draw_face(ImageDraw.Draw(img), big / 120, 0, 0)
    return img.resize((size, size), Image.LANCZOS)


def adaptive_foreground(size):
    big = size * SS
    img = Image.new("RGBA", (big, big), (0, 0, 0, 0))
    scale = big * 0.58 / 80          # cechy twarzy (~80 jednostek) w strefie bezpiecznej
    ox = big / 2 - 60 * scale
    oy = big / 2 - 58 * scale
    draw_face(ImageDraw.Draw(img), scale, ox, oy)
    return img.resize((size, size), Image.LANCZOS)


def main():
    densities = {"mdpi": 1, "hdpi": 1.5, "xhdpi": 2, "xxhdpi": 3, "xxxhdpi": 4}
    for name, f in densities.items():
        d = RES / f"mipmap-{name}"
        d.mkdir(parents=True, exist_ok=True)
        legacy = full_logo(int(48 * f))
        legacy.save(d / "ic_launcher.png")
        legacy.save(d / "ic_launcher_round.png")
        a = int(108 * f)
        adaptive_foreground(a).save(d / "ic_launcher_foreground.png")
        gradient(a).save(d / "ic_launcher_background.png")

    for xml in ("ic_launcher.xml", "ic_launcher_round.xml"):
        (RES / "mipmap-anydpi-v26" / xml).write_text(
            '<?xml version="1.0" encoding="utf-8"?>\n'
            '<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n'
            '    <background android:drawable="@mipmap/ic_launcher_background"/>\n'
            '    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>\n'
            '</adaptive-icon>\n', encoding="utf-8")

    for splash in RES.glob("drawable*/splash.png"):
        w, h = Image.open(splash).size
        img = Image.new("RGBA", (w, h), BG)
        s = int(min(w, h) * 0.28)
        logo = full_logo(s)
        img.paste(logo, ((w - s) // 2, (h - s) // 2), logo)
        img.convert("RGB").save(splash)

    full_logo(512).save(ROOT / "www" / "icon.png")
    print("Ikony i ekran startowy wygenerowane.")


if __name__ == "__main__":
    main()
