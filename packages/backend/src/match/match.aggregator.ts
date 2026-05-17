import type { MatchSummary, PlayerStats, AgentBreakdown, MapBreakdown, AgentId, MapId } from '@vc/shared'

export class MatchAggregator {
  static compute(matches: readonly MatchSummary[]): PlayerStats {
    if (matches.length === 0) {
      return emptyStats()
    }

    const wins = matches.filter(m => m.result === 'win').length
    const losses = matches.filter(m => m.result === 'loss').length

    const totals = matches.reduce(
      (acc, m) => ({
        kills: acc.kills + m.playerStats.kills,
        deaths: acc.deaths + m.playerStats.deaths,
        assists: acc.assists + m.playerStats.assists,
        kda: acc.kda + m.playerStats.kda,
        adr: acc.adr + m.playerStats.adr,
        headshotPct: acc.headshotPct + m.playerStats.headshotPct,
      }),
      { kills: 0, deaths: 0, assists: 0, kda: 0, adr: 0, headshotPct: 0 },
    )

    const count = matches.length
    const summary = {
      matchesAnalyzed: count,
      wins,
      losses,
      winRate: round(wins / count, 4),
      avgKDA: round(totals.kda / count, 2),
      avgKills: round(totals.kills / count, 1),
      avgDeaths: round(totals.deaths / count, 1),
      avgAssists: round(totals.assists / count, 1),
      avgADR: round(totals.adr / count, 1),
      headshotPct: round(totals.headshotPct / count, 4),
    }

    return {
      summary,
      byAgent: computeByAgent(matches),
      byMap: computeByMap(matches),
      computedAt: new Date().toISOString(),
    }
  }
}

function computeByAgent(matches: readonly MatchSummary[]): readonly AgentBreakdown[] {
  const agentMap = new Map<
    AgentId,
    { name: string; wins: number; total: number; kdaSum: number; adrSum: number }
  >()

  for (const match of matches) {
    const { agent } = match.playerStats
    const entry = agentMap.get(agent.id) ?? {
      name: agent.name,
      wins: 0,
      total: 0,
      kdaSum: 0,
      adrSum: 0,
    }
    agentMap.set(agent.id, {
      name: agent.name,
      wins: entry.wins + (match.result === 'win' ? 1 : 0),
      total: entry.total + 1,
      kdaSum: entry.kdaSum + match.playerStats.kda,
      adrSum: entry.adrSum + match.playerStats.adr,
    })
  }

  return Array.from(agentMap.entries())
    .map(([agentId, data]) => ({
      agentId,
      agentName: data.name,
      matchesPlayed: data.total,
      wins: data.wins,
      winRate: round(data.wins / data.total, 4),
      kda: round(data.kdaSum / data.total, 2),
      avgADR: round(data.adrSum / data.total, 1),
    }))
    .sort((a, b) => b.matchesPlayed - a.matchesPlayed)
}

function computeByMap(matches: readonly MatchSummary[]): readonly MapBreakdown[] {
  const mapMap = new Map<
    MapId,
    { name: string; wins: number; total: number; kdaSum: number }
  >()

  for (const match of matches) {
    const { map } = match
    const entry = mapMap.get(map.id) ?? { name: map.name, wins: 0, total: 0, kdaSum: 0 }
    mapMap.set(map.id, {
      name: map.name,
      wins: entry.wins + (match.result === 'win' ? 1 : 0),
      total: entry.total + 1,
      kdaSum: entry.kdaSum + match.playerStats.kda,
    })
  }

  return Array.from(mapMap.entries())
    .map(([mapId, data]) => ({
      mapId,
      mapName: data.name,
      matchesPlayed: data.total,
      winRate: round(data.wins / data.total, 4),
      avgKDA: round(data.kdaSum / data.total, 2),
    }))
    .sort((a, b) => b.matchesPlayed - a.matchesPlayed)
}

function round(n: number, decimals: number): number {
  const factor = 10 ** decimals
  return Math.round(n * factor) / factor
}

function emptyStats(): PlayerStats {
  return {
    summary: {
      matchesAnalyzed: 0,
      wins: 0,
      losses: 0,
      winRate: 0,
      avgKDA: 0,
      avgKills: 0,
      avgDeaths: 0,
      avgAssists: 0,
      avgADR: 0,
      headshotPct: 0,
    },
    byAgent: [],
    byMap: [],
    computedAt: new Date().toISOString(),
  }
}
