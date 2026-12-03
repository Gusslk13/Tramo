import Link from 'next/link';
import { ArrowRight, Check, Gamepad2, LayoutDashboard, X } from 'lucide-react';
import { Logo } from '@/components/ui';
import { Calculadora } from '@/components/landing/Calculadora';
import { FaqAccordion } from '@/components/landing/FaqAccordion';
import { PhoneMockupConfirmed } from '@/components/landing/PhoneMockupConfirmed';
import { Recorrido } from '@/components/landing/Recorrido';
import { ViajeDelDinero } from '@/components/landing/ViajeDelDinero';

const boton =
  'inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl px-6 text-[16px] font-bold transition-[transform,background-color,border-color,color] duration-150 active:scale-[.97]';

const cambios = [
  ['El trato queda de palabra', 'Queda por escrito, con fecha, y los dos pueden verlo'],
  ['“Ya te deposité”, y te mandan una captura', 'El banco confirma el pago y te llega el aviso'],
  ['Revisas tu banco a cada rato', 'Ves de un vistazo quién ya pagó y quién falta'],
  ['La terminal se queda con una parte', 'Con CoDi recibes el pago completo'],
  ['Discusiones por “yo te dije que…”', 'Hay fotos y fechas de cada avance'],
];

const pagosDelTrabajo = [
  ['1', 'Anticipo', 'Antes de empezar'],
  ['2', 'Avance', 'Cuando va a la mitad'],
  ['3', 'Entrega', 'Al terminar'],
];

