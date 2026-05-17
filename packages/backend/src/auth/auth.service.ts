import { Injectable } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { ConfigService } from '@nestjs/config'
import type { AppConfig } from '../config/config.module'
import { RiotApiClient } from '../riot/riot.client'
import { PlayerNotFoundError, RiotApiError } from '../common/errors'
import type { LookupRequest, JwtPayload } from './types'
import type { Puuid, Region } from '@vc/shared'

export interface LookupResult {
  readonly puuid: Puuid
  readonly gameName: string
  readonly tagLine: string
  readonly region: Region
}

@Injectable()
export class AuthService {
  constructor(
    private readonly riotClient: RiotApiClient,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService<AppConfig, true>,
  ) {}

  // PUUID comes exclusively from Riot API — never from client input
  async lookup(req: LookupRequest): Promise<LookupResult> {
    let account
    try {
      account = await this.riotClient.getAccount(req.gameName, req.tagLine, req.region)
    } catch (err) {
      if (err instanceof RiotApiError && err.details?.['status'] === 404) {
        throw new PlayerNotFoundError(`Player "${req.gameName}#${req.tagLine}" not found`)
      }
      throw err
    }

    return {
      puuid: account.puuid as Puuid,
      gameName: account.gameName,
      tagLine: account.tagLine,
      region: req.region,
    }
  }

  issueJwt(result: LookupResult): string {
    const payload: Omit<JwtPayload, 'iat' | 'exp'> = {
      sub: result.puuid,
      gameName: result.gameName,
      tagLine: result.tagLine,
      region: result.region,
    }
    return this.jwtService.sign(payload)
  }

  buildCookieOptions() {
    const isProd = this.config.get('NODE_ENV', { infer: true }) === 'production'
    return {
      httpOnly: true,
      secure: isProd,
      sameSite: 'lax' as const,
      path: '/',
    }
  }

  cookieName(): string {
    return this.config.get('SESSION_COOKIE_NAME', { infer: true })
  }
}
