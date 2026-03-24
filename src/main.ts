import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { ValidationException } from './common/exceptions';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const cfg = app.get(ConfigService);

  const port = cfg.get<number>('app.port') ?? 3000;
  const globalPrefix = cfg.get<string>('app.globalPrefix') ?? 'api/v1';
  const corsEnabled = String(cfg.get('cors.enabled')) === 'true';
  const corsOrigin = cfg.get<string>('cors.origin') ?? '*';

  app.setGlobalPrefix(globalPrefix);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      exceptionFactory: (errors) => new ValidationException(errors),
    }),
  );

  if (corsEnabled) {
    app.enableCors({ origin: corsOrigin });
  }

  const swaggerEnabled = String(cfg.get('swagger.enabled')) !== 'false';

  if (swaggerEnabled) {
    const swaggerConfig = new DocumentBuilder()
      .setTitle(cfg.get<string>('swagger.title') ?? 'data-game-api')
      .setDescription(cfg.get<string>('swagger.description') ?? '')
      .setVersion(cfg.get<string>('swagger.version') ?? '1.0')
      .addApiKey(
        { type: 'apiKey', in: 'header', name: 'x-api-key', description: 'API key de acceso al sistema' },
        'x-api-key',
      )
      .build();

    const document = SwaggerModule.createDocument(app, swaggerConfig);
    const swaggerPath = cfg.get<string>('swagger.path') ?? 'docs';
    SwaggerModule.setup(swaggerPath, app, document, {
      swaggerOptions: { persistAuthorization: true },
    });
  }

  await app.listen(port);
}
bootstrap();
