import { COACH_SYSTEM_V1 } from './prompts/v1'
import type { PlayerStats, MatchSummary, CoachFocus, Rank } from '@vc/shared'

export interface BuiltPrompt {
  readonly system: string
  readonly userMessage: string
  readonly version: string
}

export class CoachPromptBuilder {
  static build(args: {
    stats: PlayerStats
    recentMatches: readonly MatchSummary[]
    focus: CoachFocus
    currentRank: Rank
  }): BuiltPrompt {
    const userMessage = [
      '<player_context>',
      `Rank: ${formatRank(args.currentRank)}`,
      `Matches analyzed: ${args.stats.summary.matchesAnalyzed}`,
      '</player_context>',
      '',
      '<aggregate_stats>',
      JSON.stringify(CoachPromptBuilder.compactSummary(args.stats), null, 2),
      '</aggregate_stats>',
      '',
      '<top_agents>',
      JSON.stringify(CoachPromptBuilder.compactAgents(args.stats), null, 2),
      '</top_agents>',
      '',
      '<worst_maps>',
      JSON.stringify(CoachPromptBuilder.worstMaps(args.stats), null, 2),
      '</worst_maps>',
      '',
      '<recent_matches>',
      CoachPromptBuilder.formatMatches(args.recentMatches.slice(0, 5)),
      '</recent_matches>',
      '',
      `<focus_area>${args.focus}</focus_area>`,
      '',
      'Provide coaching feedback following the output format.',
    ].join('\n')

    return { system: COACH_SYSTEM_V1, userMessage, version: 'v1' }
  }

  static compactSummary(s: PlayerStats) {
    const { summary: m } = s
    return {
      winRate: r(m.winRate, 2),
      avgKDA: r(m.avgKDA, 2),
      avgADR: Math.round(m.avgADR),
      headshotPct: r(m.headshotPct, 2),
      avgKills: r(m.avgKills, 1),
      avgDeaths: r(m.avgDeaths, 1),
    }
  }

  static compactAgents(s: PlayerStats) {
    return s.byAgent.slice(0, 3).map(a => ({
      name: a.agentName,
      matches: a.matchesPlayed,
      winRate: r(a.winRate, 2),
      kda: r(a.kda, 2),
      avgADR: Math.round(a.avgADR),
    }))
  }

  static worstMaps(s: PlayerStats) {
    return s.byMap
      .filter(m => m.matchesPlayed >= 2)
      .sort((a, b) => a.winRate - b.winRate)
      .slice(0, 3)
      .map(m => ({ name: m.mapName, winRate: r(m.winRate, 2), matches: m.matchesPlayed }))
  }

  static formatMatches(matches: readonly MatchSummary[]): string {
    return matches
      .map(m => {
        const p = m.playerStats
        return `${m.result.toUpperCase()} | ${m.map.name} | ${p.agent.name} | ${p.kills}/${p.deaths}/${p.assists} | ADR ${Math.round(p.adr)}`
      })
      .join('\n')
  }
}

const r = (n: number, decimals: number) =>
  Math.round(n * 10 ** decimals) / 10 ** decimals

function formatRank(rank: Rank): string {
  return rank.division ? `${rank.tier} ${rank.division} (${rank.rr} RR)` : rank.tier
}
