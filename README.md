# Tramo 🇲🇽 — Cotizaciones por etapas y cobros CoDi

Herramienta creada para el **Hackatón México 2026 de Pey (pey.build)** con el tema *"Construye nuevas formas de pagar en México"*.

**Tramo** permite a especialistas de oficios y servicios (herreros, carpinteros, albañiles, electricistas, técnicos) cotizar en etapas, documentar el avance con fotos y recibir pagos inmediatos vía **CoDi (Pey API)** directo a su cuenta bancaria, sin intermediarios ni retenciones.

---

## 🎨 Diseño y Arquitectura

- **Stack**: Next.js 14 (App Router), TypeScript, Tailwind CSS y Supabase (Postgres).
- **Estética**: Paleta **Talavera / Barragán** basada en la exportación de Stitch (`#1F4FA3`, `#14213D`, `#FBFAF7`, `#2E7D5B`, `#D9A21B`), tipografía **Besley** y **Recursive**.
- **Componentes reutilizables**: [`HeaderBarragan.tsx`](components/HeaderBarragan.tsx), [`BottomNav.tsx`](components/BottomNav.tsx), [`StatusBadge.tsx`](components/StatusBadge.tsx), [`StageProgressBar.tsx`](components/StageProgressBar.tsx).

---

## 🔄 Flujo End-to-End Implementado (Landing + 8 Pantallas)

0. **Landing Page ([`/`](app/page.tsx)):** Presentación para el jurado del Hackatón México 2026 con el problema, comparativa, 4 pasos, ventajas, diagrama técnico animado de CoDi + Pey, preguntas frecuentes y acceso directo al demo.
1. **Inicio del especialista ([`/app`](app/app/page.tsx)):** Resumen de montos por cobrar / cobrados, chambas activas con barra de progreso por etapas y acceso rápido a nueva cotización.
2. **Crear cotización por etapas ([`/cotizaciones/nueva`](app/cotizaciones/nueva/page.tsx)):** División del trabajo en etapas (ej. Anticipo, Fabricación, Instalación), generación de enlace público único y envío directo por WhatsApp.
3. **Cotización del cliente ([`/c/[token]`](app/c/[token]/page.tsx)):** El cliente abre el enlace sin instalar nada ni crear cuenta, revisa el desglose por etapas y procede a pagar el anticipo.
4. **Pagar con CoDi ([`/c/[token]/pagar`](app/c/[token]/pagar/page.tsx)):** Soporta **Notificación Push al celular** (`POST /codi/pn`) y **Código QR** (`POST /codi/qr`) de la API oficial de Pey, con contador regresivo de expiración, regeneración de cobro y polling de estado (`GET /transaction/{id}`).
5. **Pago confirmado ([`/c/[token]/pagar/confirmado`](app/c/[token]/pagar/confirmado/page.tsx)):** Comprobante inmediato con acreditación $0 comisión.
6. **Página del pedido y línea de tiempo ([`/c/[token]/pedido`](app/c/[token]/pedido/page.tsx) y [`/especialista/pedido/[id]`](app/especialista/pedido/[id]/page.tsx)):** Registro cronológico oficial de cotización, pagos CoDi, avances entregados y aprobaciones.
7. **Subir avance ([`/especialista/pedido/[id]/subir-avance`](app/especialista/pedido/[id]/subir-avance/page.tsx)):** El especialista adjunta fotos de evidencia y explicación del avance realizado.
8. **Revisar avance ([`/c/[token]/revisar`](app/c/[token]/revisar/page.tsx)):**
   - Casilla *"Confirmo que se entregó lo acordado"* desmarcada por defecto.
   - Botón *"Aprobar y pagar con CoDi"* deshabilitado hasta marcar la casilla, registrando fecha y hora exacta en la línea de tiempo.
   - Leyenda *"Directo a la cuenta de [negocio] · Sin comisión"*.
   - Opción *"Pedir cambios"* con panel para registrar ajustes solicitados.

---

## ⚡ Integración con Pey (CoDi) y Modo Demo

Revisada la especificación oficial en `https://docs.pey.mx/openapi.json` e implementada en [`lib/pey.ts`](lib/pey.ts):
- `POST /codi/pn`: Envío de cobro por notificación push con `amount`, `phoneNumber`, `concept` (máx. 40 chars), `expiration` (mín. 360s), `numRef` (1-7 dígitos) y `metadata` (`projectId`, `stageId`).
- `POST /codi/qr`: Generación de cadena CoDi QR (`qrString`) renderizada localmente a alta velocidad con `qrcode`.
- `POST /api/pagos/webhook`: Verifica obligatoriamente la firma criptográfica con `standardwebhooks` (`webhook-signature`) antes de marcar la etapa como `pagada` y evita cobros duplicados.
- `GET /transaction/{id}`: Consulta de respaldo implementada en [`/api/pagos/consultar`](app/api/pagos/consultar/route.ts).
- **Modo Demo (`PAGOS_MODO`)**: Si `PAGOS_MODO=simulado`, el botón *"Simular pago recibido (Webhook Pey)"* dispara [`/api/pagos/simular-webhook`](app/api/pagos/simular-webhook/route.ts) emitiendo un payload oficial idéntico al de Pey hacia el receptor de webhooks.

---

## ⚙️ Variables de Entorno

Copia `.env.example` a `.env.local` y configura tus credenciales en Vercel para producción:

```env
PAGOS_MODO=pey # o 'simulado' para pruebas sin llaves
PEY_API_KEY=...
PEY_WEBHOOK_SECRET=...
PEY_API_BASE_URL=https://api.pey.mx
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```
