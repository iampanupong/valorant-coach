import { Module } from '@nestjs/common'
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core'
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler'
import { LoggerModule } from 'nestjs-pino'
import { ConfigModule, ConfigService, type AppConfig } from './config/config.module'
import { CacheModule } from './cache/cache.module'
import { RiotModule } from './riot/riot.module'
import { GeminiModule } from './gemini/gemini.module'
import { AuthModule } from './auth/auth.module'
import { PlayerModule } from './player/player.module'
import { MatchModule } from './match/match.module'
import { CoachModule } from './coach/coach.module'
import { HealthModule } from './health/health.module'
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard'
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter'
import { LoggingInterceptor } from './common/interceptors/logging.interceptor'

@Module({
  imports: [
    ConfigModule,
    LoggerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService<AppConfig, true>) => {
        const isDev = config.get('NODE_ENV', { infer: true }) !== 'production'
        return {
          pinoHttp: {
            level: isDev ? 'debug' : 'info',
            transport: isDev ? { target: 'pino-pretty' } : undefined,
            redact: [
              'req.headers.cookie',
              'req.headers.authorization',
              '*.access_token',
              '*.refresh_token',
              '*.id_token',
              '*.code_verifier',
            ],
          },
        }
      },
    }),
    ThrottlerModule.forRoot([
      { name: 'default', ttl: 60_000, limit: 30 },
    ]),
    CacheModule,
    RiotModule,
    GeminiModule,
    AuthModule,
    PlayerModule,
    MatchModule,
    CoachModule,
    HealthModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_FILTER, useClass: AllExceptionsFilter },
    { provide: APP_INTERCEPTOR, useClass: LoggingInterceptor },
  ],
})
export class AppModule {}
