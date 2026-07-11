import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

import { AppModule } from './app.module';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,

      forbidNonWhitelisted: true,

      transform: true,

      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  const config = new DocumentBuilder()

    .setTitle('Property Booking API')

    .setDescription(
      'Property booking platform API. Includes property management, room management, booking transaction, coupon discount, and payment flow.',
    )

    .setVersion('1.0')

    .addTag('Properties')

    .addTag('Rooms')

    .addTag('Bookings')

    .addTag('Coupons')

    .addTag('Payments')

    .build();

  const document = SwaggerModule.createDocument(app, config);

  SwaggerModule.setup('api', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  });

  await app.listen(Number(process.env.APP_PORT ?? 3000));
}

bootstrap().catch((error: unknown) => {
  console.error(error);

  process.exit(1);
});
