# Video de entrega — Tramo (Hackatón México 2026)

Duración: **2:50** (máximo 3:00). El orden, los tiempos y los textos salen de `video/guion.json`.

## Comandos

| Para | Comando |
|---|---|
| Borrador con huecos → `video/tramo-borrador.mp4` | `powershell -File video/armar.ps1 -Borrador` |
| Versión final → `video/tramo-final.mp4` | `powershell -File video/armar.ps1` |
| Regrabar las tomas web | `node video/grabar-tomas.mjs` |
| Voz con ElevenLabs (si pones la clave) | `python video/voz.py` |

## Tus tomas (en `video/tomas-gustavo/`)

El nombre solo debe **empezar** con G1, G2 o G3 (sirven .mp4, .mov, .mkv, .webm o .m4v).

| Archivo | Dura en el video | Qué se debe ver | Si te sale más larga |
|---|---|---|---|
| `G1.mp4` | 15 s | En la app: la oferta, "Aceptar y pagar anticipo", "Código QR", "Generar código QR" y el **QR de $1.00** quieto al menos 5 s. | Se usa el final |
| `G2.mp4` | 22 s | Tu celular: abres la app del banco, escaneas el QR, se ve $1.00, autorizas y llega la notificación de CoDi. **Tapa saldo, cuentas y tu nombre.** | Se usa el final |
| `G3.mp4` | 15 s | La app cambia sola a **"Pago confirmado"**, tocas "Ver recibo" y se ve "Cobro real de prueba confirmado por Pey". | Se usa el principio |

Graba cada toma un poco más larga (20 a 30 s). El video solo la acelera hasta 15% y recorta lo que sobre; si falta, congela el último cuadro.
Si el recorte no te gusta, crea `video/recortes.json` con el segundo donde debe empezar, por ejemplo `{"G2": {"inicio": 6}}`.

### Preparar G1 (antes de grabar)

1. En la compu, abre `https://tramo-ten.vercel.app/app?source=pwa` y elige "Busco un especialista". Achica la ventana para que se vea como celular, o presiona F12 y activa la vista de dispositivo.
2. Ve a **Perfil → Ajustes**, enciende **Cobro real con Pey** y escribe el PIN. Todavía no grabes.
3. Sin recargar ni escribir otra dirección (el PIN se borraría), toca **Mensajes → Herrería Quiroz**.
4. Empieza a grabar y toca "Aceptar y pagar anticipo" → "Código QR" → "Generar código QR".

El QR vence en 10 minutos. Escanéalo con **otro** aparato: tu celular, con la compu mostrando el código.

### Cómo grabar pantalla

- **Windows (Xbox Game Bar):** con el navegador al frente, `Win + Alt + R` inicia y detiene. El video queda en `Videos\Capturas`.
- **iPhone:** Configuración → Centro de control → agrega "Grabación de pantalla". Abre el Centro de control y toca el botón redondo; empieza en 3 s.
- **Android:** baja los ajustes rápidos → "Grabar pantalla".
- Activa "No molestar", pero permite las notificaciones de tu banco. Algunas apps de banco **bloquean la grabación** (se ve negro): en ese caso graba el celular con otra cámara, en vertical.

### Compu y celular al mismo tiempo

1. Prepara G1 hasta el paso 3.
2. Inicia la grabación del celular y luego la de la compu.
3. Aplaude o muestra `time.is` en las dos pantallas, como marca.
4. Genera el QR, escanéalo y autoriza, sin tocar la compu: cambia sola.
5. Detén las dos. G1 y G3 salen de la misma grabación de la compu: córtala en dos con la app Fotos, o guarda dos copias y ajusta `recortes.json`.

## Tu voz (si no usas ElevenLabs)

Graba un archivo por bloque en `video/voz/`: `bloque-1.m4a` … `bloque-5.m4a`. El armado avisa si alguno se pasa de tiempo.

| Bloque | Tiempo en el video | Dura |
|---|---|---|
| 1 | 0:00–0:20 | 20 s |
| 2 | 0:20–1:05 | 45 s |
| 3 | 1:05–2:00 | 55 s |
| 4 | 2:00–2:34 | 34 s |
| 5 | 2:34–2:50 | 16 s |

