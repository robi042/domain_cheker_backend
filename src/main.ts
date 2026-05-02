import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidUnknownValues: false,
    }),
  );
  const origin = process.env.CORS_ORIGIN || 'http://localhost:3000';
  app.enableCors({
    origin: origin.split(',').map((s) => s.trim()),
    credentials: true,
  });
  const port = +(process.env.PORT || '4000');
  await app.listen(port);
  Logger.log(`HTTP listening on ${port}`, 'Bootstrap');
}
bootstrap();
