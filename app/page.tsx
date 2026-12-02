import React from 'react';
import Link from 'next/link';
import { Reveal } from '@/components/landing/Reveal';
import { PhoneMockupConfirmed } from '@/components/landing/PhoneMockupConfirmed';
import { CodiPeyFlowDiagram } from '@/components/landing/CodiPeyFlowDiagram';
import { FaqAccordion } from '@/components/landing/FaqAccordion';

const PROBLEM_CARDS = [
  {
    icon: 'chat',
    title: 'Anticipo sin registro',
    text: 'El anticipo se pide por WhatsApp y se paga en efectivo o por transferencia sin registro.',
  },
  {
    icon: 'screenshot_region',
    title: 'Capturas y dudas',
    text: '“Ya te deposité”, seguido de capturas de pantalla, y el especialista revisando su banco a cada rato.',
  },
  {
    icon: 'person_off',
    title: 'Desconfianza del cliente',
    text: 'El cliente teme dar anticipo y que el especialista desaparezca.',
  },
  {
    icon: 'money_off',
    title: 'Desconfianza del especialista',
    text: 'El especialista teme terminar y que no le paguen.',
  },
  {
    icon: 'gavel',
    title: 'Acuerdos en el aire',
    text: 'Nadie tiene por escrito qué se acordó en cada etapa, y los desacuerdos terminan en pleito.',
  },
  {
    icon: 'credit_card_off',
    title: 'Comisiones de terminal',
    text: 'Las terminales de tarjeta cobran comisión, y muchos especialistas no tienen una.',
  },
];

const COMPARISON_ROWS = [
  {
    without: 'Acuerdos de palabra',
    withTramo: 'Cotización por etapas aceptada con fecha y hora.',
  },
  {
    without: 'Capturas de pantalla',
    withTramo: 'Pago confirmado automáticamente por CoDi.',
  },
  {
    without: 'Revisar el banco a cada rato',
    withTramo: 'Aviso al instante cuando cae el pago.',
  },
  {
    without: 'Efectivo o comisiones de terminal',
    withTramo: 'Pago de banco a banco sin comisión.',
  },
  {
    without: '“Yo te dije que…”',
    withTramo: 'Línea de tiempo con fotos, aprobaciones y pagos.',
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: '1',
    icon: 'edit_note',
    title: 'Arma su cotización por etapas',
    description: 'El especialista arma su cotización por etapas.',
    accent: 'bg-secondary text-on-secondary',
  },
  {
    step: '2',
    icon: 'mark_chat_read',
    title: 'Aceptación por WhatsApp',
    description: 'El cliente la recibe por WhatsApp y la acepta, sin instalar nada.',
    accent: 'bg-primary text-on-primary',
  },
  {
    step: '3',
    icon: 'photo_camera',
    title: 'Fotos de cada avance',
    description: 'El especialista sube fotos de cada avance.',
    accent: 'bg-acento text-white',
  },
  {
    step: '4',
    icon: 'qr_code_2',
    title: 'Aprobación y pago CoDi',
    description: 'El cliente aprueba y paga esa etapa con CoDi, y el pago se confirma al instante.',
    accent: 'bg-success text-on-success',
  },
];

