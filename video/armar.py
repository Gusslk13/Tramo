"""
Arma el video de entrega de Tramo con ffmpeg a partir de video/guion.json.

    powershell -File video/armar.ps1            versión final   → video/tramo-final.mp4
    powershell -File video/armar.ps1 -Borrador  con huecos      → video/tramo-borrador.mp4

Qué usa:
  video/tomas/T1.mp4 … T7.mp4          tomas web (ver grabar-tomas.mjs)
  video/tomas-gustavo/G1*, G2*, G3*    tus tomas (mp4, mov, mkv, webm o m4v)
  video/voz/bloque-1 … bloque-5        narración por bloque (wav, mp3, m4a); sin ella queda en silencio
  video/musica.*                       música libre de derechos (opcional, muy baja)
  video/recortes.json                  opcional: desde qué segundo empezar una toma tuya, {"G2": {"inicio": 4.5}}
"""
import glob, json, os, shutil, subprocess, sys

AQUI = os.path.dirname(os.path.abspath(__file__))
TMP = os.path.join(AQUI, 'tmp', 'armado')
SALIDA = os.path.join(AQUI, 'salida')
FINAL = os.path.join(AQUI, 'tramo-borrador.mp4' if '--borrador' in sys.argv else 'tramo-final.mp4')
# Marco de celular: pantalla de 416x900 centrada.
PW, PH, PX, PY = 416, 900, 752, 30
W, H, FPS = 1920, 1080, 30
FUNDIDO = 0.3
FUENTE = 'C:/Windows/Fonts/arialbd.ttf' if os.name == 'nt' else '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
FUENTE_NORMAL = 'C:/Windows/Fonts/arial.ttf' if os.name == 'nt' else '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
LOGO = os.path.join(AQUI, '..', 'public', 'icons', 'icon-512.png')
EXT_VIDEO = ('.mp4', '.mov', '.mkv', '.webm', '.m4v')
EXT_AUDIO = ('.wav', '.mp3', '.m4a', '.aac', '.ogg')
COLORES = {'claro': ('white', '0x0B0E1A', '0x1D3BC1'), 'oscuro': ('0x0C1A5C', 'white', '0x4FD1C5')}


def ff(*args):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-y', *args], cwd=TMP)
    if r.returncode:
        sys.exit(f'ffmpeg falló con: {" ".join(args)[:300]}')


def duracion(ruta):
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', ruta],
                       capture_output=True, text=True)
    try:
        return float(r.stdout.strip())
    except ValueError:
        return 0.0


def buscar(base, extensiones):
    """base sin extensión (relativa a video/) → primer archivo que exista."""
    if os.path.splitext(base)[1] and os.path.exists(os.path.join(AQUI, base)):
        return os.path.join(AQUI, base)
    for ext in extensiones:
        p = os.path.join(AQUI, base + ext)
        if os.path.exists(p):
            return p
    return None


def ruta_ff(p):
    """Rutas para filtros de ffmpeg: barras normales y ':' escapado."""
    return p.replace('\\', '/').replace(':', '\\:')


def texto_a_archivo(nombre, texto):
    p = os.path.join(TMP, nombre)
    with open(p, 'w', encoding='utf-8') as f:
        f.write(texto)
    return ruta_ff(p)


def fundidos(dur):
    return f'fade=t=in:st=0:d={FUNDIDO},fade=t=out:st={dur - FUNDIDO:.3f}:d={FUNDIDO}'


def tarjeta(seg, salida):
    fondo, color, acento = COLORES[seg['estilo']]
    d = seg['dur']
    titulo = texto_a_archivo(f"{seg['id']}-t.txt", seg['titulo'])
    lineas = seg['texto'].split('\n')
    filtros = [f"drawtext=fontfile='{ruta_ff(FUENTE)}':textfile='{titulo}':fontsize=110:fontcolor={color}:x=(w-tw)/2:y=h/2-40-th"]
    for i, linea in enumerate(lineas):
        t = texto_a_archivo(f"{seg['id']}-{i}.txt", linea)
        filtros.append(f"drawtext=fontfile='{ruta_ff(FUENTE_NORMAL if i else FUENTE)}':textfile='{t}':fontsize={52 if i == 0 else 40}"
                       f":fontcolor={acento if i == 0 else color}:x=(w-tw)/2:y=h/2+40+{i * 70}")
    entradas = ['-f', 'lavfi', '-i', f'color=c={fondo}:s={W}x{H}:r={FPS}:d={d}']
    if seg['estilo'] == 'claro' and os.path.exists(LOGO):
        entradas += ['-i', LOGO]
        grafo = (f"[1:v]scale=220:220[logo];[0:v][logo]overlay=(W-w)/2:H/2-420:format=rgb[b];[b]{','.join(filtros)},"
                 f"{fundidos(d)},scale=out_range=tv,format=yuv420p[v]")
    else:
        grafo = f"[0:v]{','.join(filtros)},{fundidos(d)},scale=out_range=tv,format=yuv420p[v]"
    ff(*entradas, '-filter_complex', grafo, '-map', '[v]', '-t', str(d), *CODEC, salida)


