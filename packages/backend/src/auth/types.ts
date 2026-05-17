import type { Puuid } from '@vc/shared'
import type { Region } from '@vc/shared'

export interface JwtPayload {
  readonly sub: string
  readonly gameName: string
  readonly tagLine: string
  readonly region: Region
  readonly iat: number
  readonly exp: number
}

export interface AuthenticatedUser {
  readonly puuid: Puuid
  readonly gameName: string
  readonly tagLine: string
  readonly region: Region
}

export interface LookupRequest {
  readonly gameName: string
  readonly tagLine: string
  readonly region: Region
}

export interface OAuthStateCookie {
  readonly state: string
  readonly codeVerifier: string
  readonly returnTo: string
}
