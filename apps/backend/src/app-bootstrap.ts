import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { CorrelationInterceptor } from './common/interceptors/correlation.interceptor';
import { ProblemDetailsFilter } from './common/filters/problem-details.filter';

/**
 * Applies shared interceptors, exception filters, security headers, CORS, and Swagger
 * across both the standalone Node server and Vercel Serverless entrypoint.
 */
export function configureNestApp(app: INestApplication) {
  app.useGlobalInterceptors(new CorrelationInterceptor());
  app.useGlobalFilters(new ProblemDetailsFilter());

  // Auth brute-force rate limiter (NFR-01)
  const authBuckets = new Map<string, { count: number; resetAt: number }>();
  app.use((req: any, res: any, next: any) => {
    const pathUrl = String(req.originalUrl || req.url || '');
    if (
      req.method === 'POST' &&
      (pathUrl.startsWith('/api/v1/auth/login') ||
        pathUrl.startsWith('/api/v1/auth/register') ||
        pathUrl.startsWith('/api/v1/auth/forgot-password'))
    ) {
      const ip = String(req.ip || req.headers['x-forwarded-for'] || 'local');
      const key = `${ip}:${pathUrl.split('?')[0]}`;
      const now = Date.now();
      const bucket = authBuckets.get(key);
      if (!bucket || bucket.resetAt < now) {
        authBuckets.set(key, { count: 1, resetAt: now + 15 * 60 * 1000 });
      } else {
        bucket.count += 1;
        if (bucket.count > 25) {
          res.setHeader('Retry-After', String(Math.ceil((bucket.resetAt - now) / 1000)));
          res.status(429).json({
            statusCode: 429,
            code: 'RATE_LIMITED',
            message: 'Too many authentication attempts. Please try again later.',
          });
          return;
        }
      }
    }
    next();
  });

  // Security Headers Middleware (TVQ-SEC-001 Section 10.5 & NFR-01)
  app.use((_req: any, res: any, next: any) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-DNS-Prefetch-Control', 'off');
    res.setHeader('X-Crypto-Agility-Profile', 'tls1.3-mlkem768-ready;aes256gcm');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; img-src 'self' data: https:; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; connect-src 'self' http://localhost:* ws://localhost:* https: wss:;",
    );
    next();
  });

  const allowedOrigins = process.env.CORS_ORIGINS
    ? process.env.CORS_ORIGINS.split(',').map((o) => o.trim()).filter(Boolean)
    : [
        'http://localhost:3000',
        'http://localhost:3001',
        'http://localhost:3002',
      ];

  app.enableCors({
    origin: allowedOrigins,
    credentials: true,
  });

  const config = new DocumentBuilder()
    .setTitle('KAVENTRA Modular Monolith API')
    .setDescription(
      'Enterprise multi-tenant project management, resource scheduling and collaboration SaaS API.',
    )
    .setVersion('1.0.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);
}
