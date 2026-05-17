import type { Puuid, MatchId, AgentId, MapId, MatchSummary, PlayerMatchStats } from '@vc/shared'
import type { RiotMatchDto, RiotPlayerDto } from '../riot/types'
import { NotFoundError } from '../common/errors'
import { AGENT_NAMES, MAP_NAMES, QUEUE_MODES } from './match.constants'

export class MatchMapper {
  static toDomain(riot: RiotMatchDto, forPuuid: Puuid): MatchSummary {
    const player = riot.players.find(p => p.puuid === forPuuid)
    if (!player) {
      throw new NotFoundError(
        `Player ${forPuuid} not found in match ${riot.matchInfo.matchId}`,
      )
    }

    const myTeam = riot.teams.find(t => t.teamId === player.teamId)
    const enemyTeam = riot.teams.find(t => t.teamId !== player.teamId)

    if (!myTeam || !enemyTeam) {
      throw new NotFoundError(`Team data missing in match ${riot.matchInfo.matchId}`)
    }

    return {
      matchId: riot.matchInfo.matchId as MatchId,
      startedAt: new Date(riot.matchInfo.gameStartMillis).toISOString(),
      durationMs: riot.matchInfo.gameLengthMillis,
      map: {
        id: riot.matchInfo.mapId as MapId,
        name: MAP_NAMES[riot.matchInfo.mapId] ?? extractMapName(riot.matchInfo.mapId),
      },
      mode: QUEUE_MODES[riot.matchInfo.queueId] ?? 'custom',
      result: myTeam.won ? 'win' : 'loss',
      score: {
        team: myTeam.roundsWon,
        opponent: enemyTeam.roundsWon,
      },
      playerStats: MatchMapper.toPlayerStats(player),
    }
  }

  static toPlayerStats(p: RiotPlayerDto): PlayerMatchStats {
    const rounds = Math.max(p.stats.roundsPlayed, 1)
    return {
      agent: {
        id: p.characterId as AgentId,
        name: AGENT_NAMES[p.characterId] ?? p.characterId,
      },
      kills: p.stats.kills,
      deaths: p.stats.deaths,
      assists: p.stats.assists,
      kda: (p.stats.kills + p.stats.assists) / Math.max(p.stats.deaths, 1),
      // ADR approximated from combat score (accurate ADR requires per-round damage, not in match-v1)
      adr: p.stats.score / rounds,
      headshotPct: 0, // match-v1 does not expose per-shot stats; requires separate call
      firstBloods: 0,
      plants: 0,
      defuses: 0,
    }
  }
}

function extractMapName(mapId: string): string {
  const parts = mapId.split('/')
  return parts[parts.length - 1] ?? mapId
}
