import { Injectable } from '@nestjs/common'
import { PassportStrategy } from '@nestjs/passport'
import { ExtractJwt, Strategy } from 'passport-jwt'
import type { Request } from 'express'
import { ConfigService } from '@nestjs/config'
import type { AppConfig } from '../../config/config.module'
import type { JwtPayload, AuthenticatedUser } from '../types'
import type { Puuid } from '@vc/shared'
import { UnauthorizedError } from '../../common/errors'

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(config: ConfigService<AppConfig, true>) {
    const cookieName = config.get('SESSION_COOKIE_NAME', { infer: true })

    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req: Request) => {
          const token = req?.cookies?.[cookieName] as string | undefined
          return token ?? null
        },
      ]),
      ignoreExpiration: false,
      secretOrKey: config.get('JWT_SECRET', { infer: true }),
    })
  }

  validate(payload: JwtPayload): AuthenticatedUser {
    if (!payload.sub) {
      throw new UnauthorizedError('Invalid token payload')
    }
    return {
      puuid: payload.sub as Puuid,
      gameName: payload.gameName,
      tagLine: payload.tagLine,
      region: payload.region,
    }
  }
}
