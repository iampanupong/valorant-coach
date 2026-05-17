import { Module } from '@nestjs/common'
import { RiotApiClient } from './riot.client'
import { RateLimiter } from './rate-limiter'

@Module({
  providers: [RiotApiClient, RateLimiter],
  exports: [RiotApiClient],
})
export class RiotModule {}
