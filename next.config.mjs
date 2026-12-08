import { execSync } from 'node:child_process';
import withSerwistInit from '@serwist/next';

// La página offline se guarda al instalar el service worker; su versión es el commit desplegado.
const revision =
  process.env.VERCEL_GIT_COMMIT_SHA ||
  (() => {
    try {
      return execSync('git rev-parse HEAD').toString().trim();
    } catch {
      return String(Date.now());
    }
  })();

const withSerwist = withSerwistInit({
  swSrc: 'app/sw.ts',
  swDest: 'public/sw.js',
  additionalPrecacheEntries: [{ url: '/offline.html', revision }],
  // Lo registra components/pwa/ActualizacionPwa.tsx, para poder avisar de versiones nuevas.
  register: false,
  disable: process.env.NODE_ENV !== 'production',
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Rutas de versiones anteriores
  async redirects() {
    return [
      { source: '/app', destination: '/especialista/panel', permanent: false },
      { source: '/demo/:version(nuevo|activo)', destination: '/demo', permanent: false },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
};

export default withSerwist(nextConfig);
