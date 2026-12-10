"""
Narración con ElevenLabs a partir de video/guion.json → video/voz/bloque-N.mp3

    python video/voz.py

La clave se lee de la variable de entorno ELEVENLABS_API_KEY (nunca se imprime ni se guarda).
Opcional: ELEVENLABS_VOICE_ID para escoger la voz; si no, usa la primera voz masculina
en español de tu cuenta (o la primera masculina).
"""
import json, os, sys, urllib.request

AQUI = os.path.dirname(os.path.abspath(__file__))
API = 'https://api.elevenlabs.io/v1'
CLAVE = os.environ.get('ELEVENLABS_API_KEY') or sys.exit('Falta ELEVENLABS_API_KEY en tu entorno.')


def pedir(ruta, cuerpo=None):
    r = urllib.request.Request(API + ruta, data=cuerpo and json.dumps(cuerpo).encode(),
                               headers={'xi-api-key': CLAVE, 'Content-Type': 'application/json'})
    with urllib.request.urlopen(r, timeout=120) as resp:
        return resp.read()


def elegir_voz():
    if os.environ.get('ELEVENLABS_VOICE_ID'):
        return os.environ['ELEVENLABS_VOICE_ID']
    voces = json.loads(pedir('/voices'))['voices']
    hombres = [v for v in voces if (v.get('labels') or {}).get('gender') == 'male']
    latinos = [v for v in hombres if any(x in json.dumps(v).lower() for x in ('latin', 'mexic', 'spanish', 'español'))]
    voz = (latinos or hombres or voces)[0]
    print('Voz:', voz['name'])
    return voz['voice_id']


# Cómo se escribe → cómo debe sonar (solo para la voz; los subtítulos no cambian).
PRONUNCIA = [('POST /codi/qr', 'post, codi, cu erre'), ('GET /transaction', 'get transaction'),
             ('CoDi', 'Codi'), ('Pey', 'Pei'), ('73.5%', '73 punto 5 por ciento'), ('12,000', 'doce mil')]


voz = elegir_voz()
os.makedirs(os.path.join(AQUI, 'voz'), exist_ok=True)
for b in json.load(open(os.path.join(AQUI, 'guion.json'), encoding='utf-8'))['bloques']:
    texto = ' '.join(b['texto'])
    for escrito, dicho in PRONUNCIA:
        texto = texto.replace(escrito, dicho)
    audio = pedir(f'/text-to-speech/{voz}', {'text': texto, 'model_id': 'eleven_multilingual_v2'})
    with open(os.path.join(AQUI, 'voz', f"bloque-{b['n']}.mp3"), 'wb') as f:
        f.write(audio)
    print(f"bloque-{b['n']}.mp3  (caben {b['fin'] - b['inicio']} s)")