def hueco(seg, salida):
    d = seg['dur']
    t1 = texto_a_archivo(f"{seg['id']}-h1.txt", f"AQUÍ VA LA TOMA {seg['id']} DE GUSTAVO")
    t2 = texto_a_archivo(f"{seg['id']}-h2.txt", seg.get('descripcion', ''))
    t3 = texto_a_archivo(f"{seg['id']}-h3.txt", f"Duración: {d:g} s  ·  video/tomas-gustavo/{seg['id']}.mp4")
    f = (f"drawtext=fontfile='{ruta_ff(FUENTE)}':textfile='{t1}':fontsize=72:fontcolor=white:x=(w-tw)/2:y=h/2-120,"
         f"drawtext=fontfile='{ruta_ff(FUENTE_NORMAL)}':textfile='{t2}':fontsize=40:fontcolor=0xCCCCCC:x=(w-tw)/2:y=h/2+10,"
         f"drawtext=fontfile='{ruta_ff(FUENTE_NORMAL)}':textfile='{t3}':fontsize=34:fontcolor=0x4FD1C5:x=(w-tw)/2:y=h/2+90")
    ff('-f', 'lavfi', '-i', f'color=c=black:s={W}x{H}:r={FPS}:d={d}', '-vf', f'{f},scale=out_range=tv,format=yuv420p',
       '-t', str(d), *CODEC, salida)


def medidas(ruta):
    r = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height',
                        '-of', 'csv=p=0', ruta], capture_output=True, text=True)
    try:
        return tuple(map(int, r.stdout.strip().split(',')[:2]))
    except ValueError:
        return (W, H)


def marco():
    """Fondo con los colores de la marca, cuerpo del celular y máscara de la pantalla."""
    from PIL import Image, ImageDraw
    fondo = Image.new('RGB', (W, H), (238, 241, 253))
    d = ImageDraw.Draw(fondo)
    d.ellipse((-260, 640, 460, 1360), fill=(220, 226, 251))
    d.ellipse((1520, -300, 2200, 380), fill=(220, 240, 236))
    d.rounded_rectangle((PX - 14, PY - 14, PX + PW + 14, PY + PH + 14), radius=62, fill=(11, 14, 26))
    fondo.save(os.path.join(TMP, 'fondo.png'))
    mascara = Image.new('L', (PW, PH), 0)
    ImageDraw.Draw(mascara).rounded_rectangle((0, 0, PW - 1, PH - 1), radius=48, fill=255)
    mascara.save(os.path.join(TMP, 'mascara.png'))


