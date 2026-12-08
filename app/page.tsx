import Link from 'next/link';
import { BotonInstalar } from '@/components/pwa/BotonInstalar';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Hammer,
  MessageSquareText,
  QrCode,
  Search,
  X,
} from 'lucide-react';
import { Logo, ProfessionalCard } from '@/components/ui';
import { getProfesionistas } from '@/lib/data/marketplace';
import { Calculadora } from '@/components/landing/Calculadora';
import { FaqAccordion } from '@/components/landing/FaqAccordion';
import { FondoCasa } from '@/components/landing/Ilustraciones';
import { PhoneMockupConfirmed } from '@/components/landing/PhoneMockupConfirmed';
import { Recorrido } from '@/components/landing/Recorrido';
import { ViajeDelDinero } from '@/components/landing/ViajeDelDinero';

const boton =
  'inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl px-6 text-[16px] font-bold transition-[transform,background-color,border-color,color] duration-150 active:scale-[.97]';

const cambios = [
  ['El trato queda de palabra', 'Queda por escrito, con fecha, y los dos pueden verlo'],
  ['Se da un anticipo y no se sabe cómo va', 'El cliente ve fotos antes de pagar cada avance'],
  ['El trabajo termina y el pago se atrasa', 'Cada avance se cobra en cuanto se aprueba'],
  ['“Ya te deposité”, y llega una captura', 'El banco confirma el pago y llega el aviso'],
  ['Discusiones por “yo te dije que…”', 'Hay fotos y fechas de cada avance'],
];

const pasosCliente = [
  [Search, 'Busca', 'Elige el oficio y mira trabajos hechos, zona y precios aproximados.'],
  [MessageSquareText, 'Pide cotización', 'Cuéntale por chat qué necesitas. Te responde con una oferta por etapas.'],
  [QrCode, 'Paga el anticipo', 'Acepta la oferta y paga con CoDi desde la app de tu banco.'],
  [CheckCircle2, 'Aprueba y califica', 'Revisa las fotos de cada avance antes de pagarlo y califica al final.'],
] as const;

const pagosDelTrabajo = [
  ['1', 'Anticipo', 'Antes de empezar'],
  ['2', 'Avance', 'Cuando va a la mitad'],
  ['3', 'Entrega', 'Al terminar'],
];

export const revalidate = 300;

