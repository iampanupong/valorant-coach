import { Inject, Injectable } from '@nestjs/common'
import { CACHE_MANAGER } from '@nestjs/cache-manager'
import { Cache } from 'cache-manager'
import { Logger } from 'nestjs-pino'
import { RiotApiClient } from '../riot/riot.client'
import { MatchMapper } from './match.mapper'
import type { AuthenticatedUser } from '../auth/types'
import type { MatchSummary, MatchId } from '@vc/shared'
import type { MatchMode } from './dto/match-query.dto'
import { NotFoundError } from '../common/errors'

const QUEUE_MAP: Record<MatchMode, string | undefined> = {
  competitive: 'competitive',
  unrated: 'unrated',
  all: undefined,
}

// Match detail cache: permanent (immutable after game ends)
const MATCH_DETAIL_TTL = 0 // 0 = no expiry in cache-manager v5

// Match list cache: 5 minutes
const MATCH_LIST_TTL = 300_000

@Injectable()
export class MatchService {
  constructor(
    private readonly riotClient: RiotApiClient,
    @Inject(CACHE_MANAGER) private readonly cache: Cache,
    private readonly logger: Logger,
  ) {}

  async getMatches(
    user: AuthenticatedUser,
    opts: { cursor?: string; limit: number; mode: MatchMode },
  ): Promise<{ matches: MatchSummary[]; nextCursor: string | null }> {
    const listKey = `matchlist:${user.puuid}:${opts.mode}`
    let matchIds = await this.cache.get<string[]>(listKey)

    if (!matchIds) {
      const queue = QUEUE_MAP[opts.mode]
      const dto = await this.riotClient.getMatchlist(user.puuid, user.region, queue, 100)
      matchIds = dto.history.map(e => e.matchId)
      await this.cache.set(listKey, matchIds, MATCH_LIST_TTL)
    }

    // Cursor-based pagination: find the cursor and slice after it
    let start = 0
    if (opts.cursor) {
      const idx = matchIds.indexOf(opts.cursor)
      start = idx === -1 ? 0 : idx + 1
    }

    const page = matchIds.slice(start, start + opts.limit)
    const nextCursorId = matchIds[start + opts.limit] ?? null

    const matches = await Promise.all(
      page.map(id => this.getMatchDetail(id as MatchId, user)),
    )

    return {
      matches: matches.filter((m): m is MatchSummary => m !== null),
      nextCursor: nextCursorId,
    }
  }

  async getMatchDetail(
    matchId: MatchId,
    user: AuthenticatedUser,
  ): Promise<MatchSummary | null> {
    const key = `match:${matchId}:${user.puuid}`
    const cached = await this.cache.get<MatchSummary>(key)
    if (cached) return cached

    try {
      const dto = await this.riotClient.getMatch(matchId, user.region)
      const summary = MatchMapper.toDomain(dto, user.puuid)
      await this.cache.set(key, summary, MATCH_DETAIL_TTL)
      return summary
    } catch (err) {
      this.logger.warn({ matchId, err }, 'Failed to fetch match detail')
      return null
    }
  }

  async getMatchById(matchId: MatchId, user: AuthenticatedUser): Promise<MatchSummary> {
    const result = await this.getMatchDetail(matchId, user)
    if (!result) {
      throw new NotFoundError(`Match ${matchId} not found`)
    }
    return result
  }

  async getMatchesForStats(
    user: AuthenticatedUser,
    count: number,
    mode: MatchMode,
  ): Promise<MatchSummary[]> {
    const { matches } = await this.getMatches(user, {
      limit: count,
      mode,
    })
    return matches
  }
}
