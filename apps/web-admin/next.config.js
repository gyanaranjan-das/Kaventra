const path = require('path');

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  assetPrefix: process.env.NEXT_PUBLIC_CDN_URL || undefined,
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [{ protocol: 'https', hostname: '**' }],
  },
  async rewrites() {
    const raw = (process.env.NEXT_PUBLIC_API_URL || '').trim().replace(/^["']|["']$/g, '').replace(/\/+$/, '');
    if (!raw) {
      if (process.env.NODE_ENV === 'production') return [];
      return [{ source: '/api/:path*', destination: 'http://localhost:4000/api/:path*' }];
    }
    const apiTarget = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    try {
      const parsed = new URL(apiTarget);
      if (!parsed.hostname || parsed.hostname.includes('<') || parsed.hostname.includes('>')) {
        return [];
      }
      return [
        {
          source: '/api/:path*',
          destination: `${parsed.origin}/api/:path*`,
        },
      ];
    } catch {
      return [];
    }
  },
  async headers() {
    if (process.env.NODE_ENV !== 'production') {
      return [];
    }
    return [
      {
        source: '/_next/static/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
    ];
  },
  transpilePackages: ['@tavryqo/ui', '@tavryqo/contracts', '@tavryqo/api-client'],
  webpack: (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      '@tavryqo/ui': path.resolve(__dirname, '../../packages/ui/src/index.tsx'),
      '@tavryqo/contracts': path.resolve(__dirname, '../../packages/contracts/src/index.ts'),
      '@tavryqo/api-client': path.resolve(__dirname, '../../packages/api-client/src/index.ts'),
    };
    return config;
  },
};

module.exports = nextConfig;
