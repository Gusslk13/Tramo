# Video de entrega — Tramo (Hackatón México 2026)

Duración total: **2:48** (máximo permitido: 3:00). Todo se arma con `video/armar.ps1`, que lee `video/guion.json`.

## Cómo reconstruir el video

1. Pon tus tomas en `video/tomas-gustavo/` con los nombres de la tabla de abajo (sirven .mp4, .mov, .mkv o .webm).
2. Graba tu voz por bloques en `video/voz/` con los nombres `bloque-1.m4a` … `bloque-5.m4a` (sirven wav, mp3 o m4a).
3. Opcional: pon música libre de derechos en `video/musica.mp3`. Por ejemplo, de la YouTube Audio Library con licencia "sin atribución". Anota de dónde la sacaste.
4. Corre `powershell -File video/armar.ps1`. El resultado queda en `video/salida/tramo-hackaton-2026.mp4`.

Lo que falte se cubre solo: si falta una toma, aparece una tarjeta negra con el texto "AQUÍ VA LA TOMA…", y si falta la voz queda en silencio. Los subtítulos salen del texto del guion. Si cambias lo que dices, edita `guion.json`.

## Guion para tu voz

Cada bloque empieza en su segundo exacto. Si un bloque te queda más corto, no pasa nada. Si te queda más largo, se encima con el siguiente bloque, así que respeta la duración.

| Bloque | Tiempo | Qué se ve |
|---|---|---|
| 1 | 0:00–0:20 (20 s) | Portada, dato del 73.5% y calculadora |
| 2 | 0:20–1:10 (50 s) | Escenas 1 a 4 del demo |
| 3 | 1:10–2:05 (55 s) | Tarjeta "Cobro REAL" y tus tomas G1, G2 y G3 |
| 4 | 2:05–2:32 (27 s) | Escena 5 y la sección "El dinero viaja con CoDi y Pey" |
| 5 | 2:32–2:48 (16 s) | La app instalada y la tarjeta final |

**Bloque 1 — El problema.** "En México, contratar a un herrero o a un plomero se arregla por WhatsApp y en efectivo. El 73.5% de la gente todavía paga así las compras grandes. Y si el especialista cobra con terminal, en un trabajo de doce mil pesos pierde cerca de 487 en comisiones."

**Bloque 2 — El recorrido.** "Tramo cambia eso: contratas por etapas y pagas conforme avanza el trabajo. Laura necesita un portón. Busca «herrero» y encuentra a Herrería Quiroz, con fotos de sus trabajos y pagos confirmados por CoDi. Le escribe por el chat y pide una cotización. El taller va a medir y arma la oferta: doce mil pesos en tres etapas. Anticipo y material, fabricación e instalación. Cada etapa se paga solo cuando Laura la aprueba. Laura revisa la oferta y toca «Aceptar y pagar anticipo»."

**Bloque 3 — El cobro real.** "Y ahora, un cobro real. Encendemos el cobro real con Pey y Tramo genera un código QR de CoDi por un peso. En el celular abro la app de mi banco, escaneo el código y autorizo el pago. El dinero va directo de mi cuenta a la cuenta ligada a Pey. Tramo nunca lo toca. Cuando el banco lo confirma, Pey le avisa a Tramo con un webhook firmado. Y la pantalla cambia sola: pago confirmado. La línea de tiempo se actualiza y al taller le llega el aviso."

**Bloque 4 — La integración.** "El taller ve el pago, la línea de tiempo y lo que falta por cobrar. ¿Cómo funciona? Tramo crea el cobro con POST /codi/qr en la API de Pey. Pey nos avisa con un webhook firmado que verificamos antes de creerle. Si el aviso tarda, consultamos el estado con GET /transaction. Cada pago se registra una sola vez: sin duplicados."

**Bloque 5 — Cierre.** "El especialista cobra sin comisión; Tramo gana con una suscripción mensual para talleres. Ya se instala como app y está en prueba interna en Google Play. Tramo: paga conforme avanza el trabajo."

> ⚠️ **Confirma el modelo de negocio.** No lo encontré en el código ni en el README, así que "suscripción mensual para talleres" es una propuesta. Cámbialo en este archivo y en `guion.json` si no es así. Confirma también que la app ya está en prueba interna de Google Play antes de decirlo.

## Tus tomas (van en `video/tomas-gustavo/`)

| Archivo | Duración | Dispositivo | Qué se debe ver |
|---|---|---|---|
| `G1-compu-genera-qr.mp4` | 15 s | Compu | La escena 4 del demo con "Cobro real con Pey" encendido. Escribe el PIN **antes** de empezar a grabar. Tocas "Aceptar y pagar anticipo" y aparece el QR de **$1.00**. |
| `G2-celular-paga.mp4` | 22 s | Celular | Abres la app del banco, escaneas el QR, se ve el monto de $1.00, autorizas y llega la notificación de CoDi. **Tapa o difumina el saldo, los números de cuenta y tu nombre completo.** |
| `G3-compu-pago-verificado.mp4` | 15 s | Compu | Sin tocar nada, la pantalla cambia sola a pago confirmado. Después pasas a la escena 5 con "Cayó tu pago". |
| `G4-celular-app-instalada.mp4` (opcional) | 8 s | Celular | Abres Tramo desde el ícono de la pantalla de inicio, ya instalada y sin barra del navegador. Si existe, reemplaza la toma emulada T8. |

Si una toma te sale más larga, el script la acelera hasta 1.6 veces. Si sale más corta, congela el último cuadro. Aun así, trata de acercarte a la duración indicada.

### Cómo grabar

- **Pantalla en Windows:** con **Xbox Game Bar**, presiona `Win + Alt + R` para empezar y para detener. Se guarda en `Videos\Capturas`. Graba la ventana del navegador en pantalla completa con `F11` y el zoom al 100%. **OBS Studio** da más control: usa una fuente "Captura de pantalla" a 1920×1080 y 30 fps, y graba en MP4.
- **iPhone:** en Configuración → Centro de control, agrega "Grabación de pantalla". Abre el Centro de control y toca el botón redondo; empieza en 3 segundos. Activa "No molestar" para que no aparezcan otras notificaciones, pero deja pasar las del banco.
- **Android:** en los ajustes rápidos usa "Grabar pantalla".
- **Sincronizar compu y celular:** graba los dos al mismo tiempo. Al inicio, aplaude o pon un reloj con segundos frente a los dos, por ejemplo time.is. Así puedes recortar G2 y G3 para que el cambio a "pagado" quede justo después de que autorizas en el celular.
- **Privacidad:** no subas estos videos al repositorio. Las carpetas `video/tomas-gustavo/`, `video/voz/` y `video/salida/` están en `.gitignore`.
