import { Inject, Injectable } from '@nestjs/common'
import { CACHE_MANAGER } from '@nestjs/cache-manager'
import { Cache } from 'cache-manager'
import { Logger } from 'nestjs-pino'
import { v4 as uuidv4 } from 'uuid'
import type { Response } from 'express'
import { GeminiClient } from '../gemini/gemini.client'
import { PlayerService } from '../player/player.service'
import { MatchService } from '../match/match.service'
import { CoachPromptBuilder } from './prompt.builder'
import type { AuthenticatedUser } from '../auth/types'
import type { CoachFocus } from '@vc/shared'

const COACH_CACHE_TTL = 1_800_000  // 30 min
const HISTORY_MAX = 10

interface CoachSession {
  readonly id: string
  readonly focus: CoachFocus
  readonly createdAt: string
  readonly summary: string
}

@Injectable()
export class CoachService {
  constructor(
    private readonly geminiClient: GeminiClient,
    private readonly playerService: PlayerService,
    private readonly matchService: MatchService,
    @Inject(CACHE_MANAGER) private readonly cache: Cache,
    private readonly logger: Logger,
  ) {}

  async streamCoach(
    user: AuthenticatedUser,
    focus: CoachFocus,
    matchCount: number,
    res: Response,
  ): Promise<void> {
    const cacheKey = `coach:${user.puuid}:${focus}:${matchCount}`

    // Send SSE headers
    res.setHeader('Content-Type', 'text/event-stream')
    res.setHeader('Cache-Control', 'no-cache')
    res.setHeader('Connection', 'keep-alive')
    res.flushHeaders()

    const sendEvent = (event: string, data: unknown) => {
      res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)
    }

    // Check cache first
    const cached = await this.cache.get<{ text: string; totalTokens: number }>(cacheKey)
    if (cached) {
      sendEvent('meta', { promptVersion: 'v1', cached: true })
      sendEvent('token', { text: cached.text })
      sendEvent('done', { totalTokens: cached.totalTokens, finishReason: 'stop' })
      res.end()
      return
    }

    try {
      const [profile, matches] = await Promise.all([
        this.playerService.getProfile(user),
        this.matchService.getMatchesForStats(user, matchCount, 'competitive'),
      ])

      const stats = (await this.playerService.getStats(user, matchCount, 'competitive'))

      const prompt = CoachPromptBuilder.build({
        stats,
        recentMatches: matches,
        focus,
        currentRank: profile.currentRank,
      })

      sendEvent('meta', { promptVersion: prompt.version })

      let fullText = ''
      let totalTokens = 0

      for await (const chunk of this.geminiClient.streamContent(prompt.system, prompt.userMessage)) {
        if (chunk.kind === 'token') {
          fullText += chunk.text
          sendEvent('token', { text: chunk.text })
        } else {
          totalTokens = chunk.totalTokens
          sendEvent('done', { totalTokens, finishReason: chunk.finishReason })
        }
      }

      // Cache the completed response
      await this.cache.set(cacheKey, { text: fullText, totalTokens }, COACH_CACHE_TTL)

      // Save to history
      await this.appendHistory(user.puuid, {
        id: uuidv4(),
        focus,
        createdAt: new Date().toISOString(),
        summary: fullText.slice(0, 200),
      })
    } catch (err) {
      this.logger.error({ err, puuid: user.puuid }, 'Coach stream failed')
      sendEvent('error', {
        code: 'GEMINI_ERROR',
        message: err instanceof Error ? err.message : 'Coach generation failed',
      })
    } finally {
      res.end()
    }
  }

  async getHistory(puuid: string): Promise<CoachSession[]> {
    const key = `coach:history:${puuid}`
    return (await this.cache.get<CoachSession[]>(key)) ?? []
  }

  private async appendHistory(puuid: string, session: CoachSession): Promise<void> {
    const key = `coach:history:${puuid}`
    const existing = (await this.cache.get<CoachSession[]>(key)) ?? []
    const updated = [session, ...existing].slice(0, HISTORY_MAX)
    // No expiry on history
    await this.cache.set(key, updated, 0)
  }
}
