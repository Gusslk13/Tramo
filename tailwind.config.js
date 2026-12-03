/** @type {import('tailwindcss').Config} */
/*
 * Tramo · sistema de diseño "Talavera de día"
 * Dos colores fuertes (azul talavera y turquesa), neutros fríos y cuatro
 * colores de estado. Los nombres antiguos (primary, surface, outline…) se
 * conservan y apuntan a esta paleta para no romper las pantallas existentes.
 */
const cobalt = {
  50: '#E8EDFB',
  100: '#D3DCF6',
  300: '#A6B6E8',
  400: '#5F7BD0',
  DEFAULT: '#1F3FA0',
  700: '#17307C',
  900: '#0F2056',
};
/* Turquesa de talavera: el acento. */
const acento = { 50: '#DCF1F0', 300: '#5CC4BE', DEFAULT: '#0B7A75', 700: '#075652' };

module.exports = {
  // Los estilos hover solo aplican con mouse: en teléfono no se quedan "pegados".
  future: { hoverOnlyWhenSupported: true },
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        /* ── Marca ── */
        cobalt,
        acento,
        cantera: { DEFAULT: '#EFE5DE', 700: '#7A6458' },
        /* ── Neutros ── */
        ink: { DEFAULT: '#13172B', soft: '#4B5168', faint: '#6B7188' },
        line: { DEFAULT: '#E6DED3', strong: '#CFC5B8' },
        canvas: '#F6F1EA',
        paper: '#FFFFFF',
        /* ── Estados: texto sobre fondo, ambos con contraste AA ── */
        estado: {
          pendiente: { DEFAULT: '#4B5168', bg: '#EFE8DE', dot: '#9AA0B5' },
          revision: { DEFAULT: '#A63F12', bg: '#FDE9DF', dot: '#E0794B' },
          pagado: { DEFAULT: '#0D6040', bg: '#DDF3E8', dot: '#16A36B' },
          cancelado: { DEFAULT: '#8A2A2A', bg: '#F6E3E3', dot: '#C25757' },
        },

        /* ── Alias heredados (pantallas v1) ── */
        primary: cobalt.DEFAULT,
        'on-primary': '#FFFFFF',
        'primary-container': cobalt[50],
        'on-primary-container': cobalt[700],
        secondary: '#13172B',
        'on-secondary': '#FFFFFF',
        'secondary-container': cobalt[50],
        'on-secondary-container': '#13172B',
        surface: '#F6F1EA',
        'surface-container-low': '#EFE8DE',
        'surface-container': '#FFFFFF',
        'surface-container-high': '#E6DED3',
        'on-surface': '#13172B',
        'on-surface-variant': '#4B5168',
        outline: '#BDB3A5',
        'outline-variant': '#E6DED3',
        warning: '#A63F12',
        'on-warning': '#FFFFFF',
        'warning-container': '#FDE9DF',
        'on-warning-container': '#7A2E0C',
        success: '#0D6040',
        'on-success': '#FFFFFF',
        'success-container': '#DDF3E8',
        'on-success-container': '#0B4B33',
        error: '#B3261E',
        'on-error': '#FFFFFF',
        'error-container': '#F6E3E3',
        'on-error-container': '#8A2A2A',
      },
      borderRadius: {
        sm: '6px',
        DEFAULT: '10px',
        md: '12px',
        lg: '16px',
        xl: '20px',
        '2xl': '24px',
        arco: '9999px 9999px 14px 14px',
        full: '9999px',
      },
      spacing: {
        'gutter-xs': '4px',
        'gutter-sm': '8px',
        'gutter-md': '16px',
        'gutter-lg': '24px',
        'gutter-xl': '32px',
        section: '40px',
        'page-margin': '20px',
        13: '3.25rem',
        18: '4.5rem',
      },
      boxShadow: {
        /* Todas con desplazamiento y desenfoque: ninguna sombra dura */
        suave: '0 1px 2px rgba(19,23,43,.06), 0 4px 14px -4px rgba(19,23,43,.10)',
        elevada: '0 2px 4px rgba(19,23,43,.06), 0 18px 40px -12px rgba(19,23,43,.20)',
        hoja: '0 -10px 40px -12px rgba(19,23,43,.30)',
        cobalto: '0 6px 16px -6px rgba(31,63,160,.55)',
      },
      fontFamily: {
        display: ['var(--font-display)', '"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        headline: ['var(--font-display)', '"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        title: ['var(--font-display)', '"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        body: ['var(--font-body)', '"Hanken Grotesk"', 'system-ui', 'sans-serif'],
        label: ['var(--font-body)', '"Hanken Grotesk"', 'system-ui', 'sans-serif'],
        sans: ['var(--font-body)', '"Hanken Grotesk"', 'system-ui', 'sans-serif'],
        mono: ['ui-monospace', '"SFMono-Regular"', 'Menlo', 'Consolas', 'monospace'],
      },
      fontSize: {
        /* Escala tipográfica (razón ≈1.2) */
        'display-xl': ['56px', { lineHeight: '58px', letterSpacing: '-0.03em', fontWeight: '800' }],
        'display-lg': ['44px', { lineHeight: '46px', letterSpacing: '-0.025em', fontWeight: '800' }],
        'display-lg-mobile': ['32px', { lineHeight: '34px', letterSpacing: '-0.02em', fontWeight: '800' }],
        'headline-lg': ['28px', { lineHeight: '32px', letterSpacing: '-0.015em', fontWeight: '700' }],
        'headline-md': ['24px', { lineHeight: '28px', letterSpacing: '-0.015em', fontWeight: '700' }],
        'headline-sm': ['20px', { lineHeight: '24px', letterSpacing: '-0.01em', fontWeight: '700' }],
        'title-lg': ['18px', { lineHeight: '24px', letterSpacing: '-0.005em', fontWeight: '700' }],
        'title-md': ['16px', { lineHeight: '22px', letterSpacing: '0', fontWeight: '600' }],
        'body-lg': ['17px', { lineHeight: '26px', letterSpacing: '0', fontWeight: '400' }],
        'body-md': ['15px', { lineHeight: '22px', letterSpacing: '0', fontWeight: '400' }],
        'body-sm': ['14px', { lineHeight: '20px', letterSpacing: '0', fontWeight: '400' }],
        'label-lg': ['15px', { lineHeight: '20px', letterSpacing: '0', fontWeight: '600' }],
        'label-md': ['13.5px', { lineHeight: '18px', letterSpacing: '0.005em', fontWeight: '600' }],
        'label-sm': ['12.5px', { lineHeight: '16px', letterSpacing: '0.01em', fontWeight: '600' }],
        'label-xs': ['12px', { lineHeight: '16px', letterSpacing: '0.01em', fontWeight: '600' }],
        'mono-md': ['13px', { lineHeight: '18px', letterSpacing: '0', fontWeight: '500' }],
      },
      maxWidth: { pagina: '1180px' },
      transitionDuration: {
        'state-change': '150ms',
        'surface-enter': '240ms',
        'surface-exit': '160ms',
      },
      transitionTimingFunction: {
        'state-change': 'cubic-bezier(.2,0,0,1)',
        'surface-enter': 'cubic-bezier(.2,0,0,1)',
        'surface-exit': 'cubic-bezier(.3,0,1,1)',
      },
      keyframes: {
        shimmer: { '100%': { transform: 'translateX(100%)' } },
        ping_suave: {
          '0%': { boxShadow: '0 0 0 0 rgba(22,163,107,.5)' },
          '70%,100%': { boxShadow: '0 0 0 8px rgba(22,163,107,0)' },
        },
        hoja_sube: { from: { transform: 'translateY(24px)', opacity: '0' }, to: { transform: 'none', opacity: '1' } },
        aparece: { from: { opacity: '0' }, to: { opacity: '1' } },
        pop: {
          '0%': { transform: 'scale(.6)', opacity: '0' },
          '60%': { transform: 'scale(1.08)', opacity: '1' },
          '100%': { transform: 'scale(1)' },
        },
        trazo: { to: { strokeDashoffset: '0' } },
        anillo: {
          '0%': { transform: 'scale(.8)', opacity: '.5' },
          '100%': { transform: 'scale(1.6)', opacity: '0' },
        },
      },
      animation: {
        shimmer: 'shimmer 1.4s infinite',
        'ping-suave': 'ping_suave 2.4s cubic-bezier(.2,0,0,1) infinite',
        'hoja-sube': 'hoja_sube 240ms cubic-bezier(.2,0,0,1) both',
        aparece: 'aparece 200ms cubic-bezier(.2,0,0,1) both',
        pop: 'pop 420ms cubic-bezier(.2,0,0,1) both',
        trazo: 'trazo 380ms 200ms cubic-bezier(.2,0,0,1) forwards',
        anillo: 'anillo 900ms 150ms cubic-bezier(.2,0,0,1) both',
      },
    },
  },
  plugins: [],
};
