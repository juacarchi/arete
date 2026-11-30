"""Genera los iconos PNG que necesita el iPhone (iOS no acepta SVG como icono de app).
Uso: python tools/make_icons.py
"""
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent / 'icons'
ROOT.mkdir(exist_ok=True)
BRAND = (108, 92, 231)
WHITE = (255, 255, 255)


def draw(size, padding=0.0):
    s = 4  # supermuestreo para bordes suaves
    W = size * s
    img = Image.new('RGB', (W, W), BRAND)
    d = ImageDraw.Draw(img)
    # Área útil (los iconos "maskable" necesitan margen de seguridad)
    m = W * padding
    u = (W - 2 * m) / 512
    X = lambda v: m + v * u
    lw = max(2, round(26 * u))

    def line(points):
        d.line([(X(x), X(y)) for x, y in points], fill=WHITE, width=lw, joint='curve')
        r = lw / 2
        for x, y in (points[0], points[-1]):
            d.ellipse([X(x) - r, X(y) - r, X(x) + r, X(y) + r], fill=WHITE)

    line([(96, 176), (256, 100), (416, 176), (96, 176)])  # frontón
    for x in (136, 216, 296, 376):  # columnas
        line([(x, 176), (x, 364)])
    line([(96, 364), (416, 364)])
    line([(72, 412), (440, 412)])
    return img.resize((size, size), Image.LANCZOS)


draw(180, 0.08).save(ROOT / 'apple-touch-icon.png')
draw(192, 0.08).save(ROOT / 'icon-192.png')
draw(512, 0.08).save(ROOT / 'icon-512.png')
draw(512, 0.18).save(ROOT / 'icon-maskable-512.png')
print('Iconos generados en', ROOT)
