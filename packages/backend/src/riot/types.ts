// Raw Riot API response shapes — never leave the backend; mappers convert to domain types

export interface RiotAccountDto {
  readonly puuid: string
  readonly gameName: string
  readonly tagLine: string
}

export interface RiotMatchlistEntry {
  readonly matchId: string
  readonly gameStartTimeMillis: number
  readonly queueId: string
}

export interface RiotMatchlistDto {
  readonly puuid: string
  readonly history: readonly RiotMatchlistEntry[]
}

export interface RiotMatchDto {
  readonly matchInfo: {
    readonly matchId: string
    readonly mapId: string
    readonly gameStartMillis: number
    readonly gameLengthMillis: number
    readonly queueId: string
  }
  readonly players: readonly RiotPlayerDto[]
  readonly teams: readonly RiotTeamDto[]
  readonly roundResults: readonly RiotRoundResultDto[]
}

export interface RiotPlayerDto {
  readonly puuid: string
  readonly gameName: string
  readonly tagLine: string
  readonly characterId: string
  readonly teamId: string
  readonly competitiveTier: number
  readonly accountLevel: number
  readonly stats: {
    readonly score: number
    readonly kills: number
    readonly deaths: number
    readonly assists: number
    readonly roundsPlayed: number
    readonly playtimeMillis: number
    readonly abilityCasts?: {
      readonly grenadeCasts: number
      readonly ability1Casts: number
      readonly ability2Casts: number
      readonly ultimateCasts: number
    }
  }
}

export interface RiotTeamDto {
  readonly teamId: string
  readonly won: boolean
  readonly roundsWon: number
  readonly numPoints: number
}

export interface RiotRoundResultDto {
  readonly roundNum: number
  readonly winningTeam: string
  readonly roundResultCode: string
}