const TECH_CARDS = [
  {
    icon: 'phonelink_ring',
    badge: 'POST /codi/pn · /codi/qr',
    title: 'Push y QR',
    text: 'El cliente elige cómo pagar: notificación directa a su celular (10 dígitos) o código QR.',
  },
  {
    icon: 'verified_user',
    badge: 'Standard Webhooks',
    title: 'Webhook verificado',
    text: 'Ningún pago se marca como hecho sin la confirmación firmada de Pey en el header webhook-signature.',
  },
  {
    icon: 'sync',
    badge: 'GET /transaction/{id}',
    title: 'Respaldo',
    text: 'Si el webhook tarda, consultamos el estado de la transacción directamente con Pey.',
  },
  {
    icon: 'looks_one',
    badge: 'Idempotencia por etapa',
    title: 'Sin pagos duplicados',
    text: 'Cada etapa solo se puede cobrar una vez; bloqueamos nuevos intentos si ya aparece pagada.',
  },
  {
    icon: 'account_balance',
    badge: 'Banco a banco (SPEI)',
    title: 'Sin intermediarios',
    text: 'Tramo nunca toca ni guarda el dinero; va directo de la cuenta del cliente a la del especialista.',
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      {/* Barra de navegación sobria */}
      <header className="sticky top-0 z-40 bg-surface/95 backdrop-blur border-b border-outline-variant">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 group">
            <span className="flex h-8 w-8 rounded-sm overflow-hidden border border-secondary">
              <span className="w-1/2 h-full bg-secondary" />
              <span className="w-1/2 h-full bg-primary" />
            </span>
            <span className="font-headline text-headline-md text-secondary tracking-tight">
              Tramo
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 font-label text-label-md text-on-surface-variant">
            <a href="#el-problema" className="hover:text-secondary transition-colors">
              Así se cobra hoy
            </a>
            <a href="#como-funciona" className="hover:text-secondary transition-colors">
              Cómo funciona
            </a>
            <a href="#codi-pey" className="hover:text-secondary transition-colors">
              CoDi + Pey
            </a>
            <a href="#preguntas" className="hover:text-secondary transition-colors">
              Preguntas
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/app"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary text-on-primary font-label text-label-md hover:opacity-95 transition-opacity shadow-sm"
            >
              <span>Ver el demo</span>
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* 1. HERO — Bloques planos estilo Barragán + rótulo */}
        <section className="relative overflow-hidden bg-secondary text-on-secondary border-b-4 border-acento">
          {/* Bloque arquitectónico azul talavera lateral */}
          <div
            className="hidden lg:block absolute right-0 top-0 w-[28%] h-full bg-primary"
            aria-hidden="true"
          />
          <div
            className="lg:hidden absolute right-0 top-0 w-24 h-full bg-primary"
            aria-hidden="true"
          />

          <div className="max-w-6xl mx-auto px-5 sm:px-8 py-12 sm:py-16 lg:py-20 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              {/* Columna de texto */}
              <div className="lg:col-span-7 flex flex-col gap-6">
                <div className="inline-flex items-center gap-2 self-start px-3.5 py-1.5 rounded-sm bg-acento text-white font-label text-label-md font-bold tracking-wide">
                  <span className="material-symbols-outlined text-[18px]">qr_code_2</span>
                  <span>Hackatón México 2026 · CoDi® vía Pey</span>
                </div>

                <h1 className="font-headline text-[34px] leading-[40px] sm:text-[46px] sm:leading-[52px] font-extrabold text-on-secondary tracking-tight text-balance">
                  Cobra cada etapa de tu chamba, al instante y sin comisión.
                </h1>

                <p className="font-body text-[17px] sm:text-[19px] leading-relaxed text-secondary-container max-w-2xl">
                  Tramo ayuda a especialistas de oficios a cotizar por etapas y cobrar cada avance
                  con CoDi, directo a su cuenta.
                </p>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2">
                  <Link
                    href="/app"
                    className="inline-flex items-center justify-center gap-2 min-h-[52px] px-7 py-3 rounded-full bg-acento text-white font-label text-label-lg font-bold hover:opacity-95 transition-transform active:scale-98 shadow-lg"
                  >
                    <span className="material-symbols-outlined text-[20px]">play_circle</span>
                    <span>Ver el demo</span>
                  </Link>

                  <a
                    href="#como-funciona"
                    className="inline-flex items-center justify-center gap-2 min-h-[52px] px-7 py-3 rounded-full bg-white/10 hover:bg-white/20 text-on-secondary border border-white/30 font-label text-label-lg transition-colors"
                  >
                    <span>Cómo funciona</span>
                    <span className="material-symbols-outlined text-[20px]">arrow_downward</span>
                  </a>
                </div>

                <p className="font-label text-label-sm text-secondary-container/80 flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px] text-acento-300">storefront</span>
                  <span>
                    Para herreros, carpinteros, albañiles, electricistas y técnicos en todo México.
                  </span>
                </p>
              </div>

              {/* Maqueta del celular con Pago confirmado */}
              <div className="lg:col-span-5">
                <PhoneMockupConfirmed />
              </div>
            </div>
          </div>
        </section>

        {/* 2. ASÍ SE COBRA HOY (EL PROBLEMA) */}
        <section id="el-problema" className="py-16 sm:py-20 bg-surface">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <Reveal>
              <div className="max-w-3xl mb-10">
                <span className="inline-block px-3 py-1 bg-acento-50 text-acento-700 font-label text-label-md rounded-sm mb-3">
                  Así se cobra hoy
                </span>
                <h2 className="font-headline text-display-lg-mobile sm:text-display-lg text-secondary">
                  Un portón de $12,000 y seis dolores de cabeza.
                </h2>
                <p className="font-body text-body-lg text-on-surface-variant mt-3 leading-relaxed">
                  Imagina una historia de todos los días: un cliente contrata a un herrero para
                  fabricar e instalar un portón de <strong>$12,000 MXN</strong>. Aunque los dos
                  quieren cumplir, la forma de cobrar los pone en tensión desde el día uno:
                </p>
              </div>
            </Reveal>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {PROBLEM_CARDS.map((card, idx) => (
                <Reveal key={card.title} delayMs={idx * 60}>
                  <article className="h-full bg-surface-container border-2 border-outline-variant hover:border-secondary rounded-lg p-5 flex flex-col gap-3 transition-colors">
                    <div className="flex items-center justify-between">
                      <span className="w-10 h-10 rounded-md bg-surface-container-low border border-outline-variant text-secondary flex items-center justify-center">
                        <span className="material-symbols-outlined text-[22px]">{card.icon}</span>
                      </span>
                      <span className="font-mono text-label-sm text-on-surface-variant">
                        0{idx + 1}
                      </span>
                    </div>
                    <h3 className="font-headline text-headline-sm text-secondary">{card.title}</h3>
                    <p className="font-body text-body-md text-on-surface-variant leading-relaxed">
                      {card.text}
                    </p>
                  </article>
                </Reveal>
              ))}
            </div>

            {/* Datos con fuente */}
            <Reveal delayMs={150}>
              <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  {
                    cifra: '73.5%',
                    texto: 'de las personas en México prefiere pagar en efectivo en compras mayores a $500.',
                    fuente: 'INEGI, Encuesta Nacional de Inclusión Financiera (ENIF) 2024.',
                  },
                  {
                    cifra: '~$500',
                    texto: 'se van en comisiones si cobras un portón de $12,000 con una terminal de tarjeta (3.5% a 3.6% + IVA). Con CoDi: $0.',
                    fuente: 'Comisiones publicadas por Mercado Pago Point (3.5% + IVA) y Clip (3.6% + IVA), 2026.',
                  },
                ].map((d) => (
                  <figure
                    key={d.cifra}
                    className="p-5 rounded-lg bg-surface-container border border-outline-variant flex flex-col gap-2"
                  >
                    <p className="font-headline text-headline-lg text-primary tabular-nums">{d.cifra}</p>
                    <p className="text-body-md text-on-surface">{d.texto}</p>
                    <figcaption className="text-xs text-on-surface-variant">Fuente: {d.fuente}</figcaption>
                  </figure>
                ))}
              </div>
            </Reveal>
          </div>
        </section>

        {/* 3. ANTES Y DESPUÉS */}
        <section className="py-16 sm:py-20 bg-surface-container-low border-y border-outline-variant">
          <div className="max-w-5xl mx-auto px-5 sm:px-8">
            <Reveal>
              <div className="text-center max-w-2xl mx-auto mb-10">
                <span className="inline-block px-3 py-1 bg-primary-container text-on-primary-container font-label text-label-md rounded-sm mb-3">
                  Antes y después
                </span>
                <h2 className="font-headline text-display-lg-mobile sm:text-display-lg text-secondary">
                  De los acuerdos de palabra a un trato claro por etapas
                </h2>
              </div>
            </Reveal>

            <Reveal delayMs={80}>
              <div className="bg-surface-container border-2 border-secondary rounded-xl overflow-hidden rotulo-shadow">
                {/* Encabezado de tabla */}
                <div className="grid grid-cols-1 sm:grid-cols-2 border-b-2 border-secondary">
                  <div className="p-4 sm:p-5 bg-surface-container-high/70 flex items-center gap-2 border-b sm:border-b-0 sm:border-r border-outline-variant">
                    <span className="material-symbols-outlined text-error text-[22px]">close</span>
                    <h3 className="font-headline text-headline-md text-secondary">Sin Tramo</h3>
                  </div>
                  <div className="p-4 sm:p-5 bg-secondary text-on-secondary flex items-center gap-2">
                    <span className="material-symbols-outlined text-acento-300 text-[22px]">check_circle</span>
                    <h3 className="font-headline text-headline-md text-on-secondary">Con Tramo</h3>
                  </div>
                </div>

                {/* Filas comparativas */}
                <div className="divide-y divide-outline-variant">
                  {COMPARISON_ROWS.map((row) => (
                    <div key={row.without} className="grid grid-cols-1 sm:grid-cols-2">
                      <div className="p-4 sm:p-5 flex items-center gap-3 text-on-surface-variant sm:border-r border-outline-variant bg-surface">
                        <span className="material-symbols-outlined text-error/80 text-[18px] shrink-0">
                          remove_circle_outline
                        </span>
                        <span className="font-body text-body-md">{row.without}</span>
                      </div>
                      <div className="p-4 sm:p-5 flex items-center gap-3 text-secondary bg-success-container/35 font-semibold">
                        <span className="material-symbols-outlined text-success text-[20px] shrink-0">
                          task_alt
                        </span>
                        <span className="font-body text-body-md">{row.withTramo}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* 4. CÓMO FUNCIONA (4 PASOS) */}
        <section id="como-funciona" className="py-16 sm:py-20 bg-surface">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <Reveal>
              <div className="max-w-2xl mb-12">
                <span className="inline-block px-3 py-1 bg-secondary text-on-secondary font-label text-label-md rounded-sm mb-3">
                  Cómo funciona
                </span>
                <h2 className="font-headline text-display-lg-mobile sm:text-display-lg text-secondary">
                  Cuatro pasos sencillos, sin apps extra para el cliente
                </h2>
              </div>
            </Reveal>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {HOW_IT_WORKS_STEPS.map((item, idx) => (
                <Reveal key={item.step} delayMs={idx * 80}>
                  <article className="h-full bg-surface-container border-2 border-secondary rounded-lg p-6 flex flex-col gap-4 rotulo-shadow-primary">
                    <div className="flex items-center justify-between">
                      <span
                        className={`w-12 h-12 rounded-md flex items-center justify-center ${item.accent}`}
                      >
                        <span className="material-symbols-outlined text-[26px]">{item.icon}</span>
                      </span>
                      <span className="font-headline text-[32px] leading-none text-outline font-extrabold">
                        {item.step}
                      </span>
                    </div>

                    <h3 className="font-headline text-headline-sm text-secondary">
                      {item.title}
                    </h3>

                    <p className="font-body text-body-md text-on-surface-variant leading-relaxed">
                      {item.description}
                    </p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* 5. VENTAJAS (2 COLUMNAS) */}
        <section className="py-16 sm:py-20 bg-primary-container/50 border-y border-outline-variant">
          <div className="max-w-5xl mx-auto px-5 sm:px-8">
            <Reveal>
              <div className="text-center max-w-2xl mx-auto mb-10">
                <span className="inline-block px-3 py-1 bg-primary text-on-primary font-label text-label-md rounded-sm mb-3">
                  Ventajas claras
                </span>
                <h2 className="font-headline text-display-lg-mobile sm:text-display-lg text-secondary">
                  Pensado para quien trabaja con las manos y para quien contrata
                </h2>
              </div>
            </Reveal>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Columna Especialista */}
              <Reveal delayMs={40}>
                <article className="h-full bg-secondary text-on-secondary rounded-xl p-6 sm:p-8 flex flex-col gap-5 relative overflow-hidden">
                  <div className="absolute right-0 top-0 w-16 h-full bg-primary" aria-hidden="true" />
                  <div className="relative z-10 pr-12">
                    <span className="inline-flex items-center gap-1.5 text-acento-300 font-label text-label-md font-bold uppercase tracking-wider">
                      <span className="material-symbols-outlined text-[18px]">construction</span>
                      <span>Para el especialista</span>
                    </span>
                    <h3 className="font-headline text-headline-lg text-on-secondary mt-1">
                      Cobra a tiempo y ordena tu taller
                    </h3>
                  </div>

                  <ul className="relative z-10 pr-10 flex flex-col gap-3.5 font-body text-body-md">
                    {[
                      'Cobra más rápido cada etapa terminada.',
                      'Se ve profesional desde la cotización por WhatsApp.',
                      'No paga comisión por recibir pagos con CoDi.',
                      'Tiene registro de todo: fotos, aprobaciones y cobros.',
                    ].map((point) => (
                      <li key={point} className="flex items-start gap-2.5">
                        <span className="material-symbols-outlined text-acento-300 text-[20px] shrink-0 mt-0.5">
                          check_circle
                        </span>
                        <span className="text-secondary-container">{point}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              </Reveal>

              {/* Columna Cliente */}
              <Reveal delayMs={120}>
                <article className="h-full bg-surface-container border-2 border-secondary rounded-xl p-6 sm:p-8 flex flex-col gap-5 rotulo-shadow">
                  <div>
                    <span className="inline-flex items-center gap-1.5 text-primary font-label text-label-md font-bold uppercase tracking-wider">
                      <span className="material-symbols-outlined text-[18px]">person</span>
                      <span>Para el cliente</span>
                    </span>
                    <h3 className="font-headline text-headline-lg text-secondary mt-1">
                      Ve el avance antes de pagar cada etapa
                    </h3>
                  </div>

                  <ul className="flex flex-col gap-3.5 font-body text-body-md text-on-surface">
                    {[
                      'Paga solo lo que ya vio terminado en fotos reales.',
                      'No necesita instalar ninguna app ni crear una cuenta.',
                      'Tiene evidencia de cada etapa en una línea de tiempo.',
                      'Paga directo desde la app de su banco con CoDi.',
                    ].map((point) => (
                      <li key={point} className="flex items-start gap-2.5">
                        <span className="material-symbols-outlined text-success text-[20px] shrink-0 mt-0.5">
                          check_circle
                        </span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              </Reveal>
            </div>
          </div>
        </section>

        {/* 6. CÓMO INTEGRAMOS CODI CON PEY (PARA EL JURADO) */}
        <section id="codi-pey" className="py-16 sm:py-24 bg-surface">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 flex flex-col gap-10">
            <Reveal>
              <div className="max-w-3xl">
                <span className="inline-block px-3 py-1 bg-success text-on-success font-label text-label-md rounded-sm mb-3">
                  Integración técnica · Pey API + CoDi®
                </span>
                <h2 className="font-headline text-display-lg-mobile sm:text-display-lg text-secondary">
                  Cómo integramos CoDi con Pey, de punta a punta
                </h2>
                <p className="font-body text-body-lg text-on-surface-variant mt-3 leading-relaxed">
                  Cada cobro de etapa se genera en tiempo real contra{' '}
                  <code className="font-mono text-body-md px-1.5 py-0.5 rounded bg-surface-container-low border border-outline-variant text-secondary">
                    https://api.pey.mx
                  </code>{' '}
                  y solo se marca como pagado cuando recibimos la confirmación verificada de Pey.
                </p>
              </div>
            </Reveal>

            {/* Diagrama animado HTML/SVG */}
            <Reveal delayMs={60}>
              <CodiPeyFlowDiagram />
            </Reveal>

            {/* Tarjetas técnicas breves */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {TECH_CARDS.map((card, idx) => (
                <Reveal key={card.title} delayMs={idx * 50}>
                  <article className="h-full bg-surface-container border border-outline-variant rounded-lg p-4 flex flex-col gap-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="w-9 h-9 rounded-md bg-primary-container text-primary flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-[20px]">{card.icon}</span>
                      </span>
                    </div>
                    <span className="font-mono text-[10px] text-primary font-bold">
                      {card.badge}
                    </span>
                    <h3 className="font-title text-title-md text-secondary font-bold">
                      {card.title}
                    </h3>
                    <p className="font-body text-[13px] text-on-surface-variant leading-relaxed">
                      {card.text}
                    </p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* 7. PREGUNTAS FRECUENTES */}
        <section id="preguntas" className="py-16 sm:py-20 bg-surface-container-low border-t border-outline-variant">
          <div className="max-w-3xl mx-auto px-5 sm:px-8">
            <Reveal>
              <div className="text-center mb-10">
                <span className="inline-block px-3 py-1 bg-secondary text-on-secondary font-label text-label-md rounded-sm mb-3">
                  Preguntas frecuentes
                </span>
                <h2 className="font-headline text-display-lg-mobile sm:text-display-lg text-secondary">
                  Dudas claras, respuestas directas
                </h2>
              </div>
            </Reveal>

            <Reveal delayMs={80}>
              <FaqAccordion />
            </Reveal>
          </div>
        </section>

        {/* 8. CIERRE */}
        <section className="py-16 sm:py-20 bg-secondary text-on-secondary relative overflow-hidden">
          <div className="hidden sm:block absolute left-0 top-0 w-24 h-full bg-primary" aria-hidden="true" />
          <div className="hidden sm:block absolute right-0 bottom-0 w-20 h-20 bg-acento" aria-hidden="true" />

          <div className="max-w-4xl mx-auto px-5 sm:px-8 text-center relative z-10">
            <Reveal>
              <span className="font-label text-label-md text-acento-300 uppercase tracking-wider font-bold">
                Demo interactivo listo
              </span>
              <h2 className="font-headline text-[32px] leading-[38px] sm:text-[42px] sm:leading-[48px] text-on-secondary mt-2">
                Pruébalo con el portón de $12,000
              </h2>
              <p className="font-body text-body-lg text-secondary-container max-w-xl mx-auto mt-3">
                Explora la vista del taller de Herrería Hernández, revisa el avance de Laura Méndez
                y prueba el cobro por CoDi de punta a punta.
              </p>

              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link
                  href="/app"
                  className="inline-flex items-center justify-center gap-2 min-h-[54px] px-8 py-3.5 rounded-full bg-acento text-white font-label text-label-lg font-bold shadow-lg hover:opacity-95 transition-transform active:scale-98"
                >
                  <span className="material-symbols-outlined text-[22px]">rocket_launch</span>
                  <span>Abrir el demo de Tramo</span>
                </Link>

                <Link
                  href="/c/porton-mendez/pedido"
                  className="inline-flex items-center justify-center gap-2 min-h-[54px] px-7 py-3.5 rounded-full bg-white/10 hover:bg-white/20 text-on-secondary border border-white/30 font-label text-label-md transition-colors"
                >
                  <span className="material-symbols-outlined text-[20px]">visibility</span>
                  <span>Ver vista del cliente</span>
                </Link>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      {/* 9. FOOTER */}
      <footer className="bg-surface-container border-t border-outline-variant py-10">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 rounded-sm overflow-hidden border border-secondary">
                <span className="w-1/2 h-full bg-secondary" />
                <span className="w-1/2 h-full bg-primary" />
              </span>
              <span className="font-headline text-title-lg text-secondary">Tramo</span>
            </div>
            <p className="font-body text-body-md text-on-surface font-semibold">
              Hecho para el Hackatón México 2026 · Pagos con CoDi® vía Pey
            </p>
            <p className="font-mono text-label-md text-on-surface-variant">
              Equipo: [NOMBRE] · [NOMBRE] · [NOMBRE]
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 font-label text-label-md">
            <Link href="/app" className="text-primary hover:underline flex items-center gap-1">
              <span className="material-symbols-outlined text-[18px]">smartphone</span>
              <span>Ir al demo</span>
            </Link>
            <Link
              href="/c/porton-mendez/pedido"
              className="text-secondary hover:underline flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-[18px]">timeline</span>
              <span>Ejemplo portón $12,000</span>
            </Link>
            <Link href="/privacidad" className="text-on-surface-variant hover:text-secondary hover:underline">
              Aviso de privacidad
            </Link>
            <Link href="/terminos" className="text-on-surface-variant hover:text-secondary hover:underline">
              Términos
            </Link>
            <a
              href="#repositorio"
              className="text-on-surface-variant hover:text-secondary flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-[18px]">code</span>
              <span>Repositorio [URL_REPOSITORIO]</span>
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
