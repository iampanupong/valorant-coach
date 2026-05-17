import { Global, Module } from '@nestjs/common'
import { CacheModule as NestCacheModule } from '@nestjs/cache-manager'

@Global()
@Module({
  imports: [
    NestCacheModule.register({
      isGlobal: true,
      ttl: 600_000, // default 10 min in ms; overridden per-call
      max: 1000,
    }),
  ],
  exports: [NestCacheModule],
})
export class CacheModule {}