export default function LandingPage() {
  return (
    <div className="min-h-dvh bg-white text-ink">
      <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-pagina items-center justify-between gap-2 px-4 sm:gap-4 sm:px-8">
          <Link href="/" aria-label="Tramo, inicio" className="inline-flex min-h-[44px] items-center">
            <Logo />
          </Link>
          <nav aria-label="Secciones" className="hidden gap-8 text-label-lg text-ink-soft md:flex">
            <a href="#recorrido" className="hover:text-ink">Cómo funciona</a>
            <a href="#calculadora" className="hover:text-ink">Calculadora</a>
            <a href="#codi" className="hover:text-ink">Cómo viaja el dinero</a>
            <a href="#preguntas" className="hover:text-ink">Preguntas</a>
            <Link href="/explorar" className="hover:text-ink">Buscar especialista</Link>
          </nav>
          <Link href="/demo" className={`${boton} min-h-[44px] whitespace-nowrap bg-ink px-3 text-white min-[380px]:px-4 hover:bg-cobalt`}>
            Probar el demo
          </Link>
        </div>
      </header>

      <main>
        {/* Hero: qué es, para quién y el producto */}
        <section className="mx-auto grid max-w-pagina items-center gap-10 px-5 py-10 sm:px-8 lg:min-h-[calc(100dvh-4rem)] lg:grid-cols-[1.1fr_1fr] lg:py-8">
          <div>
            <h1 className="animate-entra font-display text-[clamp(40px,5.6vw,72px)] font-black leading-[1.02] tracking-[-0.02em] text-ink">
              Que te paguen <span className="text-cobalt">conforme avanzas</span> tu trabajo
            </h1>
            <p className="mt-6 max-w-[48ch] animate-entra text-[19px] leading-relaxed text-ink-soft [animation-delay:90ms]">
              Si eres herrero, carpintero, plomero o electricista, divide el precio en varios pagos. Tu cliente te paga
              cada uno desde la app de su banco y el dinero llega directo a tu cuenta.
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
              <Link href="/demo/nuevo" className={`${boton} bg-cobalt text-white hover:bg-cobalt-700`}>
                Aprender jugando <ArrowRight className="h-5 w-5" aria-hidden />
              </Link>
              <Link href="/demo/activo" className={`${boton} border-2 border-line-strong text-ink hover:border-ink`}>
                Ver un taller funcionando
              </Link>
            </div>
          </div>

          <div className="relative animate-entra overflow-hidden rounded-[32px] bg-cobalt px-4 py-10 [animation-delay:180ms] sm:pt-24">
            <div aria-hidden className="mosaico absolute inset-0" />
            <div className="relative">
              <div className="lg:[zoom:0.9]">
                <PhoneMockupConfirmed />
              </div>
              <p className="flota absolute -top-[76px] left-0 hidden rounded-xl bg-white px-4 py-3 shadow-elevada sm:block">
                <span className="block text-label-sm text-ink-soft">Te acaban de pagar</span>
                <span className="num block font-display text-[24px] font-black text-acento">+ $4,000</span>
              </p>
              <p className="flota absolute bottom-3 right-3 hidden rounded-xl bg-white px-4 py-3 text-label-lg text-ink shadow-elevada [animation-delay:-2s] sm:flex sm:items-center sm:gap-2">
                <span className="grid h-7 w-7 place-items-center rounded-full bg-acento text-white">
                  <Check className="h-4 w-4" strokeWidth={3} aria-hidden />
                </span>
                $0 de comisión
              </p>
            </div>
          </div>
        </section>

        <section id="recorrido" className="scroll-mt-16 border-t border-line">
          <Recorrido />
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

        <section className="border-t border-line">
          <div className="mx-auto max-w-pagina px-5 py-16 sm:px-8">
            <h2 className="max-w-[22ch] font-display text-[38px] font-extrabold leading-[1.04] tracking-tight sm:text-[52px]">
              Lo que cambia para ti y para tu cliente
            </h2>
            <div className="mt-8 grid gap-5 lg:grid-cols-2">
              <div className="rounded-[28px] bg-cantera p-6 sm:p-8">
                <h3 className="font-display text-[24px] font-extrabold text-ink-soft">Como se cobra hoy</h3>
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

        <section id="codi" className="scroll-mt-16 bg-cobalt-900 text-white">
          <div className="mx-auto max-w-pagina px-5 py-16 sm:px-8">
            <h2 className="mx-auto max-w-[24ch] text-center font-display text-[38px] font-extrabold leading-[1.04] tracking-tight sm:text-[52px]">
              El dinero va de su banco al tuyo
            </h2>
            <p className="mx-auto mb-12 mt-4 max-w-[52ch] text-center text-[19px] text-white/80">
              Tramo no lo toca ni lo guarda. Solo lleva la cuenta de qué se pagó y cuándo.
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
            <h2 className="max-w-[16ch] font-display text-[34px] font-black leading-[0.98] tracking-tight sm:text-[72px]">
              Pruébalo sin registrarte
            </h2>
            <div className="mt-12 grid gap-5 md:grid-cols-2">
              <Link
                href="/demo/nuevo"
                className="group rounded-2xl bg-cobalt p-8 text-white transition-transform duration-200 hover:-translate-y-0.5 active:scale-[.99]"
              >
                <Gamepad2 className="h-10 w-10" strokeWidth={1.5} aria-hidden />
                <h3 className="mt-8 font-display text-[30px] font-extrabold leading-tight">Aprender jugando</h3>
                <p className="mt-3 max-w-[40ch] text-body-lg text-white/85">
                  Empiezas con un taller vacío y un ayudante te va diciendo qué tocar hasta cobrar tu primer trabajo.
                </p>
                <span className="mt-8 inline-flex items-center gap-2 font-bold">
                  Empezar el juego
                  <ArrowRight className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-1" aria-hidden />
                </span>
              </Link>
              <Link
                href="/demo/activo"
                className="group rounded-2xl bg-acento-50 p-8 text-ink transition-transform duration-200 hover:-translate-y-0.5 active:scale-[.99]"
              >
                <LayoutDashboard className="h-10 w-10 text-acento" strokeWidth={1.5} aria-hidden />
                <h3 className="mt-8 font-display text-[30px] font-extrabold leading-tight">Un taller funcionando</h3>
                <p className="mt-3 max-w-[40ch] text-body-lg text-ink-soft">
                  Así se ve cuando ya tienes clientes: trabajos a medias, fotos por revisar y pagos recientes. Son datos inventados.
                </p>
                <span className="mt-8 inline-flex items-center gap-2 font-bold">
                  Abrir el taller
                  <ArrowRight className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-1" aria-hidden />
                </span>
              </Link>
            </div>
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
              ['/c/porton-mendez/pedido', 'Pedido de ejemplo'],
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