**1. El problema** · `video/voz/bloque-1.m4a` · máx. 20 s
> En pantalla: La portada: el título, el dato del 73.5% y la calculadora con los $487.

En México, a un herrero o a un plomero se le contrata por WhatsApp, y se le paga en efectivo. (pausa) Dar un anticipo da desconfianza. El 73.5% todavía paga así. Y con terminal, en un trabajo de doce mil pesos, el especialista pierde unos 487. (pausa)

**2. La app del cliente** · `video/voz/bloque-2.m4a` · máx. 45 s
> En pantalla: La app en un celular: bienvenida, búsqueda de «herrero», perfil de Herrería Quiroz, servicios y paquetes, el chat con la oferta de $12,000.

Por eso hicimos Tramo: contratas por etapas, y pagas conforme avanza el trabajo. (pausa) Se instala como app. Entras, y eliges «busco un especialista». Escribes «herrero», abres Herrería Quiroz, y ves sus trabajos, sus servicios y sus paquetes. (pausa) Le pides cotización por el chat, y te llega su oferta: doce mil pesos, en tres etapas. Anticipo y material, fabricación e instalación. Cada etapa se paga hasta que la revisas. (pausa) Para empezar, pagamos el anticipo.

**3. El cobro real** · `video/voz/bloque-3.m4a` · máx. 55 s
> En pantalla: Tarjeta «Cobro REAL con CoDi vía Pey · $1.00», y luego tus tomas: el QR en la compu, tu celular pagando, y la app que cambia sola a «Pago confirmado».

Y ahora, un cobro de verdad. (pausa) Enciendo el cobro real, y Tramo le pide a Pey [pei] un cobro CoDi [codi] de un peso. Aparece el código QR. (pausa) En mi celular abro la app de mi banco, escaneo el código, y autorizo el pago. (pausa) El dinero va directo de mi cuenta a la cuenta que cobra. Tramo nunca lo toca. (pausa) Cuando el banco lo confirma, Pey le avisa a Tramo. (pausa) Y la app cambia sola: pago confirmado, con su recibo.

**4. El especialista y la integración** · `video/voz/bloque-4.m4a` · máx. 34 s
> En pantalla: La app del especialista: Inicio con «Cayó tu pago», Pedidos con sus etapas, Cobros y su QR. Luego la sección «El dinero viaja con CoDi y Pey».

Del otro lado, el especialista ve que le cayó su pago, cuánto lleva cobrado, y cuánto le falta. (pausa) Ve las etapas de cada pedido con su estado, sus cobros y su código QR. (pausa) Por dentro, Tramo crea el cobro con POST /codi/qr [post, diagonal codi, diagonal cu-erre]. Pey avisa con un webhook firmado, y lo verificamos antes de creerle. Si tarda, consultamos GET /transaction [get, diagonal transaction]. Cada pago se registra una sola vez. Y Tramo nunca toca el dinero.

**5. Cierre** · `video/voz/bloque-5.m4a` · máx. 16 s
> En pantalla: Tarjeta final: el logo, tramo-ten.vercel.app/demo y «Hackatón México 2026».

Funciona en web, como app y en Google Play, en prueba interna. (pausa) Cobrar es gratis, sin comisión. Hipótesis por validar con especialistas: plan Pro con perfil destacado, varios trabajadores y reportes. Tramo: paga conforme avanza el trabajo.

> El plan Pro es una hipótesis por validar; no menciones precios. Si cambias texto, edita `guion.json`: de ahí salen los subtítulos.

## Música (opcional)

El borrador no lleva música. Para agregarla, guarda `video/musica.mp3` con una pista libre de derechos (por ejemplo de la Biblioteca de audio de YouTube) y anota aquí la fuente: ______.

## Subirlo a YouTube como "No listado"

1. En youtube.com, botón **Crear** → **Subir video** y elige `video/tramo-final.mp4`.
2. Título: "Tramo — Hackatón México 2026".
3. En "Audiencia", marca que **no** es contenido para niños.
4. En "Visibilidad", elige **No listado** y publica.
5. Copia el enlace, ábrelo en una ventana de incógnito para comprobar que se ve, y pégalo en el portal.

Antes de subirlo, mira el video completo y confirma que no se vean el PIN, saldos, cuentas, tu nombre ni tu teléfono.