def toma(origen, seg, salida, recorte):
    """Ajusta un clip a exactamente seg['dur'] segundos sin acelerones: poco ajuste de velocidad y recorte."""
    d = seg['dur']
    largo = duracion(origen) or d
    tope = 1.15 if seg['tipo'] == 'gustavo' else 1.6
    velocidad = min(max(largo / d, 1.0), tope)  # si falta material, se congela el último cuadro
    usado = d * velocidad
    inicio = recorte.get('inicio', max(0.0, largo - usado) if seg.get('ancla') == 'fin' else 0.0)
    if largo > usado + 0.5:
        print(f"    {seg['id']}: uso del segundo {inicio:.1f} al {inicio + usado:.1f} de {largo:.1f}")
    tiempo = (f"setpts=(PTS-STARTPTS)/{velocidad:.4f},fps={FPS},tpad=stop_mode=clone:stop_duration={d},"
              f"trim=duration={d},setpts=PTS-STARTPTS")
    ancho, alto = medidas(origen)
    entrada = ['-ss', f'{inicio:.2f}', '-i', origen]
    if alto > ancho:  # celular: dentro del marco
        grafo = (f"[0:v]{tiempo},scale={PW}:{PH}:force_original_aspect_ratio=decrease,"
                 f"pad={PW}:{PH}:(ow-iw)/2:(oh-ih)/2:color=black,format=rgba[s];"
                 f"[s][2:v]alphamerge[p];[1:v][p]overlay={PX}:{PY}:shortest=1")
        if seg.get('rotulo'):
            t = texto_a_archivo(f"{seg['id']}-r.txt", seg['rotulo'])
            grafo += (f",drawtext=fontfile='{ruta_ff(FUENTE)}':textfile='{t}':fontsize=58:fontcolor=0x1D3BC1:"
                      f"x=({PX}-14-tw)/2:y=(h-th)/2-60")
        entrada += ['-loop', '1', '-framerate', str(FPS), '-i', 'fondo.png',
                    '-loop', '1', '-framerate', str(FPS), '-i', 'mascara.png']
    else:
        grafo = f"[0:v]{tiempo},scale={W}:{H}:force_original_aspect_ratio=decrease,pad={W}:{H}:(ow-iw)/2:(oh-ih)/2:color=white"
    grafo += f",setsar=1,{fundidos(d)},scale=out_range=tv,format=yuv420p[v]"
    ff(*entrada, '-filter_complex', grafo, '-map', '[v]', '-an', '-t', str(d), *CODEC, salida)


