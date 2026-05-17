import { MatchAggregator } from './match.aggregator'
import type { MatchSummary } from '@vc/shared'

const buildMatch = (
  overrides: Partial<MatchSummary> = {},
): MatchSummary => ({
  matchId: 'match-1' as import('@vc/shared').MatchId,
  startedAt: '2026-01-01T00:00:00Z',
  durationMs: 1_800_000,
  map: { id: 'ascent' as import('@vc/shared').MapId, name: 'Ascent' },
  mode: 'competitive',
  result: 'win',
  score: { team: 13, opponent: 7 },
  playerStats: {
    agent: { id: 'jett' as import('@vc/shared').AgentId, name: 'Jett' },
    kills: 20,
    deaths: 10,
    assists: 5,
    kda: 2.5,
    adr: 150,
    headshotPct: 0.3,
    firstBloods: 2,
    plants: 0,
    defuses: 1,
  },
  ...overrides,
})

describe('MatchAggregator', () => {
  it('returns empty stats for empty array', () => {
    const result = MatchAggregator.compute([])
    expect(result.summary.matchesAnalyzed).toBe(0)
    expect(result.byAgent).toHaveLength(0)
    expect(result.byMap).toHaveLength(0)
  })

  it('computes correct win rate', () => {
    const matches = [
      buildMatch({ matchId: 'm1' as import('@vc/shared').MatchId, result: 'win' }),
      buildMatch({ matchId: 'm2' as import('@vc/shared').MatchId, result: 'win' }),
      buildMatch({ matchId: 'm3' as import('@vc/shared').MatchId, result: 'loss' }),
      buildMatch({ matchId: 'm4' as import('@vc/shared').MatchId, result: 'loss' }),
    ]
    const { summary } = MatchAggregator.compute(matches)
    expect(summary.winRate).toBe(0.5)
    expect(summary.wins).toBe(2)
    expect(summary.losses).toBe(2)
  })

  it('computes correct averages', () => {
    const match1 = buildMatch({
      matchId: 'm1' as import('@vc/shared').MatchId,
      playerStats: {
        agent: { id: 'jett' as import('@vc/shared').AgentId, name: 'Jett' },
        kills: 20, deaths: 10, assists: 4, kda: 2.4, adr: 160,
        headshotPct: 0.3, firstBloods: 1, plants: 0, defuses: 0,
      },
    })
    const match2 = buildMatch({
      matchId: 'm2' as import('@vc/shared').MatchId,
      playerStats: {
        agent: { id: 'jett' as import('@vc/shared').AgentId, name: 'Jett' },
        kills: 10, deaths: 10, assists: 2, kda: 1.2, adr: 120,
        headshotPct: 0.2, firstBloods: 0, plants: 0, defuses: 0,
      },
    })
    const { summary } = MatchAggregator.compute([match1, match2])
    expect(summary.avgKills).toBe(15)
    expect(summary.avgDeaths).toBe(10)
    expect(summary.avgKDA).toBe(1.8)
  })

  it('groups stats by agent', () => {
    const matches = [
      buildMatch({
        matchId: 'm1' as import('@vc/shared').MatchId,
        playerStats: {
          agent: { id: 'jett' as import('@vc/shared').AgentId, name: 'Jett' },
          kills: 20, deaths: 10, assists: 5, kda: 2.5, adr: 150,
          headshotPct: 0.3, firstBloods: 2, plants: 0, defuses: 1,
        },
      }),
      buildMatch({
        matchId: 'm2' as import('@vc/shared').MatchId,
        playerStats: {
          agent: { id: 'sage' as import('@vc/shared').AgentId, name: 'Sage' },
          kills: 10, deaths: 15, assists: 8, kda: 1.2, adr: 80,
          headshotPct: 0.1, firstBloods: 0, plants: 0, defuses: 0,
        },
      }),
    ]
    const { byAgent } = MatchAggregator.compute(matches)
    expect(byAgent).toHaveLength(2)
    const jett = byAgent.find(a => a.agentName === 'Jett')
    expect(jett).toBeDefined()
    expect(jett?.matchesPlayed).toBe(1)
    expect(jett?.kda).toBe(2.5)
  })

  it('groups stats by map', () => {
    const matches = [
      buildMatch({ matchId: 'm1' as import('@vc/shared').MatchId }),
      buildMatch({
        matchId: 'm2' as import('@vc/shared').MatchId,
        map: { id: 'bind' as import('@vc/shared').MapId, name: 'Bind' },
      }),
    ]
    const { byMap } = MatchAggregator.compute(matches)
    expect(byMap).toHaveLength(2)
  })

  it('sorts agents by matches played (descending)', () => {
    const matches = [
      buildMatch({ matchId: 'm1' as import('@vc/shared').MatchId }),
      buildMatch({ matchId: 'm2' as import('@vc/shared').MatchId }),
      buildMatch({
        matchId: 'm3' as import('@vc/shared').MatchId,
        playerStats: {
          agent: { id: 'sage' as import('@vc/shared').AgentId, name: 'Sage' },
          kills: 5, deaths: 10, assists: 3, kda: 0.8, adr: 60,
          headshotPct: 0.1, firstBloods: 0, plants: 0, defuses: 0,
        },
      }),
    ]
    const { byAgent } = MatchAggregator.compute(matches)
    expect(byAgent[0]?.agentName).toBe('Jett') // 2 matches
    expect(byAgent[1]?.agentName).toBe('Sage')  // 1 match
  })
})
