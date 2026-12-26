import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import helmet from 'helmet';
import * as path from 'path';
import { AppModule } from './app.module';

async function bootstrap() {
  if (!process.env.SEED_MODE) {
    process.env.SEED_MODE = 'full';
  }

  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
          fontSrc: ["'self'", 'https://fonts.gstatic.com'],
          imgSrc: ["'self'", 'data:'],
          connectSrc: ["'self'"],
        },
      },
    }),
  );

  const corsOrigins = process.env.CORS_ORIGINS?.trim();
  app.enableCors({
    origin:
      !corsOrigins || corsOrigins === '*'
        ? true
        : corsOrigins.split(',').map((origin) => origin.trim()),
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-api-key'],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );

  app.use((req: { method: string; originalUrl: string }, res: { statusCode: number; on: (ev: string, cb: () => void) => void }, next: () => void) => {
    const start = Date.now();
    res.on('finish', () => {
      if (!req.originalUrl.startsWith('/styles') && !req.originalUrl.startsWith('/app.js')) {
        Logger.log(`${req.method} ${req.originalUrl} -> ${res.statusCode} (${Date.now() - start}ms)`, 'HTTP');
      }
    });
    next();
  });

  app.useStaticAssets(path.join(__dirname, '..', 'public'));

  const port = Number(process.env.PORT) || 3000;
  await app.listen(port);
  Logger.log(
    `Superliga API va Web UI ishga tushdi: http://localhost:${port} (SEED_MODE=${process.env.SEED_MODE})`,
    'Bootstrap',
  );
}

bootstrap();
