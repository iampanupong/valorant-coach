import { Global, Module } from '@nestjs/common'
import { ConfigModule as NestConfigModule, ConfigService } from '@nestjs/config'
import { envSchema, type AppConfig } from './env.schema'

@Global()
@Module({
  imports: [
    NestConfigModule.forRoot({
      isGlobal: true,
      validate: (config: Record<string, unknown>) => {
        const result = envSchema.safeParse(config)
        if (!result.success) {
          const errors = result.error.errors
            .map(e => `  ${e.path.join('.')}: ${e.message}`)
            .join('\n')
          throw new Error(`Environment validation failed:\n${errors}`)
        }
        return result.data
      },
    }),
  ],
  exports: [NestConfigModule],
})
export class ConfigModule {}

export { ConfigService, type AppConfig }
