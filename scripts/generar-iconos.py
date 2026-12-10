"""
Genera los íconos y pantallas de inicio de la PWA a partir de la marca de Tramo
(components/ui/Brand.tsx: la greca, dos escaleras que encajan).
  python -I scripts/generar-iconos.py
Escribe en public/icons, public/splash y app/favicon.ico.
"""
import math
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
AZUL_SUAVE = '#A9B6F2'
# La greca en su cuadrícula de 24 a 232: escalera de arriba y escalera de abajo.
R = 20


def esquina(cx, cy, desde):
    """Puntos de un cuarto de círculo de radio R, desde el ángulo dado (grados)."""
    return [(cx + R * math.cos(math.radians(desde + a)), cy + R * math.sin(math.radians(desde + a))) for a in range(0, 91, 5)]


ARRIBA = [(156, 24), (156, 86), (86, 86), (86, 156), (24, 156), *esquina(44, 44, 180)]
ABAJO = [(170, 24), *esquina(212, 44, 270), *esquina(212, 212, 0), *esquina(44, 212, 90), (24, 170), (100, 170), (100, 100), (170, 100)]


def marca(img, lado, cx, cy, arriba=ACENTO, abajo=COBALTO):
    """Dibuja la marca ocupando `lado` px, centrada en (cx, cy). Supermuestreo x4 para bordes suaves."""
    k = 4
    capa = Image.new('RGBA', (lado * k, lado * k), (0, 0, 0, 0))
    d = ImageDraw.Draw(capa)
    e = lado * k / 208
    for puntos, c in ((ARRIBA, arriba), (ABAJO, abajo)):
        d.polygon([((x - 24) * e, (y - 24) * e) for x, y in puntos], fill=c)
    capa = capa.resize((lado, lado), Image.LANCZOS)
    img.alpha_composite(capa, (round(cx - lado / 2), round(cy - lado / 2)))


def icono(tam, proporcion, fondo=COBALTO, arriba=AZUL_SUAVE, abajo=BLANCO):
    img = Image.new('RGBA', (tam, tam), fondo if fondo else (0, 0, 0, 0))
    marca(img, round(tam * proporcion), tam / 2, tam / 2, arriba, abajo)
    return img


def favicon(tam):
    """Favicon ajustado a la cuadrícula de 16 px, con 1 px de separación."""
    k = 48
    img = Image.new('RGBA', (16 * k, 16 * k), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    for puntos, c in (([(1, 1), (10, 1), (10, 5), (5, 5), (5, 10), (1, 10)], ACENTO),
                      ([(11, 1), (15, 1), (15, 15), (1, 15), (1, 11), (6, 11), (6, 6), (11, 6)], COBALTO)):
        capa = Image.new('L', img.size, 0)
        ImageDraw.Draw(capa).polygon([(x * k, y * k) for x, y in puntos], fill=255)
        # se descarta el sangrado de 1 px que deja PIL en bordes derecho e inferior
        capa = capa.resize((tam, tam), Image.BOX).point(lambda v: 0 if v < 32 else v)
        if c == ACENTO:
            salida = Image.new('RGBA', (tam, tam), (0, 0, 0, 0))
        salida.paste(Image.new('RGBA', (tam, tam), c), (0, 0), capa)
    return salida


def guardar(img, *ruta):
    p = os.path.join(*ruta)
    img.save(p, optimize=True)
    print('  ', os.path.relpath(p, RAIZ), img.size)


# "any": cuadro azul con esquinas redondeadas.
for t in (192, 512):
    img = Image.new('RGBA', (t * 4, t * 4), (0, 0, 0, 0))
    ImageDraw.Draw(img).rounded_rectangle([0, 0, t * 4 - 1, t * 4 - 1], radius=t * 4 * 112 // 512, fill=COBALTO)
    marca(img, t * 4 * 634 // 1000, t * 2, t * 2, AZUL_SUAVE, BLANCO)
    guardar(img.resize((t, t), Image.LANCZOS), ICONOS, f'icon-{t}.png')
# "maskable": fondo lleno y la marca dentro de la zona segura (círculo del 80 %).
for t in (192, 512):
    guardar(icono(t, 0.54), ICONOS, f'maskable-{t}.png')
# "monochrome": Android solo usa la transparencia; la marca en un solo color sobre fondo transparente.
guardar(icono(512, 0.50, fondo=None, arriba=BLANCO), ICONOS, 'monochrome-512.png')
# iPhone redondea las esquinas solo: fondo azul lleno.
guardar(icono(180, 0.62).convert('RGB'), ICONOS, 'apple-touch-icon.png')
# Favicon de varios tamaños.
favicon(48).save(os.path.join(RAIZ, 'app', 'favicon.ico'), sizes=[(16, 16), (32, 32), (48, 48)],
                 append_images=[favicon(16), favicon(32)])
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
