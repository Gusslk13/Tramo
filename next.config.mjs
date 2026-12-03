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

export default nextConfig;
