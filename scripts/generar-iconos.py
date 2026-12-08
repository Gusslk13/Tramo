"""
Genera los íconos y pantallas de inicio de la PWA a partir de la marca de Tramo
(components/ui/Brand.tsx: tres barras, dos azul talavera y la última turquesa).
  python -I scripts/generar-iconos.py
Escribe en public/icons, public/splash y app/favicon.ico.
"""
import os
from PIL import Image, ImageDraw

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ICONOS = os.path.join(RAIZ, 'public', 'icons')
SPLASH = os.path.join(RAIZ, 'public', 'splash')
os.makedirs(ICONOS, exist_ok=True)
os.makedirs(SPLASH, exist_ok=True)

COBALTO = '#1D3BC1'   # tailwind cobalt.DEFAULT
ACENTO = '#08786F'    # tailwind acento.DEFAULT
COBALTO_50 = '#EEF1FD'
BLANCO = '#FFFFFF'
# Barras en la cuadrícula de 28 del SVG original: (x, y, ancho, alto)
BARRAS = [(2, 17, 7, 9, COBALTO), (10.5, 10, 7, 16, COBALTO), (19, 2, 7, 24, ACENTO)]


def marca(img, lado, cx, cy, color=None):
    """Dibuja la marca ocupando `lado` px, centrada en (cx, cy). Supermuestreo x4 para bordes suaves."""
    k = 4
    capa = Image.new('RGBA', (lado * k, lado * k), (0, 0, 0, 0))
    d = ImageDraw.Draw(capa)
    e = lado * k / 24  # la marca va de 2 a 26: 24 unidades
    for x, y, w, h, c in BARRAS:
        x0, y0 = (x - 2) * e, (y - 2) * e
        d.rounded_rectangle([x0, y0, x0 + w * e, y0 + h * e], radius=1.5 * e, fill=color or c)
    capa = capa.resize((lado, lado), Image.LANCZOS)
    img.alpha_composite(capa, (round(cx - lado / 2), round(cy - lado / 2)))


def icono(tam, proporcion, fondo=BLANCO, color=None):
    img = Image.new('RGBA', (tam, tam), fondo if fondo else (0, 0, 0, 0))
    marca(img, round(tam * proporcion), tam / 2, tam / 2, color)
    return img


def guardar(img, *ruta):
    p = os.path.join(*ruta)
    img.save(p, optimize=True)
    print('  ', os.path.relpath(p, RAIZ), img.size)


# "any": la marca grande sobre blanco.
for t in (192, 512):
    guardar(icono(t, 0.70), ICONOS, f'icon-{t}.png')
# "maskable": la marca dentro del 50 % central (la zona segura es un círculo del 80 %).
for t in (192, 512):
    guardar(icono(t, 0.50), ICONOS, f'maskable-{t}.png')
# "monochrome": Android solo usa la transparencia; la marca en un solo color sobre fondo transparente.
guardar(icono(512, 0.50, fondo=None, color=BLANCO), ICONOS, 'monochrome-512.png')
# iPhone redondea las esquinas solo: fondo blanco lleno.
guardar(icono(180, 0.64).convert('RGB'), ICONOS, 'apple-touch-icon.png')
# Favicon de varios tamaños.
fav = icono(48, 0.86, fondo=None)
fav.save(os.path.join(RAIZ, 'app', 'favicon.ico'), sizes=[(16, 16), (32, 32), (48, 48)])
print('   app/favicon.ico')


# Accesos directos: glifo simple en azul sobre un círculo azul claro.
def atajo(nombre, dibujar):
    k, t = 4, 96
    img = Image.new('RGBA', (t * k, t * k), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.ellipse([0, 0, t * k - 1, t * k - 1], fill=COBALTO_50)
    dibujar(d, k)
    guardar(img.resize((t, t), Image.LANCZOS), ICONOS, f'atajo-{nombre}.png')


def lupa(d, k):
    d.ellipse([26 * k, 26 * k, 58 * k, 58 * k], outline=COBALTO, width=7 * k)
    d.line([54 * k, 54 * k, 70 * k, 70 * k], fill=COBALTO, width=8 * k)


def lista(d, k):
    for i, y in enumerate((32, 48, 64)):
        d.rounded_rectangle([28 * k, (y - 4) * k, 68 * k, (y + 4) * k], radius=4 * k, fill=ACENTO if i == 0 else COBALTO)


def demo(d, k):
    d.polygon([(38 * k, 28 * k), (38 * k, 68 * k), (70 * k, 48 * k)], fill=COBALTO)


atajo('buscar', lupa)
atajo('pedidos', lista)
atajo('demo', demo)

# Pantallas de inicio de iPhone (vertical, píxeles físicos), con la marca al centro sobre blanco.
SPLASHES = [
    (1320, 2868), (1206, 2622), (1290, 2796), (1179, 2556), (1284, 2778), (1170, 2532),
    (1080, 2340), (1242, 2688), (1125, 2436), (828, 1792), (750, 1334), (640, 1136),
]
for w, h in SPLASHES:
    img = Image.new('RGBA', (w, h), BLANCO)
    marca(img, round(w * 0.24), w / 2, h / 2)
    guardar(img.convert('RGB'), SPLASH, f'splash-{w}x{h}.png')
