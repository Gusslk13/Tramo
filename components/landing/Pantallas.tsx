import { Camera, Check, QrCode } from 'lucide-react';
import { mxn } from '@/lib/format';

/** Los cinco momentos del portón de ejemplo, tal como se ven en el teléfono. */
export const ETAPAS_PORTON = [
  { nombre: 'Anticipo y material', monto: 4000 },
  { nombre: 'Fabricación', monto: 5000 },
  { nombre: 'Instalación', monto: 3000 },
];

export const MOMENTOS = [
  {
    titulo: 'Mandas la cotización',
    texto: 'Escribes cuánto cuesta y en qué momentos te van a pagar. Tu cliente la abre desde WhatsApp y la acepta, sin descargar nada.',
    cobrado: 0,
    pagadas: 0,
  },
  {
    titulo: 'Te pagan el anticipo',
    texto: 'Tu cliente paga $4,000 desde la app de su banco. El dinero llega directo a tu cuenta y ya puedes comprar el material.',
    cobrado: 4000,
    pagadas: 1,
  },
  {
    titulo: 'Mandas fotos del avance',
    texto: 'Cuando terminas de fabricar, subes unas fotos. Tu cliente ve cómo va sin tener que ir al taller.',
    cobrado: 4000,
    pagadas: 1,
  },
  {
    titulo: 'Le gusta y te paga la fabricación',
    texto: 'Aprueba las fotos y paga $5,000. Si algo no está bien, te escribe qué cambiar y lo corriges antes de cobrar.',
    cobrado: 9000,
    pagadas: 2,
  },
  {
    titulo: 'Instalas y cobras lo último',
    texto: 'Con el portón puesto, te paga los $3,000 que faltan. Los dos se quedan con el registro de fotos y pagos.',
    cobrado: 12000,
    pagadas: 3,
  },
];

const encabezados = [
  { rotulo: 'Cotización', titulo: 'Portón de herrería' },
  { rotulo: 'Cobro con CoDi', titulo: 'Anticipo recibido' },
  { rotulo: 'Fotos enviadas', titulo: 'Fabricación lista' },
  { rotulo: 'Aprobado', titulo: 'Etapa 2 pagada' },
  { rotulo: 'Trabajo terminado', titulo: 'Todo cobrado' },
];

function ListaEtapas({ pagadas, enRevision }: { pagadas: number; enRevision?: number }) {
  return (
    <ul className="divide-y divide-line rounded-xl border border-line">
      {ETAPAS_PORTON.map((e, i) => {
        const pagada = i < pagadas;
        return (
          <li key={e.nombre} className="flex items-center justify-between gap-2 px-3 py-2.5">
            <span className="flex min-w-0 items-center gap-2">
              <span
                className={`grid h-5 w-5 flex-none place-items-center rounded-full text-[10px] font-bold ${
                  pagada ? 'bg-acento text-white' : 'border border-line-strong text-ink-soft'
                }`}
              >
                {pagada ? <Check className="h-3 w-3" strokeWidth={3} aria-hidden /> : i + 1}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-[12px] font-semibold text-ink">{e.nombre}</span>
                <span className={`block text-[10px] ${pagada ? 'text-acento' : 'text-ink-faint'}`}>
                  {pagada ? 'Pagada' : enRevision === i ? 'En revisión' : 'Por pagar'}
                </span>
              </span>
            </span>
            <span className="num text-[12px] font-bold text-ink">{mxn(e.monto)}</span>
          </li>
        );
      })}
    </ul>
  );
}

export function PantallaMomento({ paso }: { paso: number }) {
  const m = MOMENTOS[paso];
  const h = encabezados[paso];
  return (
    <div className="flex min-h-[500px] flex-col gap-3 px-4 pb-5 pt-12">
      <div>
        <span className="block text-[11px] font-semibold text-ink-faint">{h.rotulo}</span>
        <p className="font-display text-[20px] font-extrabold leading-tight text-ink">{h.titulo}</p>
        <p className="text-[11px] text-ink-soft">Herrería Quiroz</p>
      </div>

      <div className={`rounded-xl p-3.5 ${m.cobrado ? 'bg-acento text-white' : 'bg-cobalt text-white'}`}>
        <span className="block text-[11px] font-semibold opacity-90">{m.cobrado ? 'Cobrado' : 'Total del trabajo'}</span>
        <p className="num font-display text-[30px] font-extrabold leading-none">{mxn(m.cobrado || 12000)}</p>
        {m.cobrado > 0 && <span className="num block text-[11px] opacity-90">de {mxn(12000)}</span>}
      </div>

      {paso === 1 && (
        <div className="flex items-center gap-3 rounded-xl border border-line p-3">
          <QrCode className="h-12 w-12 flex-none text-ink" strokeWidth={1.25} aria-hidden />
          <p className="text-[11px] leading-snug text-ink-soft">Cobro CoDi de {mxn(4000)} confirmado por el banco.</p>
        </div>
      )}
      {paso === 2 && (
        <div className="grid grid-cols-3 gap-2" role="group" aria-label="Fotos del avance">
          {['bg-cobalt', 'bg-cobalt-700', 'bg-cobalt-400'].map((c) => (
            <span key={c} className={`grid aspect-square place-items-center rounded-lg ${c} text-white`}>
              <Camera className="h-5 w-5" strokeWidth={1.5} aria-hidden />
            </span>
          ))}
        </div>
      )}

      <ListaEtapas pagadas={m.pagadas} enRevision={paso === 2 ? 1 : undefined} />

      <div className="mt-auto">
        <div className="rounded-xl bg-ink py-2.5 text-center text-[12px] font-bold text-white">
          {['Aceptar cotización', 'Ver comprobante', 'Aprobar y pagar', 'Ver línea de tiempo', 'Ver historial'][paso]}
        </div>
        <p className="mt-1.5 text-center text-[10px] text-ink-faint">Ejemplo ilustrativo · Sin comisión</p>
      </div>
    </div>
  );
}
