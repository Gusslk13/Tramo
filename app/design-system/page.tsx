import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Inbox, Search } from 'lucide-react';
import { profesionistas, servicios } from '@/mocks/profesionistas';
import { chatEjemplo, hitosEjemplo } from '@/mocks/pedido';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { CodiBadge, DemoTag, DisponibleAhora, StatusBadge } from '@/components/ui/Badges';
import { ArcoMark, Avatar, Logo, PiezaTrabajo } from '@/components/ui/Brand';
import { ProfessionalCard, ServiceCard } from '@/components/ui/Cards';
import { ChatBubble, OfferCard } from '@/components/ui/Chat';
import { EmptyState, ProfessionalCardSkeleton, Skeleton } from '@/components/ui/Feedback';
import { Timeline } from '@/components/ui/Timeline';
import { FieldsDemo, PackageDemo, PayDemo } from './demos';

export const metadata: Metadata = {
  title: 'Sistema de diseño · Tramo',
  robots: { index: false },
};

function Seccion({ id, titulo, nota, children }: { id: string; titulo: string; nota?: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-t`} className="scroll-mt-24 border-t border-line py-12">
      <h2 id={`${id}-t`} className="font-display text-headline-lg text-ink">
        {titulo}
      </h2>
      {nota && <p className="mt-1 max-w-[62ch] text-body-md text-ink-soft">{nota}</p>}
      <div className="mt-8">{children}</div>
    </section>
  );
}

function Muestra({ nombre, hex, texto = 'text-white', clase }: { nombre: string; hex: string; texto?: string; clase: string }) {
  return (
    <div className="overflow-hidden rounded-lg border border-line bg-paper">
      <div className={`flex h-20 items-end p-3 ${clase} ${texto}`}>
        <span className="text-label-md">{nombre}</span>
      </div>
      <p className="num px-3 py-2 text-body-sm text-ink-soft">{hex}</p>
    </div>
  );
}

const indice = [
  ['color', 'Color'],
  ['tipografia', 'Tipografía'],
  ['forma', 'Forma y espacio'],
  ['botones', 'Botones'],
  ['campos', 'Campos'],
  ['insignias', 'Insignias'],
  ['tarjetas', 'Tarjetas'],
  ['paquetes', 'Paquetes'],
  ['linea', 'Línea de tiempo'],
  ['chat', 'Chat y oferta'],
  ['pago', 'Pago y recibo'],
  ['vacio', 'Vacíos y carga'],
] as const;

export default function DesignSystemPage() {
  const [pro] = profesionistas;
  return (
    <div className="min-h-screen bg-canvas">
      <header className="sticky top-0 z-30 border-b border-line bg-canvas/90 backdrop-blur">
        <div className="mx-auto flex max-w-pagina items-center gap-6 px-5 py-3">
          <Logo />
          <span className="hidden text-label-md text-ink-soft sm:inline">Sistema de diseño · Talavera de día</span>
          <nav aria-label="Secciones" className="ml-auto hidden gap-1 overflow-x-auto lg:flex">
            {indice.map(([id, t]) => (
              <a key={id} href={`#${id}`} className="rounded-full px-3 py-1.5 text-label-md text-ink-soft hover:bg-ink/5 hover:text-ink">
                {t}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-pagina px-5 pb-24">
        <div className="py-12">
          <h1 className="font-display text-display-lg-mobile text-ink sm:text-display-lg">Sistema de diseño de Tramo</h1>
          <p className="mt-3 max-w-[62ch] text-body-lg text-ink-soft">
            Los tokens viven en <code className="rounded bg-ink/5 px-1.5 py-0.5 text-mono-md">tailwind.config.js</code> y los
            componentes en <code className="rounded bg-ink/5 px-1.5 py-0.5 text-mono-md">components/ui</code>. Todo lo que ves
            aquí usa datos de demostración.
          </p>
        </div>

        <Seccion id="color" titulo="Color" nota="Dos colores fuertes, neutros fríos y cuatro estados. Cada estado lleva ícono y texto, nunca solo color. Texto de cuerpo siempre sobre 4.5:1.">
          <h3 className="mb-3 font-display text-title-md">Marca</h3>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
            <Muestra nombre="cobalt" hex="#1F3FA0" clase="bg-cobalt" />
            <Muestra nombre="cobalt-700" hex="#17307C" clase="bg-cobalt-700" />
            <Muestra nombre="cobalt-50" hex="#E8EDFB" clase="bg-cobalt-50" texto="text-cobalt-700" />
            <Muestra nombre="acento" hex="#0B7A75" clase="bg-acento" />
            <Muestra nombre="acento-50" hex="#DCF1F0" clase="bg-acento-50" texto="text-acento-700" />
            <Muestra nombre="cantera" hex="#EFE5DE" clase="bg-cantera" texto="text-cantera-700" />
          </div>
          <h3 className="mb-3 mt-8 font-display text-title-md">Neutros</h3>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
            <Muestra nombre="ink" hex="#13172B" clase="bg-ink" />
            <Muestra nombre="ink-soft" hex="#4B5168" clase="bg-ink-soft" />
            <Muestra nombre="ink-faint" hex="#6B7188" clase="bg-ink-faint" />
            <Muestra nombre="line" hex="#E3E5EC" clase="bg-line" texto="text-ink" />
            <Muestra nombre="canvas" hex="#F5F6F9" clase="bg-canvas border border-line" texto="text-ink" />
            <Muestra nombre="paper" hex="#FFFFFF" clase="bg-paper border border-line" texto="text-ink" />
          </div>
          <h3 className="mb-3 mt-8 font-display text-title-md">Estados</h3>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Muestra nombre="pendiente" hex="#4B5168 sobre #EFE8DE" clase="bg-estado-pendiente-bg" texto="text-estado-pendiente" />
            <Muestra nombre="en revisión" hex="#1F3FA0 sobre #E8EDFB" clase="bg-estado-revision-bg" texto="text-estado-revision" />
            <Muestra nombre="pagado" hex="#0D6040 sobre #DDF3E8" clase="bg-estado-pagado-bg" texto="text-estado-pagado" />
            <Muestra nombre="cancelado" hex="#8A2A2A sobre #F6E3E3" clase="bg-estado-cancelado-bg" texto="text-estado-cancelado" />
          </div>
        </Seccion>

        <Seccion id="tipografia" titulo="Tipografía" nota="Bricolage Grotesque para títulos y montos grandes; Hanken Grotesk para todo lo demás. Cifras de ancho fijo en dinero.">
          <Card className="divide-y divide-line">
            {[
              ['display-lg', 'text-display-lg', 'Tu chamba, pagada por etapas'],
              ['headline-lg', 'text-headline-lg', 'Servicios y paquetes'],
              ['headline-sm', 'text-headline-sm', 'Qué incluye el paquete Estándar'],
              ['title-lg', 'text-title-lg font-display', 'Portón corredizo con motor'],
              ['body-lg', 'text-body-lg', 'Fabrica en su taller e instala en tu casa, con fotos de cada avance.'],
              ['body-md', 'text-body-md', 'Cada pago llega directo a la cuenta del profesionista, sin comisión.'],
              ['label-md', 'text-label-md', 'Responde en unos 20 min'],
            ].map(([nombre, clase, texto]) => (
              <div key={nombre} className="grid items-baseline gap-2 px-6 py-4 sm:grid-cols-[140px_1fr]">
                <span className="text-label-sm text-ink-faint">{nombre}</span>
                <span className={`${clase} ${clase.includes('font-display') || nombre.startsWith('display') || nombre.startsWith('headline') ? 'font-display' : ''} text-ink`}>{texto}</span>
              </div>
            ))}
            <div className="grid items-baseline gap-2 px-6 py-4 sm:grid-cols-[140px_1fr]">
              <span className="text-label-sm text-ink-faint">montos</span>
              <span className="num font-display text-headline-md text-ink">$1,234.50 · $11,900 · $15,400</span>
            </div>
          </Card>
        </Seccion>

        <Seccion id="forma" titulo="Forma y espacio" nota="Radios por jerarquía, sombras con desplazamiento y desenfoque (ninguna sombra dura) y una escala de 4 px.">
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {[
                ['rounded-sm', '6'],
                ['rounded', '10'],
                ['rounded-lg', '16'],
                ['rounded-2xl', '24'],
              ].map(([c, n]) => (
                <div key={c} className="text-center">
                  <div className={`h-16 border-2 border-cobalt bg-cobalt-50 ${c}`} />
                  <p className="num mt-2 text-label-sm text-ink-soft">{n} px</p>
                </div>
              ))}
              <div className="text-center">
                <div className="h-16 rounded-arco border-2 border-cobalt bg-cobalt-50" />
                <p className="mt-2 text-label-sm text-ink-soft">arco</p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              {[
                ['shadow-suave', 'suave'],
                ['shadow-elevada', 'elevada'],
                ['shadow-cobalto', 'cobalto'],
              ].map(([c, n]) => (
                <div key={c} className="text-center">
                  <div className={`h-16 rounded-lg bg-paper ${c}`} />
                  <p className="mt-2 text-label-sm text-ink-soft">{n}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-8 flex flex-wrap items-end gap-3">
            {[1, 2, 3, 4, 6, 8, 10, 12].map((n) => (
              <div key={n} className="text-center">
                <div className="bg-cobalt" style={{ width: n * 4, height: 24 }} />
                <p className="num mt-1 text-label-xs text-ink-faint">{n * 4}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-6">
            <Logo />
            <ArcoMark className="h-12 w-12" />
            <Avatar nombre="Ramiro Quiroz" tamano="lg" />
            <Avatar nombre="Lucía Ramos" tamano="md" />
            <Avatar nombre="Isaac Nava" tamano="sm" />
            <div className="grid grid-cols-4 gap-2">
              {(['cobalto', 'cantera', 'acento', 'claro'] as const).map((t) => (
                <PiezaTrabajo key={t} tono={t} titulo={`Pieza ${t}`} className="h-16 w-20 rounded-lg" />
              ))}
            </div>
          </div>
        </Seccion>

        <Seccion id="botones" titulo="Botones" nota="Un solo botón primario por pantalla. Altura mínima de 44 px en toque; confirman la acción con el verbo y el objeto.">
          <div className="flex flex-wrap items-center gap-3">
            <Button>Pedir cotización</Button>
            <Button variante="secundario">Reservar visita</Button>
            <Button variante="fantasma">Escribirle a Ramiro</Button>
            <Button variante="acento">Lo necesito hoy</Button>
            <Button variante="peligro">Cancelar pedido</Button>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button tamano="sm">Pequeño</Button>
            <Button tamano="lg">Grande</Button>
            <Button cargando>Guardando…</Button>
            <Button disabled>No disponible</Button>
          </div>
        </Seccion>

        <Seccion id="campos" titulo="Campos" nota="Etiqueta siempre visible, ayuda debajo y error junto al campo con la forma de corregirlo.">
          <FieldsDemo />
        </Seccion>

        <Seccion id="insignias" titulo="Insignias" nota="“Pago verificado por CoDi” solo aparece cuando Pey confirmó el pago.">
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge estado="pendiente" />
            <StatusBadge estado="en_revision" />
            <StatusBadge estado="pagado" />
            <StatusBadge estado="cancelado" />
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <CodiBadge />
            <CodiBadge cantidad={38} />
            <DisponibleAhora />
            <DemoTag />
          </div>
        </Seccion>

        <Seccion id="tarjetas" titulo="Tarjetas de profesionista y de servicio">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {profesionistas.slice(0, 3).map((p) => (
              <ProfessionalCard key={p.id} profesionista={p} />
            ))}
          </div>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {servicios.map((s) => (
              <ServiceCard key={s.id} servicio={s} />
            ))}
          </div>
        </Seccion>

        <Seccion id="paquetes" titulo="Selector de paquetes" nota="Funciona con teclado (flechas) y muestra cómo se reparte el pago por etapas.">
          <PackageDemo />
        </Seccion>

        <Seccion id="linea" titulo="Línea de tiempo" nota="Muestra lo hecho, el paso actual y lo que sigue.">
          <Card className="max-w-lg p-6">
            <Timeline hitos={hitosEjemplo} />
          </Card>
        </Seccion>

        <Seccion id="chat" titulo="Chat y oferta personalizada">
          <Card className="max-w-md space-y-3 bg-canvas p-5">
            {chatEjemplo.map((m) =>
              m.oferta ? (
                <div key={m.id} className="flex justify-end">
                  <OfferCard
                    oferta={m.oferta}
                    acciones={
                      <>
                        <Button bloque>Aceptar y pagar anticipo</Button>
                        <Button bloque variante="secundario">
                          Pedir cambios
                        </Button>
                      </>
                    }
                  />
                </div>
              ) : (
                <ChatBubble key={m.id} autor={m.autor} hora={m.hora}>
                  {m.texto}
                </ChatBubble>
              ),
            )}
          </Card>
        </Seccion>

        <Seccion id="pago" titulo="Hoja de pago CoDi y recibo" nota="Aviso al celular o código QR. La confirmación se anima una sola vez y respeta “reducir movimiento”.">
          <PayDemo />
        </Seccion>

        <Seccion id="vacio" titulo="Estados vacíos y esqueletos de carga">
          <div className="grid gap-5 lg:grid-cols-2">
            <EmptyState
              icono={<Inbox strokeWidth={1.75} />}
              titulo="Aún no tienes pedidos"
              descripcion="Cuando contrates a un profesionista, aquí verás cada etapa, sus avances y tus recibos."
              accion={<Button icono={<Search className="h-5 w-5" strokeWidth={1.75} />}>Buscar profesionistas</Button>}
            />
            <div className="grid gap-5 sm:grid-cols-2">
              <ProfessionalCardSkeleton />
              <div className="space-y-3 rounded-2xl border border-line bg-paper p-5" role="status" aria-label="Cargando">
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="mt-4 h-9 w-1/2" />
              </div>
            </div>
          </div>
        </Seccion>
        <p className="border-t border-line pt-6 text-body-sm text-ink-soft">
          Perfil de referencia: {pro.nombre_negocio}. Todo el contenido es de demostración.
        </p>
      </main>
    </div>
  );
}
