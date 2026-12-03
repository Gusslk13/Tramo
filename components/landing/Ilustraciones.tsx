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

const textos = [
  'Dibujo: el hueco del portón con sus medidas',
  'Dibujo: tubos de acero comprados con el anticipo',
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
          {[0, 1, 2, 3].map((fila) =>
            Array.from({ length: 5 - fila }, (_, i) => (
              <g key={`${fila}-${i}`}>
                <circle cx={110 + fila * 23 + i * 46} cy={277 - fila * 40} r="22" fill={C.azul} />
                <circle cx={110 + fila * 23 + i * 46} cy={277 - fila * 40} r="11" fill={C.noche} />
              </g>
            )),
          )}
          <rect x="370" y="58" width="130" height="236" rx="22" fill={C.noche} />
          <rect x="379" y="72" width="112" height="208" rx="14" fill={C.blanco} />
          <Palomita x={435} y={140} />
          <text x="435" y="216" textAnchor="middle" fontSize="26" fontWeight="800" fill={C.noche}>$4,000</text>
          <text x="435" y="240" textAnchor="middle" fontSize="13" fill={C.noche}>Anticipo pagado</text>
          <path d="M300 130h50m-14 -14l14 14l-14 14" fill="none" stroke={C.turquesa} strokeWidth="8" strokeLinecap="round" />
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
