/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@tavryqo/ui', '@tavryqo/contracts'],
};

module.exports = nextConfig;
