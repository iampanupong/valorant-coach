// Real-shaped Riot match API fixture for integration/unit tests
import type { RiotMatchDto } from '../../src/riot/types'

export const FIXTURE_PUUID = 'test-puuid-aaaaaa-bbbbbb-cccccc'

export const FIXTURE_MATCH: RiotMatchDto = {
  matchInfo: {
    matchId: 'fixture-match-001',
    mapId: '/Game/Maps/Ascent/Ascent',
    gameStartMillis: 1_700_000_000_000,
    gameLengthMillis: 1_924_000,
    queueId: 'competitive',
  },
  players: [
    {
      puuid: FIXTURE_PUUID,
      gameName: 'TestPlayer',
      tagLine: 'TH1',
      characterId: '0e38b510-41a8-5780-5e8f-568b2a4f2d6c', // Jett
      teamId: 'Blue',
      competitiveTier: 15,
      accountLevel: 142,
      stats: {
        score: 4200,
        kills: 24,
        deaths: 13,
        assists: 5,
        roundsPlayed: 22,
        playtimeMillis: 1_924_000,
      },
    },
    {
      puuid: 'other-player-puuid',
      gameName: 'OtherPlayer',
      tagLine: 'NA1',
      characterId: '95b78ed7-4637-86d9-7e41-71ba8c293152', // Sage
      teamId: 'Red',
      competitiveTier: 12,
      accountLevel: 89,
      stats: {
        score: 3100,
        kills: 18,
        deaths: 17,
        assists: 8,
        roundsPlayed: 22,
        playtimeMillis: 1_924_000,
      },
    },
  ],
  teams: [
    { teamId: 'Blue', won: true, roundsWon: 13, numPoints: 13 },
    { teamId: 'Red', won: false, roundsWon: 9, numPoints: 9 },
  ],
  roundResults: [],
}
