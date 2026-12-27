
import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger, VersioningType } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as compression from 'compression';
import helmet from 'helmet';
import { AppModule } from './app.module';

async function bootstrap() {
  const logger = new Logger('NotificationService');

  const app = await NestFactory.create(AppModule, {
    logger: ['error', 'warn', 'log'],
  });

  const configService = app.get(ConfigService);

  // Render provides PORT automatically
  const port = Number(
    process.env.PORT ||
    configService.get('port') ||
    3004
  );

  app.use(helmet());
  app.use(compression());

  app.enableCors({
    origin: process.env.FRONTEND_URL || '*',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: process.env.FRONTEND_URL ? true : false,
  });

  app.setGlobalPrefix('api');
  app.enableVersioning({
    type: VersioningType.URI,
  });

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

  // Load Swagger only when explicitly enabled
  if (process.env.ENABLE_SWAGGER === 'true') {
    const { SwaggerModule, DocumentBuilder } =
      await import('@nestjs/swagger');

    const swaggerConfig = new DocumentBuilder()
      .setTitle('Notification Service API')
      .setDescription('Servora Notification Microservice')
      .setVersion('1.0')
      .addBearerAuth()
      .build();

    const document = SwaggerModule.createDocument(
      app,
      swaggerConfig,
    );

    SwaggerModule.setup('api/docs', app, document);
  }

  await app.listen(port, '0.0.0.0');

  logger.log(`Notification Service running on port ${port}`);
}

bootstrap().catch((error) => {
  console.error('Application startup failed:', error);
  process.exit(1);
});