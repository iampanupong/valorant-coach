import type { AgentId, MapId } from './branded'

export interface AggregateSummary {
  readonly matchesAnalyzed: number
  readonly wins:            number
  readonly losses:          number
  readonly winRate:         number  // 0–1
  readonly avgKDA:          number
  readonly avgKills:        number
  readonly avgDeaths:       number
  readonly avgAssists:      number
  readonly avgADR:          number
  readonly headshotPct:     number  // 0–1
}

export interface AgentBreakdown {
  readonly agentId:       AgentId
  readonly agentName:     string
  readonly matchesPlayed: number
  readonly wins:          number
  readonly winRate:       number  // 0–1
  readonly kda:           number
  readonly avgADR:        number
}

export interface MapBreakdown {
  readonly mapId:         MapId
  readonly mapName:       string
  readonly matchesPlayed: number
  readonly winRate:       number  // 0–1
  readonly avgKDA:        number
}

export interface PlayerStats {
  readonly summary:    AggregateSummary
  readonly byAgent:    readonly AgentBreakdown[]
  readonly byMap:      readonly MapBreakdown[]
  readonly computedAt: string  // ISO 8601
}
