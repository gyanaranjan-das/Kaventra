const path = require('path');

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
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
