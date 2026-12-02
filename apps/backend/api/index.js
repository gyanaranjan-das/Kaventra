require('reflect-metadata');
const path = require('path');

// Ensure @tavryqo/* workspace path aliases resolve inside Vercel's serverless bundle
process.env.TS_NODE_PROJECT = path.resolve(__dirname, '../tsconfig.json');
require('tsconfig-paths/register');

const { NestFactory } = require('@nestjs/core');
const { AppModule } = require('../dist/apps/backend/src/app.module');
const { configureNestApp } = require('../dist/apps/backend/src/app-bootstrap');

let cachedHandler = null;

async function getHandler() {
  if (!cachedHandler) {
    cachedHandler = (async () => {
      const app = await NestFactory.create(AppModule, { logger: ['error', 'warn'] });
      configureNestApp(app);
      await app.init();
      return app.getHttpAdapter().getInstance();
    })();
  }
  return cachedHandler;
}

module.exports = async function handler(req, res) {
  const expressApp = await getHandler();
  return expressApp(req, res);
};
