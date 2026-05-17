import 'reflect-metadata'
import { NestFactory } from '@nestjs/core'
import { ValidationPipe } from '@nestjs/common'
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger'
import { Logger } from 'nestjs-pino'
import cookieParser from 'cookie-parser'
import helmet from 'helmet'
import { AppModule } from './app.module'
import { ConfigService } from './config/config.module'
import type { AppConfig } from './config/config.module'

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true })

  // Use pino logger for all NestJS internal logs
  app.useLogger(app.get(Logger))

  const config = app.get<ConfigService<AppConfig, true>>(ConfigService)
  const port = config.get('PORT', { infer: true })
  const corsOrigin = config.get('CORS_ORIGIN', { infer: true })

  // Security middlewares
  app.use(helmet())
  app.use(cookieParser())

  // CORS: allow only trusted frontend origin with credentials
  app.enableCors({
    origin: corsOrigin,
    credentials: true,
    methods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Accept'],
  })

  // Global validation: whitelist mode strips unknown properties
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: false },
    }),
  )

  // API prefix
  app.setGlobalPrefix('api/v1')

  // Swagger docs
  const swaggerConfig = new DocumentBuilder()
    .setTitle('Valorant AI Coach API')
    .setDescription('Stats + AI coaching for Valorant players')
    .setVersion('1.0')
    .addCookieAuth('vc_session')
    .build()
  const document = SwaggerModule.createDocument(app, swaggerConfig)
  SwaggerModule.setup('api/docs', app, document)

  await app.listen(port)
  const logger = app.get(Logger)
  logger.log(`Backend listening on port ${port}`)
}

void bootstrap()
