/** Dibujos del portón en cada momento del trabajo. Colores: talavera, turquesa y sus tintes. */

const C = {
  azul: '#1D3BC1',
  noche: '#0C1A5C',
  azulClaro: '#A9B6F2',
  azulFondo: '#EEF1FD',
  turquesa: '#08786F',
  turquesaClaro: '#4FD1C5',
  turquesaFondo: '#E2F5F2',
  blanco: '#FFFFFF',
  piel: '#C98B63',
};

function Porton({ x, y, barras = 11 }: { x: number; y: number; barras?: number }) {
  return (
    <g>
      <rect x={x} y={y} width="220" height="150" fill="none" stroke={C.noche} strokeWidth="9" />
      {Array.from({ length: barras }, (_, i) => (
        <path key={i} d={`M${x + 20 + i * 18} ${y}v150`} stroke={C.azul} strokeWidth="6" />
      ))}
      <path d={`M${x} ${y + 52}h220`} stroke={C.noche} strokeWidth="6" />
    </g>
  );
}

function Casa() {
  return (
    <g>
      <rect x="40" y="60" width="480" height="240" fill={C.azul} />
      <rect x="40" y="46" width="480" height="18" fill={C.noche} />
      <rect x="152" y="130" width="236" height="170" fill={C.blanco} />
      {[72, 432].map((x) => (
        <g key={x}>
          <rect x={x} y="110" width="56" height="62" fill={C.turquesaClaro} />
          <path d={`M${x + 28} 110v62M${x} 141h56`} stroke={C.noche} strokeWidth="4" />
        </g>
      ))}
      {/* Maceta */}
      <path d="M78 268h38l-5 32H83z" fill={C.noche} />
      <path d="M97 268c-30-6-32-36-30-44 20 2 32 20 30 44zm0 0c28-8 32-34 30-46-20 4-32 22-30 46z" fill={C.turquesa} />
    </g>
  );
}

function Foto({ x, y, giro }: { x: number; y: number; giro: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${giro})`}>
      <rect width="96" height="84" rx="6" fill={C.blanco} stroke={C.noche} strokeWidth="3" />
      <rect x="8" y="8" width="80" height="56" fill={C.azulFondo} />
      <path d="M22 18h52v40H22zM35 18v40M48 18v40M61 18v40" fill="none" stroke={C.azul} strokeWidth="3" />
    </g>
  );
}

function Palomita({ x, y, r = 34 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={C.turquesa} stroke={C.blanco} strokeWidth="6" />
      <path d={`M${x - r / 2.4} ${y}l${r / 3.4} ${r / 3.4}l${r / 1.8} -${r / 1.7}`} fill="none" stroke={C.blanco} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

function Etiqueta({ x, y, texto, fondo = C.turquesa }: { x: number; y: number; texto: string; fondo?: string }) {
  const ancho = texto.length * 10.5 + 30;
  return (
    <g>
      <rect x={x} y={y} width={ancho} height="38" rx="8" fill={fondo} />
      <text x={x + ancho / 2} y={y + 25} textAnchor="middle" fill={C.blanco} fontSize="17" fontWeight="700">
        {texto}
      </text>
    </g>
  );
}

function Persona({ x, ropa }: { x: number; ropa: string }) {
  return (
    <g>
      <path d={`M${x - 12} 258v40M${x + 12} 258v40`} stroke={C.noche} strokeWidth="16" strokeLinecap="round" />
      <path d={`M${x - 30} 262v-52a30 30 0 0 1 60 0v52z`} fill={ropa} />
      <circle cx={x} cy="154" r="25" fill={C.piel} />
      <path d={`M${x - 25} 152a25 25 0 0 1 50 0c-14 -10 -36 -10 -50 0z`} fill={C.noche} />
    </g>
  );
}

function Billete({ x, y, giro }: { x: number; y: number; giro: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${giro})`}>
      <rect width="52" height="30" rx="5" fill={C.turquesaClaro} stroke={C.turquesa} strokeWidth="3" />
      <circle cx="26" cy="15" r="7" fill={C.turquesa} />
    </g>
  );
}

/** Fachada detrás del celular de la portada, con el mismo trazo que las escenas. */
export function FondoCasa({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 520 660" preserveAspectRatio="xMidYMax slice" className={className} aria-hidden>
      <rect width="520" height="660" fill={C.azulFondo} />
      <circle cx="462" cy="130" r="28" fill={C.turquesaClaro} />
      <path d="M30 146h70a18 18 0 0 0 0-36a28 28 0 0 0-52-6a22 22 0 0 0-18 42z" fill={C.blanco} />
      <rect y="186" width="520" height="434" fill={C.azul} />
      <rect y="170" width="520" height="20" fill={C.noche} />
      {[28, 424].map((x) => (
        <g key={x}>
          <rect x={x} y="214" width="68" height="86" fill={C.turquesaClaro} />
          <path d={`M${x + 34} 214v86M${x} 257h68`} stroke={C.noche} strokeWidth="5" />
          <rect x={x - 8} y="300" width="84" height="10" fill={C.noche} />
        </g>
      ))}
      {/* Portón instalado */}
      <g stroke={C.azulClaro} fill="none">
        <path d="M372 620V420h160" strokeWidth="9" />
        <path d="M398 420v200M424 420v200M450 420v200M476 420v200M502 420v200M372 486h160" strokeWidth="6" />
      </g>
      {/* Maceta */}
      <path d="M34 560h70l-9 60H43z" fill={C.noche} />
      <path d="M69 560c-54-10-58-66-54-84 38 4 58 38 54 84zm0 0c50-14 58-62 54-84-38 8-60 38-54 84z" fill={C.turquesa} />
      <path d="M69 560c-18-40-8-88 2-102 18 24 18 70-2 102z" fill={C.turquesaClaro} />
      <rect y="620" width="520" height="40" fill={C.azulClaro} />
    </svg>
  );
}

