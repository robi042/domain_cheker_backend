import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NextFunction, Request, Response } from 'express';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const httpLog = new Logger('HTTP');
  app.use((req: Request, res: Response, next: NextFunction) => {
    const start = Date.now();
    res.on('finish', () => {
      httpLog.log(
        `${req.method} ${req.originalUrl ?? req.url} ${res.statusCode} +${Date.now() - start}ms`,
      );
    });
    next();
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidUnknownValues: false,
    }),
  );
  app.enableCors({
    origin: true,
    credentials: true,
  });
  const port = +(process.env.PORT || '4000');
  await app.listen(port);
  Logger.log(`HTTP listening on ${port}`, 'Bootstrap');
}
bootstrap();
