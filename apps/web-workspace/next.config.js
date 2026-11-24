/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@tavryqo/ui', '@tavryqo/contracts', '@tavryqo/api-client'],
};

module.exports = nextConfig;