export default async function LandingPage() {
  const especialistas = (await getProfesionistas()).slice(0, 3);

  return (
    <div className="min-h-dvh bg-white text-ink">
      <header className="sticky top-0 z-40 border-b border-line bg-white/95 pt-[env(safe-area-inset-top)] backdrop-blur">
        <div className="mx-auto flex h-16 max-w-pagina items-center justify-between gap-2 px-4 sm:gap-4 sm:px-8">
          <Link href="/" aria-label="Tramo, inicio" className="inline-flex min-h-[44px] items-center">
            <Logo />
          </Link>
          <nav aria-label="Secciones" className="solo-navegador hidden gap-5 text-label-lg text-ink-soft lg:flex xl:gap-8">
            <a href="#clientes" className="hover:text-ink">Para clientes</a>
            <a href="#especialista" className="hover:text-ink">Para especialistas</a>
            <a href="#calculadora" className="hover:text-ink">Calculadora</a>
            <a href="#codi" className="hover:text-ink">CoDi y Pey</a>
            <a href="#preguntas" className="hover:text-ink">Preguntas</a>
          </nav>
          <div className="flex items-center gap-2">
          <BotonInstalar variante="icono" className="solo-navegador sm:hidden" />
          <BotonInstalar className="solo-navegador hidden sm:inline-flex" />
          <Link href="/demo" className={`${boton} min-h-[44px] whitespace-nowrap bg-ink px-3 text-white min-[380px]:px-4 hover:bg-cobalt max-[339px]:!px-2 max-[339px]:!text-[13px]`}>
            Probar el demo
          </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero: habla a clientes y especialistas */}
        <section className="mx-auto grid max-w-pagina items-center gap-10 px-5 py-10 sm:px-8 lg:min-h-[calc(100dvh-4rem)] lg:grid-cols-[1.1fr_1fr] lg:py-8">
          <div>
            <h1 className="animate-entra font-display text-[clamp(32px,3.4vw,48px)] font-black leading-[1.04] tracking-[-0.02em] text-ink">
              Contrata especialistas y págales <span className="text-cobalt">conforme avanza el trabajo</span>
            </h1>
            <p className="mt-6 max-w-[50ch] animate-entra text-[19px] leading-relaxed text-ink-soft [animation-delay:90ms]">
              Herreros, carpinteros, plomeros y electricistas. El cliente paga cada avance con CoDi y el especialista lo
              recibe directo en su cuenta, sin comisión.
            </p>

            <ol className="mt-7 grid animate-entra gap-2 [animation-delay:140ms] sm:grid-cols-3">
              {pagosDelTrabajo.map(([n, nombre, cuando], k) => (
                <li
                  key={n}
                  className={`flex items-center gap-3 rounded-xl p-3 sm:block sm:p-4 ${['bg-cobalt text-white', 'bg-cobalt-100 text-cobalt-900', 'bg-acento text-white'][k]}`}
                >
                  <span className="block w-14 flex-none text-label-sm opacity-80 sm:w-auto">Pago {n}</span>
                  <span className="block font-display text-[19px] font-extrabold sm:text-[21px]">{nombre}</span>
                  <span className="ml-auto block text-right text-label-sm font-normal sm:ml-0 sm:text-left">{cuando}</span>
                </li>
              ))}
            </ol>

            <div className="mt-7 flex animate-entra flex-col gap-3 [animation-delay:190ms] sm:flex-row">
              <Link href="/explorar" className={`${boton} bg-cobalt text-white hover:bg-cobalt-700`}>
                <Search className="h-5 w-5" aria-hidden /> Busco un especialista
              </Link>
              <a href="#especialista" className={`${boton} border-2 border-ink text-ink hover:bg-cantera`}>
                <Hammer className="h-5 w-5" aria-hidden /> Soy especialista
              </a>
            </div>
          </div>

          <div className="relative animate-entra overflow-hidden rounded-[32px] px-4 pb-6 pt-10 [animation-delay:180ms]">
            <FondoCasa className="absolute inset-0 h-full w-full" />
            <div className="relative [zoom:0.82] sm:[zoom:1] lg:[zoom:0.9]">
              <PhoneMockupConfirmed />
            </div>
          </div>
        </section>

        <section id="problema" className="scroll-mt-16 border-t border-line">
          <div className="mx-auto max-w-pagina px-5 py-16 sm:px-8">
            <h2 className="max-w-[24ch] font-display text-[32px] font-extrabold leading-[1.04] tracking-tight sm:text-[52px]">
              Dar un anticipo da desconfianza. <span className="text-cobalt">Cobrar hasta el final, también.</span>
            </h2>
            <div className="mt-8 grid gap-5 lg:grid-cols-2">
              <div className="rounded-[28px] bg-cantera p-6 sm:p-8">
                <h3 className="font-display text-[24px] font-extrabold text-ink-soft">Como se hace hoy</h3>
                <ul className="mt-4">
                  {cambios.map(([antes]) => (
                    <li key={antes} className="flex min-h-[64px] items-center gap-3 border-b border-line-strong py-3 text-[18px] text-ink-soft last:border-0">
                      <X className="h-6 w-6 flex-none text-estado-revision" strokeWidth={2.5} aria-hidden />
                      {antes}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-[28px] bg-acento p-6 text-white sm:p-8">
                <h3 className="font-display text-[24px] font-extrabold">Con Tramo</h3>
                <ul className="mt-4">
                  {cambios.map(([, despues]) => (
                    <li key={despues} className="flex min-h-[64px] items-center gap-3 border-b border-white/25 py-3 text-[18px] font-semibold last:border-0">
                      <Check className="h-6 w-6 flex-none" strokeWidth={3} aria-hidden />
                      {despues}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <p className="mt-6 max-w-[70ch] text-body-lg text-ink-soft">
              El 73.5% de las personas en México todavía prefiere pagar en efectivo las compras de más de $500.
              <span className="block text-label-sm font-normal text-ink-faint">
                Fuente: INEGI, Encuesta Nacional de Inclusión Financiera 2024.
              </span>
            </p>
          </div>
        </section>

        <section id="clientes" className="scroll-mt-16 border-t border-line bg-cobalt-50">
          <div className="mx-auto max-w-pagina px-5 py-16 sm:px-8">
            <p className="text-label-lg text-cobalt">Para clientes</p>
            <h2 className="mt-2 max-w-[22ch] font-display text-[32px] font-extrabold leading-[1.04] tracking-tight sm:text-[52px]">
              Encuentra quién lo haga y paga cuando veas el avance
            </h2>
            <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {pasosCliente.map(([Icono, titulo, texto], i) => (
                <li key={titulo} className="rounded-2xl bg-white p-5">
                  <span className="flex items-center justify-between">
                    <span className="grid h-12 w-12 place-items-center rounded-xl bg-cobalt text-white">
                      <Icono className="h-6 w-6" strokeWidth={1.75} aria-hidden />
                    </span>
                    <span className="num font-display text-[32px] font-black text-cobalt-300">{i + 1}</span>
                  </span>
                  <h3 className="mt-4 font-display text-[20px] font-bold leading-tight">{titulo}</h3>
                  <p className="mt-2 text-body-lg text-ink-soft">{texto}</p>
                </li>
              ))}
            </ol>

            <div className="mt-12 flex flex-wrap items-end justify-between gap-3">
              <h3 className="font-display text-[24px] font-extrabold">Especialistas en Tramo</h3>
              <p className="text-label-md font-normal text-ink-soft">Datos de demostración</p>
            </div>
            <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {especialistas.map((p) => (
                <li key={p.id} className="min-w-0">
                  <ProfessionalCard profesionista={p} className="h-full bg-white" />
                </li>
              ))}
            </ul>
            <Link href="/explorar" className={`${boton} mt-8 w-full bg-cobalt text-white hover:bg-cobalt-700 sm:w-auto`}>
              Ver todos los especialistas <ArrowRight className="h-5 w-5" aria-hidden />
            </Link>
          </div>
        </section>

        <section id="especialista" className="scroll-mt-16 border-t border-line">
          <Recorrido />
          <div className="mx-auto flex max-w-pagina flex-col gap-3 px-5 pb-16 sm:flex-row sm:px-8">
            <Link href="/especialista/registro" className={`${boton} bg-cobalt text-white hover:bg-cobalt-700`}>
              Crear mi perfil de especialista <ArrowRight className="h-5 w-5" aria-hidden />
            </Link>
            <Link href="/demo#escena-5" className={`${boton} border-2 border-line-strong text-ink hover:border-ink`}>
              Ver un panel de ejemplo
            </Link>
          </div>
        </section>

        <section id="calculadora" className="scroll-mt-16 border-t border-line">
          <div className="mx-auto max-w-pagina px-5 py-16 sm:px-8">
            <h2 className="max-w-[22ch] font-display text-[38px] font-extrabold leading-[1.04] tracking-tight sm:text-[52px]">
              Haz la cuenta con <span className="text-cobalt">tu propio trabajo</span>
            </h2>
            <p className="mb-8 mt-4 max-w-[56ch] text-[19px] text-ink-soft">
              Mira cómo quedarían los pagos y cuánto perderías si cobraras con terminal de tarjeta.
            </p>
            <Calculadora />
          </div>
        </section>

        <section id="codi" className="scroll-mt-16 bg-cobalt-900 text-white">
          <div className="mx-auto max-w-pagina px-5 py-16 sm:px-8">
            <h2 className="mx-auto max-w-[24ch] text-center font-display text-[38px] font-extrabold leading-[1.04] tracking-tight sm:text-[52px]">
              El dinero viaja con CoDi y Pey
            </h2>
            <p className="mx-auto mb-12 mt-4 max-w-[52ch] text-center text-[19px] text-white/80">
              Va del banco del cliente al del especialista. Pey crea el cobro CoDi y le avisa a Tramo cuando se confirma. Tramo no toca ni guarda el dinero.
            </p>
            <ViajeDelDinero />
            <p className="mx-auto mt-12 max-w-[80ch] border-t border-white/20 pt-6 text-center text-body-md text-white/70">
              Detalle técnico: cobros CoDi con la API de Pey, por notificación o código QR. Cada pago se confirma con un
              aviso firmado, se puede consultar si el aviso tarda y no se puede cobrar dos veces la misma etapa.
            </p>
          </div>
        </section>

        <section id="preguntas" className="scroll-mt-16">
          <div className="mx-auto grid max-w-pagina gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[1fr_1.5fr]">
            <h2 className="font-display text-[40px] font-extrabold leading-[1.02] tracking-tight sm:text-[48px]">
              Dudas que seguro tienes
            </h2>
            <FaqAccordion />
          </div>
        </section>

        <section id="probar" className="scroll-mt-16 border-t border-line">
          <div className="mx-auto max-w-pagina px-5 py-16 sm:px-8">
            <h2 className="max-w-[16ch] font-display text-[30px] font-black min-[340px]:text-[34px] leading-[0.98] tracking-tight sm:text-[72px]">
              Prueba el demo sin registrarte
            </h2>
            <p className="mt-5 max-w-[56ch] text-body-lg text-ink-soft">
              Cinco escenas y menos de tres minutos: Laura busca un herrero, pide su cotización, paga el anticipo y el taller ve
              caer su pago. Son datos inventados.
            </p>
            <Link href="/demo" className={`${boton} mt-8 w-full bg-cobalt text-white hover:bg-cobalt-700 sm:w-auto`}>
              Empezar el demo
              <ArrowRight className="h-5 w-5" aria-hidden />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-pagina flex-col gap-6 px-5 py-10 sm:px-8 md:flex-row md:items-center md:justify-between">
          <div>
            <Logo />
            <p className="mt-2 text-body-md text-ink-soft">Hackatón México 2026 · Pagos con CoDi® vía Pey</p>
            <p className="text-body-md text-ink-soft">Hecho por Gustavo Trejo García</p>
          </div>
          <nav aria-label="Más páginas" className="flex flex-wrap gap-x-6 text-label-lg text-ink-soft">
            {[
              ['/demo', 'Demo'],
              ['/explorar', 'Buscar especialista'],
              ['/especialista/registro', 'Soy especialista'],
              ['/privacidad', 'Aviso de privacidad'],
              ['/terminos', 'Términos'],
            ].map(([href, texto]) => (
              <Link key={href} href={href} className="inline-flex min-h-[44px] items-center hover:text-cobalt">
                {texto}
              </Link>
            ))}
          </nav>
        </div>
      </footer>
    </div>
  );
}
