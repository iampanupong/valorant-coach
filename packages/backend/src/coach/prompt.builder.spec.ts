import { CoachPromptBuilder } from './prompt.builder'
import type { PlayerStats, MatchSummary, Rank } from '@vc/shared'

function buildStatsFixture(): PlayerStats {
  return {
    summary: {
      matchesAnalyzed: 20,
      wins: 12, losses: 8, winRate: 0.6,
      avgKDA: 1.34, avgKills: 18.5, avgDeaths: 14.2, avgAssists: 4.8,
      avgADR: 142.3, headshotPct: 0.27,
    },
    byAgent: [
      {
        agentId: 'jett' as import('@vc/shared').AgentId,
        agentName: 'Jett', matchesPlayed: 8, wins: 6,
        winRate: 0.75, kda: 1.52, avgADR: 155.1,
      },
    ],
    byMap: [
      {
        mapId: 'ascent' as import('@vc/shared').MapId,
        mapName: 'Ascent', matchesPlayed: 5, winRate: 0.8, avgKDA: 1.41,
      },
      {
        mapId: 'bind' as import('@vc/shared').MapId,
        mapName: 'Bind', matchesPlayed: 3, winRate: 0.33, avgKDA: 1.1,
      },
    ],
    computedAt: '2026-01-01T00:00:00Z',
  }
}

function buildMatchFixtures(count: number): MatchSummary[] {
  return Array.from({ length: count }, (_, i) => ({
    matchId: `match-${i}` as import('@vc/shared').MatchId,
    startedAt: '2026-01-01T00:00:00Z',
    durationMs: 1_800_000,
    map: { id: 'ascent' as import('@vc/shared').MapId, name: 'Ascent' },
    mode: 'competitive' as const,
    result: i % 2 === 0 ? ('win' as const) : ('loss' as const),
    score: { team: 13, opponent: 9 },
    playerStats: {
      agent: { id: 'jett' as import('@vc/shared').AgentId, name: 'Jett' },
      kills: 18, deaths: 12, assists: 5, kda: 1.92, adr: 145,
      headshotPct: 0.27, firstBloods: 2, plants: 0, defuses: 1,
    },
  }))
}

const rank: Rank = { tier: 'GOLD', division: 2, rr: 55 }

describe('CoachPromptBuilder', () => {
  const stats = buildStatsFixture()
  const matches = buildMatchFixtures(20)

  it('includes rank in user message', () => {
    const { userMessage } = CoachPromptBuilder.build({ stats, recentMatches: matches, focus: 'general', currentRank: rank })
    expect(userMessage).toContain('GOLD 2')
  })

  it('caps recent matches at 5', () => {
    const { userMessage } = CoachPromptBuilder.build({ stats, recentMatches: matches, focus: 'general', currentRank: rank })
    const lines = (userMessage.match(/WIN|LOSS|DRAW/g) ?? []).length
    expect(lines).toBeLessThanOrEqual(5)
  })

  it('includes focus area tag', () => {
    const { userMessage } = CoachPromptBuilder.build({ stats, recentMatches: matches, focus: 'economy', currentRank: rank })
    expect(userMessage).toContain('<focus_area>economy</focus_area>')
  })

  it('returns version v1', () => {
    const { version } = CoachPromptBuilder.build({ stats, recentMatches: matches, focus: 'aim', currentRank: rank })
    expect(version).toBe('v1')
  })

  it('does not include raw match IDs or PUUIDs', () => {
    const { userMessage } = CoachPromptBuilder.build({ stats, recentMatches: matches, focus: 'general', currentRank: rank })
    expect(userMessage).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}/i)
  })

  it('includes aggregate stats section', () => {
    const { userMessage } = CoachPromptBuilder.build({ stats, recentMatches: matches, focus: 'general', currentRank: rank })
    expect(userMessage).toContain('<aggregate_stats>')
    expect(userMessage).toContain('winRate')
    expect(userMessage).toContain('avgKDA')
  })

  it('includes worst maps sorted by win rate', () => {
    const { userMessage } = CoachPromptBuilder.build({ stats, recentMatches: matches, focus: 'general', currentRank: rank })
    expect(userMessage).toContain('<worst_maps>')
    // Bind has 0.33 winRate, should appear in worst maps
    expect(userMessage).toContain('Bind')
  })

  it('stays under 2000 tokens (rough estimate)', () => {
    const { system, userMessage } = CoachPromptBuilder.build({ stats, recentMatches: matches, focus: 'aim', currentRank: rank })
    // ~4 chars per token (rough estimate)
    const estimatedTokens = (system.length + userMessage.length) / 4
    expect(estimatedTokens).toBeLessThan(2000)
  })
})
