# Moventa 🇲🇽 — Hackatón México 2026

Plataforma inteligente de gestión comercial y cobros inmediatos con **CoDi (Banxico)** para pequeños negocios y comercios en México.

---

## 🎨 Inspiración Visual y Diseño
El diseño de **Moventa** está inspirado en la referencia visual moderna y minimalista de la carpeta `desing`:
- **Estilo**: Minimalista, limpio y moderno con contrastes elegantes en blanco, gris neutro y negro carbón (`#121316`).
- **Contenedores**: Esquinas redondeadas (`rounded-3xl`), sombras suaves difusas (`shadow-soft`) y paneles flotantes tipo cápsula (*pill navigation*).
- **Tipografía**: Plus Jakarta Sans, optimizada para legibilidad y profesionalismo.
- **Experiencia**: Lenguaje 100% amigable y libre de tecnicismos para que dueños de tienditas, cafeterías, talleres y pequeños negocios entiendan sus finanzas de un vistazo.

---

## 🚀 Funcionalidades Principales Implementadas

### 1. Panel de Inicio (Dashboard Principal)
- **Tarjetas de métricas clave**:
  - *Ventas del día* con comparativa porcentual frente al día anterior.
  - *Pagos recibidos* (cobros confirmados por CoDi y transferencias).
  - *Pagos pendientes* (cuentas por cobrar con alerta visual).
  - *Pedidos activos* por entregar o preparar hoy.
- **Gráfica de ritmo de ventas**:
  - Selector interactivo de periodos: **Día**, **Semana**, **Mes**, **Año**.
  - Curva suave con gradiente y desglose en tiempo real de métodos de pago (CoDi sin comisión, Efectivo, Tarjeta).
- **Tarjeta destacada Terminal CoDi Digital**:
  - Vista de cobro en mostrador inspirada en el bloque oscuro de alto contraste de la referencia.
  - Generador dinámico de código QR para Banxico y botón de copia de CLABE interbancaria.
- **Actividad reciente**:
  - Flujo de transacciones con insignias de estado (*Confirmado*, *Pendiente*) e identificación del método de pago.
- **Acciones rápidas integradas**:
  - Modales funcionales para: **Registrar venta**, **Crear cobro CoDi**, y **Agregar cliente**.

### 2. Secciones de la Barra Lateral
- **Inicio**: Centro de operaciones y métricas generales.
- **Ventas y pedidos**: Listado completo de transacciones con buscador por cliente/concepto y filtros (*Todos*, *Cobrados*, *Por cobrar*).
- **Clientes**: Directorio de clientes con contacto telefónico directo, compras acumuladas, estatus de saldo pendiente y botón de cobro CoDi individual.
- **Cobros con CoDi**: Explicación interactiva de beneficios (0% de comisiones vs 3.5%+ de terminales físicas, acreditación inmediata SPEI) e historial de códigos generados.
- **Reportes**: Cifras en lenguaje sencillo: *Ahorro en comisiones bancarias acumuladas*, *Ticket promedio*, *Horas pico*, y *Top 5 productos más vendidos*.
- **Configuración**: Edición de datos del comercio, responsable y cuenta CLABE de 18 dígitos para recepción de transferencias CoDi.

### 3. Barra de Acción Flotante (*Lancez votre projet style*)
- Botón flotante inferior siempre disponible para disparar cobros rápidos desde cualquier pantalla o dispositivo móvil.

---

## 💻 Tecnologías Utilizadas
- **React 18** + **TypeScript**
- **Vite 6** (Carga ultrarrápida y compilación optimizada)
- **Tailwind CSS** (Diseño responsivo, sombras y bordes redondeados a medida)
- **Lucide Icons** (Iconografía limpia y consistente)

---

## 🛠️ Cómo Ejecutar el Proyecto

```bash
# Instalar dependencias (ya instaladas)
npm install

# Iniciar servidor de desarrollo
npm run dev

# Compilar para producción
npm run build
```