def partir(texto, maximo=60):
    """Corta una frase en trozos legibles (máximo ~2 líneas de subtítulo)."""
    if len(texto) <= maximo:
        return [texto]
    palabras, trozos, actual = texto.split(), [], ''
    # Trozos parejos, para que no quede una o dos palabras sueltas al final.
    maximo = min(maximo, len(texto) // -(-len(texto) // maximo) + 8)
    for p in palabras:
        if actual and len(actual) + 1 + len(p) > maximo:
            trozos.append(actual)
            actual = p
        else:
            actual = f'{actual} {p}'.strip()
    trozos.append(actual)
    return trozos


def srt(bloques, salida):
    t = lambda s: f'{int(s // 3600):02}:{int(s % 3600 // 60):02}:{int(s % 60):02},{int(round(s % 1 * 1000)) % 1000:03}'
    n, lineas = 0, []
    for b in bloques:
        trozos = [x for frase in b['texto'] for x in partir(frase)]
        total = sum(len(x) for x in trozos)
        inicio, disponible = b['inicio'] + 0.4, (b['fin'] - b['inicio']) - 0.8
        for x in trozos:
            d = disponible * len(x) / total
            n += 1
            lineas += [str(n), f'{t(inicio)} --> {t(inicio + d - 0.08)}', x, '']
            inicio += d
    with open(salida, 'w', encoding='utf-8') as f:
        f.write('\n'.join(lineas))


CODEC = ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-r', str(FPS), '-pix_fmt', 'yuv420p', '-color_range', 'tv']


def main():
    if not shutil.which('ffmpeg'):
        sys.exit('No encontré ffmpeg en el PATH.')
    guion = json.load(open(os.path.join(AQUI, 'guion.json'), encoding='utf-8'))
    shutil.rmtree(TMP, ignore_errors=True)
    os.makedirs(TMP)
    os.makedirs(SALIDA, exist_ok=True)

    marco()
    ruta_recortes = os.path.join(AQUI, 'recortes.json')
    recortes = json.load(open(ruta_recortes, encoding='utf-8-sig')) if os.path.exists(ruta_recortes) else {}
    partes, faltan = [], []
    for i, seg in enumerate(guion['segmentos']):
        destino = os.path.join(TMP, f'{i:02}-{seg["id"]}.mp4')
        if seg['tipo'] == 'tarjeta':
            tarjeta(seg, destino)
        elif seg['tipo'] == 'gustavo':
            hay = sorted(p for p in glob.glob(os.path.join(AQUI, 'tomas-gustavo', seg['id'] + '*'))
                         if p.lower().endswith(EXT_VIDEO))
            if hay:
                toma(hay[0], seg, destino, recortes.get(seg['id'], {}))
            else:
                faltan.append(f"{seg['id']} ({seg['dur']:g} s)")
                hueco(seg, destino)
        else:
            origen = os.path.join(AQUI, 'tomas', seg['id'] + '.mp4')
            if not os.path.exists(origen):
                sys.exit(f"Falta {origen}. Corre primero: node video/grabar-tomas.mjs")
            toma(origen, seg, destino, recortes.get(seg['id'], {}))
        partes.append(destino)
        print(f"  {seg['id']:<14} {seg['dur']:>5g} s")

    with open(os.path.join(TMP, 'lista.txt'), 'w', encoding='utf-8') as f:
        f.writelines(f"file '{os.path.basename(p)}'\n" for p in partes)
    ff('-f', 'concat', '-safe', '0', '-i', 'lista.txt', '-c', 'copy', 'imagen.mp4')
    total = sum(s['dur'] for s in guion['segmentos'])

    # Audio: cada bloque de voz empieza en su minuto; la música, si hay, va muy baja debajo.
    entradas, mezcla, etiquetas = ['-f', 'lavfi', '-t', f'{total}', '-i', 'anullsrc=r=48000:cl=stereo'], [], ['[0:a]']
    for b in guion['bloques']:
        voz = buscar(f"voz/bloque-{b['n']}", EXT_AUDIO)
        if voz:
            k = entradas.count('-i')
            entradas += ['-i', voz]
            ms = int(b['inicio'] * 1000)
            mezcla.append(f'[{k}:a]aresample=48000,aformat=channel_layouts=stereo,adelay={ms}|{ms}[v{k}]')
            etiquetas.append(f'[v{k}]')
    musica = buscar('musica', EXT_AUDIO)
    if musica:
        k = entradas.count('-i')
        entradas += ['-stream_loop', '-1', '-i', musica]
        mezcla.append(f'[{k}:a]aresample=48000,aformat=channel_layouts=stereo,volume=0.08,'
                      f'afade=t=out:st={total - 3}:d=3,atrim=duration={total}[m]')
        etiquetas.append('[m]')
    mezcla.append(f"{''.join(etiquetas)}amix=inputs={len(etiquetas)}:normalize=0:duration=first[a]")
    ff(*entradas, '-filter_complex', ';'.join(mezcla), '-map', '[a]', '-t', f'{total}', '-c:a', 'aac', '-b:a', '192k', 'audio.m4a')

    # Subtítulos quemados: letra grande y fondo semitransparente.
    # Los subtítulos duran lo que dura la voz del bloque (si ya existe); si no, todo el bloque.
    bloques_srt = []
    for b in guion['bloques']:
        voz = buscar(f"voz/bloque-{b['n']}", EXT_AUDIO)
        fin = min(b['fin'], b['inicio'] + duracion(voz) + 0.3) if voz else b['fin']
        bloques_srt.append({**b, 'fin': fin})
    srt(bloques_srt, os.path.join(TMP, 'subtitulos.srt'))
    shutil.copy(os.path.join(TMP, 'subtitulos.srt'), os.path.join(SALIDA, 'subtitulos.srt'))
    estilo = ('FontName=Arial,FontSize=15,Bold=1,PrimaryColour=&H00FFFFFF,OutlineColour=&H50000000,BackColour=&H50000000,'
              'BorderStyle=3,Outline=6,Shadow=0,MarginV=7,Alignment=2')
    ff('-i', 'imagen.mp4', '-i', 'audio.m4a', '-vf', f"subtitles=subtitulos.srt:force_style='{estilo}'",
       '-map', '0:v', '-map', '1:a', *CODEC, '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart',
       '-t', f'{total}', FINAL)

    largo = duracion(FINAL)
    if largo >= 180:
        sys.exit(f'El video dura {largo:.1f} s y el máximo son 180. Acorta algo en guion.json.')
    for b in guion['bloques']:
        voz = buscar(f"voz/bloque-{b['n']}", EXT_AUDIO)
        if voz and duracion(voz) > b['fin'] - b['inicio']:
            print(f"AVISO: tu bloque {b['n']} dura {duracion(voz):.1f} s y caben {b['fin'] - b['inicio']} s; se encima con el siguiente.")
    print(f'\nListo: {FINAL}  ({largo:.1f} s)')
    if faltan:
        print('Huecos con tarjeta negra (faltan tus tomas):\n  - ' + '\n  - '.join(faltan))
    if not any(buscar(f"voz/bloque-{b['n']}", EXT_AUDIO) for b in guion['bloques']):
        print('Sin narración todavía: graba video/voz/bloque-1 … bloque-5 (ver video/GUION.md).')


if __name__ == '__main__':
    main()
