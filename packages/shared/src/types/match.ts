import type { AgentId, MapId, MatchId } from './branded'

export type GameMode =
  | 'competitive' | 'unrated' | 'spike-rush'
  | 'deathmatch' | 'swiftplay' | 'custom'

export type MatchResult = 'win' | 'loss' | 'draw'

export interface PlayerMatchStats {
  readonly agent:       { readonly id: AgentId; readonly name: string }
  readonly kills:       number
  readonly deaths:      number
  readonly assists:     number
  readonly kda:         number  // (kills + assists) / max(deaths, 1)
  readonly adr:         number  // average damage per round
  readonly headshotPct: number  // 0–1
  readonly firstBloods: number
  readonly plants:      number
  readonly defuses:     number
}

export interface MatchSummary {
  readonly matchId:     MatchId
  readonly startedAt:   string  // ISO 8601
  readonly durationMs:  number
  readonly map:         { readonly id: MapId; readonly name: string }
  readonly mode:        GameMode
  readonly result:      MatchResult
  readonly score:       { readonly team: number; readonly opponent: number }
  readonly playerStats: PlayerMatchStats
}
