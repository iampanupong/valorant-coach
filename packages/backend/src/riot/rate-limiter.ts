import { Injectable } from '@nestjs/common'

// Conservative token bucket: 20 req/2s and 100 req/2min
// We limit to ~8 req/sec to stay safely within both windows
const MAX_TOKENS = 10
const REFILL_INTERVAL_MS = 1000 // 1 second
const TOKENS_PER_REFILL = 8

@Injectable()
export class RateLimiter {
  private tokens = MAX_TOKENS
  private lastRefillAt = Date.now()

  async consume(): Promise<void> {
    this.refill()

    if (this.tokens > 0) {
      this.tokens--
      return
    }

    // Wait until next refill
    const waitMs = REFILL_INTERVAL_MS - (Date.now() - this.lastRefillAt) + 10
    await sleep(waitMs > 0 ? waitMs : 0)
    this.refill()
    this.tokens = Math.max(this.tokens - 1, 0)
  }

  private refill(): void {
    const now = Date.now()
    const elapsed = now - this.lastRefillAt
    if (elapsed >= REFILL_INTERVAL_MS) {
      const periods = Math.floor(elapsed / REFILL_INTERVAL_MS)
      this.tokens = Math.min(MAX_TOKENS, this.tokens + periods * TOKENS_PER_REFILL)
      this.lastRefillAt = now - (elapsed % REFILL_INTERVAL_MS)
    }
  }
}

const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms))
