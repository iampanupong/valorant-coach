import { MatchMapper } from './match.mapper'
import type { RiotMatchDto } from '../riot/types'
import type { Puuid } from '@vc/shared'
import { NotFoundError } from '../common/errors'

const PUUID = 'test-puuid-1234' as Puuid

const buildRiotMatch = (overrides: Partial<RiotMatchDto> = {}): RiotMatchDto => ({
  matchInfo: {
    matchId: 'match-id-001',
    mapId: '/Game/Maps/Ascent/Ascent',
    gameStartMillis: 1_700_000_000_000,
    gameLengthMillis: 1_800_000,
    queueId: 'competitive',
  },
  players: [
    {
      puuid: PUUID,
      gameName: 'TestPlayer',
      tagLine: 'TH1',
      characterId: '0e38b510-41a8-5780-5e8f-568b2a4f2d6c',
      teamId: 'Blue',
      competitiveTier: 15,
      accountLevel: 100,
      stats: {
        score: 3000,
        kills: 18,
        deaths: 12,
        assists: 4,
        roundsPlayed: 20,
        playtimeMillis: 1_800_000,
      },
    },
  ],
  teams: [
    { teamId: 'Blue', won: true, roundsWon: 13, numPoints: 13 },
    { teamId: 'Red', won: false, roundsWon: 7, numPoints: 7 },
  ],
  roundResults: [],
  ...overrides,
})

describe('MatchMapper', () => {
  it('maps a winning match correctly', () => {
    const result = MatchMapper.toDomain(buildRiotMatch(), PUUID)

    expect(result.matchId).toBe('match-id-001')
    expect(result.result).toBe('win')
    expect(result.mode).toBe('competitive')
    expect(result.map.name).toBe('Ascent')
    expect(result.score).toEqual({ team: 13, opponent: 7 })
  })

  it('maps a losing match correctly', () => {
    const riotMatch = buildRiotMatch()
    const teamsLoss = [
      { teamId: 'Blue', won: false, roundsWon: 7, numPoints: 7 },
      { teamId: 'Red', won: true, roundsWon: 13, numPoints: 13 },
    ]
    const result = MatchMapper.toDomain({ ...riotMatch, teams: teamsLoss }, PUUID)
    expect(result.result).toBe('loss')
    expect(result.score).toEqual({ team: 7, opponent: 13 })
  })

  it('maps player stats correctly', () => {
    const result = MatchMapper.toDomain(buildRiotMatch(), PUUID)
    const { playerStats } = result

    expect(playerStats.kills).toBe(18)
    expect(playerStats.deaths).toBe(12)
    expect(playerStats.assists).toBe(4)
    expect(playerStats.kda).toBeCloseTo((18 + 4) / 12, 2)
    expect(playerStats.adr).toBeCloseTo(3000 / 20, 1)
    expect(playerStats.agent.name).toBe('Jett')
  })

  it('throws NotFoundError when player not in match', () => {
    const wrongPuuid = 'different-puuid' as Puuid
    expect(() => MatchMapper.toDomain(buildRiotMatch(), wrongPuuid)).toThrow(NotFoundError)
  })

  it('uses queue ID to determine game mode', () => {
    const spikeRush = buildRiotMatch({
      matchInfo: { ...buildRiotMatch().matchInfo, queueId: 'spikerush' },
    })
    const result = MatchMapper.toDomain(spikeRush, PUUID)
    expect(result.mode).toBe('spike-rush')
  })

  it('falls back to custom mode for unknown queue', () => {
    const unknown = buildRiotMatch({
      matchInfo: { ...buildRiotMatch().matchInfo, queueId: 'unknown_future_mode' },
    })
    const result = MatchMapper.toDomain(unknown, PUUID)
    expect(result.mode).toBe('custom')
  })
})