const textos = [
  'Dibujo: el hueco del portón con sus medidas',
  'Dibujo: el cliente le paga $4,000 de anticipo al herrero antes de que el portón exista',
  'Dibujo: el portón en fabricación y fotos del avance',
  'Dibujo: el portón terminado y aprobado',
  'Dibujo: el portón instalado en la casa',
];

export function Escena({ paso, className = '' }: { paso: number; className?: string }) {
  return (
    <svg viewBox="0 0 560 330" className={`w-full rounded-2xl ${className}`} role="img" aria-label={textos[paso]}>
      <rect width="560" height="330" fill={paso % 2 ? C.turquesaFondo : C.azulFondo} />
      <rect y="300" width="560" height="30" fill={C.azulClaro} />

      {paso === 0 && (
        <>
          <Casa />
          <path d="M152 108h236M152 98v20M388 98v20" stroke={C.blanco} strokeWidth="4" />
          <Etiqueta x={236} y={88} texto="3.5 m" fondo={C.noche} />
          <rect x="196" y="160" width="150" height="112" rx="10" fill={C.blanco} stroke={C.noche} strokeWidth="4" />
          <path d="M214 188h96M214 210h112M214 232h74" stroke={C.azulClaro} strokeWidth="9" strokeLinecap="round" />
          <Etiqueta x={300} y={246} texto="$12,000" fondo={C.turquesa} />
        </>
      )}

      {paso === 1 && (
        <>
          {/* De los tres pagos, solo el primero está hecho */}
          {['Anticipo ✓', 'Avance', 'Entrega'].map((nombre, i) => (
            <g key={nombre}>
              <rect x={40 + i * 164} y="22" width="152" height="36" rx="10" fill={i ? C.blanco : C.turquesa} />
              <text x={116 + i * 164} y="46" textAnchor="middle" fontSize="16" fontWeight="700" fill={i ? C.noche : C.blanco}>
                {nombre}
              </text>
            </g>
          ))}

          {/* El portón todavía no existe */}
          <g fill="none" stroke={C.azul} strokeWidth="4" strokeDasharray="9 8" opacity="0.6">
            <path d="M192 298V196h176v102M236 196v102M280 196v102M324 196v102" />
          </g>
          <rect x="214" y="232" width="132" height="30" rx="8" fill={C.blanco} />
          <text x="280" y="252" textAnchor="middle" fontSize="14" fontWeight="700" fill={C.azul}>Aún por hacer</text>

          {/* El dinero pasa del cliente al herrero */}
          <path d="M138 182C180 78 380 78 420 176" fill="none" stroke={C.turquesa} strokeWidth="6" strokeLinecap="round" strokeDasharray="2 14" />
          <path d="M401 164l20 15l7 -24" fill="none" stroke={C.turquesa} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          <Billete x={146} y={112} giro={-24} />
          <Billete x={360} y={92} giro={18} />
          <rect x="213" y="86" width="134" height="52" rx="12" fill={C.turquesa} stroke={C.blanco} strokeWidth="5" />
          <text x="280" y="121" textAnchor="middle" fontSize="27" fontWeight="800" fill={C.blanco}>$4,000</text>

          {/* Cliente, con su celular */}
          <Persona x={92} ropa={C.turquesa} />
          <path d="M104 214l32 -18" stroke={C.piel} strokeWidth="13" strokeLinecap="round" />
          <rect x="128" y="168" width="22" height="38" rx="5" fill={C.noche} />

          {/* Herrero, con careta levantada y mandil */}
          <Persona x={468} ropa={C.azul} />
          <path d="M456 214l-32 -18" stroke={C.piel} strokeWidth="13" strokeLinecap="round" />
          <path d="M440 152a28 28 0 0 1 56 0z" fill={C.noche} />
          <rect x="454" y="132" width="28" height="9" rx="3" fill={C.turquesaClaro} />
          <path d="M450 212h36l6 60h-48z" fill={C.noche} />
        </>
      )}

      {paso === 2 && (
        <>
          <Porton x={70} y={104} barras={7} />
          <path d="M86 254l-22 46M86 254l22 46M274 254l-22 46M274 254l22 46" stroke={C.noche} strokeWidth="9" strokeLinecap="round" />
          <g stroke={C.turquesa} strokeWidth="5" strokeLinecap="round">
            <path d="M216 100l8-26M232 108l24-16M238 124l28 2M204 96l-8-22" />
          </g>
          <Foto x={362} y={44} giro={7} />
          <Foto x={400} y={150} giro={-8} />
          <Etiqueta x={330} y={252} texto="2 fotos enviadas" fondo={C.noche} />
        </>
      )}

      {paso === 3 && (
        <>
          <Porton x={170} y={120} />
          <Palomita x={390} y={120} r={44} />
          <Etiqueta x={32} y={50} texto="Se ve muy bien" fondo={C.noche} />
          <path d="M70 88v20l22-20z" fill={C.noche} />
          <Etiqueta x={386} y={238} texto="+ $5,000" />
        </>
      )}

      {paso === 4 && (
        <>
          <Casa />
          <g transform="translate(160 144)">
            <Porton x={0} y={0} />
          </g>
          <path d="M140 298h260" stroke={C.noche} strokeWidth="6" />
          <Palomita x={398} y={134} />
          <Etiqueta x={196} y={86} texto="$12,000 cobrados" />
        </>
      )}
    </svg>
  );
}
