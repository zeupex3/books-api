import { NestFactory } from '@nestjs/core';
import { VersioningType } from '@nestjs/common';
import { AppModule } from './app.module.js';
import { z
  
 } from 'zod/mini';
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  z.config(z.locales.th());

  app.enableVersioning({
    type: VersioningType.URI,
  });

  await app.listen(3000);
}
bootstrap();
