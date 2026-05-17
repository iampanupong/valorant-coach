import { Test, type TestingModule } from '@nestjs/testing'
import { JwtService } from '@nestjs/jwt'
import { AuthService } from './auth.service'
import { RiotApiClient } from '../riot/riot.client'
import { ConfigService } from '@nestjs/config'
import { PlayerNotFoundError, RiotApiError } from '../common/errors'
import type { Region } from '@vc/shared'

const mockRiotClient = {
  getAccount: jest.fn(),
}

const mockJwtService = {
  sign: jest.fn().mockReturnValue('signed-jwt-token'),
}

const mockConfigService = {
  get: jest.fn((key: string) => {
    const config: Record<string, string> = {
      NODE_ENV: 'test',
      SESSION_COOKIE_NAME: 'vc_session',
    }
    return config[key]
  }),
}

describe('AuthService', () => {
  let service: AuthService

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: RiotApiClient, useValue: mockRiotClient },
        { provide: JwtService, useValue: mockJwtService },
        { provide: ConfigService, useValue: mockConfigService },
      ],
    }).compile()

    service = module.get(AuthService)
    jest.clearAllMocks()
  })

  describe('lookup', () => {
    it('returns player info from Riot API (PUUID from Riot, not client)', async () => {
      mockRiotClient.getAccount.mockResolvedValue({
        puuid: 'riot-puuid-from-server',
        gameName: 'PlayerName',
        tagLine: 'TH1',
      })

      const result = await service.lookup({ gameName: 'PlayerName', tagLine: 'TH1', region: 'ap' as Region })

      expect(result.puuid).toBe('riot-puuid-from-server')
      expect(result.gameName).toBe('PlayerName')
      expect(result.tagLine).toBe('TH1')
      expect(result.region).toBe('ap')
    })

    it('throws PlayerNotFoundError when Riot returns 404', async () => {
      mockRiotClient.getAccount.mockRejectedValue(
        new RiotApiError('Not found', { status: 404 }),
      )

      await expect(
        service.lookup({ gameName: 'Unknown', tagLine: 'XX9', region: 'na' as Region }),
      ).rejects.toThrow(PlayerNotFoundError)
    })

    it('re-throws other Riot errors as-is', async () => {
      const riotError = new RiotApiError('Upstream error', { status: 502 })
      mockRiotClient.getAccount.mockRejectedValue(riotError)

      await expect(
        service.lookup({ gameName: 'Player', tagLine: 'NA1', region: 'na' as Region }),
      ).rejects.toThrow(RiotApiError)
    })
  })

  describe('issueJwt', () => {
    it('signs a JWT with PUUID as sub', () => {
      const result = { puuid: 'test-puuid' as import('@vc/shared').Puuid, gameName: 'P', tagLine: 'T', region: 'ap' as Region }
      const token = service.issueJwt(result)

      expect(mockJwtService.sign).toHaveBeenCalledWith(
        expect.objectContaining({ sub: 'test-puuid' }),
      )
      expect(token).toBe('signed-jwt-token')
    })
  })

  describe('buildCookieOptions', () => {
    it('sets httpOnly: true', () => {
      const opts = service.buildCookieOptions()
      expect(opts.httpOnly).toBe(true)
    })

    it('sets secure: false in non-production', () => {
      const opts = service.buildCookieOptions()
      expect(opts.secure).toBe(false)
    })
  })
})
