import 'dotenv/config';

import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';

import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api');

  // app.enableCors({
  //   origin:
  //     process.env.FRONTEND_URL ||
  //     'http://localhost:3000',

  //   credentials: true,
  // });

 app.enableCors({
  origin: [
    'http://localhost:3000',
    'https://ecogrids.vercel.app',
  ],
  credentials: true,
});

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  app.enableShutdownHooks();

  const port = Number(process.env.PORT || 4000);

  app.enableShutdownHooks();
  
  await app.listen(port, '0.0.0.0');

  console.log(`EcoGrid API running at ${await app.getUrl()}`);
}

bootstrap();
