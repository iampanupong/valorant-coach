import { Inject, Injectable } from '@nestjs/common'
import { CACHE_MANAGER } from '@nestjs/cache-manager'
import { Cache } from 'cache-manager'
import type { PlayerProfile, PlayerStats, Rank, MatchSummary } from '@vc/shared'
import { MatchService } from '../match/match.service'
import { MatchAggregator } from '../match/match.aggregator'
import type { AuthenticatedUser } from '../auth/types'
import type { MatchMode } from '../match/dto/match-query.dto'

const PROFILE_TTL = 3_600_000  // 60 min
const STATS_TTL = 600_000      // 10 min

@Injectable()
export class PlayerService {
  constructor(
    private readonly matchService: MatchService,
    @Inject(CACHE_MANAGER) private readonly cache: Cache,
  ) {}

  async getProfile(user: AuthenticatedUser): Promise<PlayerProfile> {
    const key = `profile:${user.puuid}`
    const cached = await this.cache.get<PlayerProfile>(key)
    if (cached) return cached

    // Derive rank from most recent competitive match
    const recentMatches = await this.matchService.getMatchesForStats(user, 10, 'competitive')
    const currentRank = extractRankFromMatches(recentMatches)

    const profile: PlayerProfile = {
      gameName: user.gameName,
      tagLine: user.tagLine,
      region: user.region,
      accountLevel: 0, // account level requires a separate API call not available on dev key
      currentRank,
      peakRank: null,
      lastUpdated: new Date().toISOString(),
    }

    await this.cache.set(key, profile, PROFILE_TTL)
    return profile
  }

  async getStats(
    user: AuthenticatedUser,
    count: number,
    mode: MatchMode,
  ): Promise<PlayerStats> {
    const key = `stats:${user.puuid}:${mode}:${count}`
    const cached = await this.cache.get<PlayerStats>(key)
    if (cached) return cached

    const matches = await this.matchService.getMatchesForStats(user, count, mode)
    const stats = MatchAggregator.compute(matches)

    await this.cache.set(key, stats, STATS_TTL)
    return stats
  }
}

function extractRankFromMatches(_matches: MatchSummary[]): Rank {
  // Rank is not available in MatchSummary v1 — match-v1 competitiveTier is in the raw RiotMatchDto
  // but not propagated through the mapper yet. Return UNRANKED as safe default.
  // See BACKEND.md § Deviations for details.
  return { tier: 'UNRANKED', division: null, rr: 0 }
}
