import { Injectable } from '@nestjs/common'
import { Logger } from 'nestjs-pino'
import axios, { type AxiosInstance, AxiosError } from 'axios'
import axiosRetry from 'axios-retry'
import { ConfigService } from '@nestjs/config'
import type { AppConfig } from '../config/config.module'
import type { Region, Puuid, MatchId } from '@vc/shared'
import { RiotApiError, RiotRateLimitError } from '../common/errors'
import type { RiotAccountDto, RiotMatchlistDto, RiotMatchDto } from './types'
import { RateLimiter } from './rate-limiter'

const REGION_TO_CLUSTER: Record<Region, string> = {
  ap: 'asia',
  kr: 'asia',
  na: 'americas',
  latam: 'americas',
  br: 'americas',
  eu: 'europe',
}

@Injectable()
export class RiotApiClient {
  private readonly axiosInstance: AxiosInstance

  constructor(
    private readonly config: ConfigService<AppConfig, true>,
    private readonly rateLimiter: RateLimiter,
    private readonly logger: Logger,
  ) {
    this.axiosInstance = axios.create({ timeout: 10_000 })

    // Inject API key on every request (reads fresh from ConfigService)
    this.axiosInstance.interceptors.request.use(cfg => {
      cfg.headers['X-Riot-Token'] = this.config.get('RIOT_API_KEY', { infer: true })
      return cfg
    })

    axiosRetry(this.axiosInstance, {
      retries: 3,
      retryDelay: (retryCount, err) => {
        const axiosErr = err as AxiosError
        if (axiosErr.response?.status === 429) {
          const retryAfter = axiosErr.response.headers['retry-after']
          if (typeof retryAfter === 'string') {
            return parseInt(retryAfter, 10) * 1000
          }
          return 5000
        }
        return axiosRetry.exponentialDelay(retryCount)
      },
      retryCondition: err => {
        const status = (err as AxiosError).response?.status
        return status === 429 || (status !== undefined && status >= 500)
      },
      onRetry: (retryCount, err) => {
        this.logger.warn(
          { retryCount, status: (err as AxiosError).response?.status, url: (err as AxiosError).config?.url },
          'Riot API retry',
        )
      },
    })
  }

  async getAccount(gameName: string, tagLine: string, region: Region): Promise<RiotAccountDto> {
    const cluster = REGION_TO_CLUSTER[region]
    const url = `https://${cluster}.api.riotgames.com/riot/account/v1/accounts/by-riot-id/${encodeURIComponent(gameName)}/${encodeURIComponent(tagLine)}`

    return this.request<RiotAccountDto>(url)
  }

  async getMatchlist(
    puuid: Puuid,
    region: Region,
    queue?: string,
    size = 20,
  ): Promise<RiotMatchlistDto> {
    const params = new URLSearchParams({ size: String(Math.min(size, 100)) })
    if (queue) params.set('queue', queue)

    const url = `https://${region}.api.riotgames.com/val/match/v1/matchlists/by-puuid/${puuid}?${params}`
    return this.request<RiotMatchlistDto>(url)
  }

  async getMatch(matchId: MatchId, region: Region): Promise<RiotMatchDto> {
    const url = `https://${region}.api.riotgames.com/val/match/v1/matches/${matchId}`
    return this.request<RiotMatchDto>(url)
  }

  private async request<T>(url: string): Promise<T> {
    await this.rateLimiter.consume()

    const start = Date.now()
    try {
      const res = await this.axiosInstance.get<T>(url)
      this.logger.debug({ url, ms: Date.now() - start, status: res.status }, 'Riot API call')
      return res.data
    } catch (err) {
      const axiosErr = err as AxiosError
      const status = axiosErr.response?.status

      if (status === 404) {
        throw new RiotApiError('Resource not found on Riot API', { url, status })
      }
      if (status === 429) {
        const retryAfter = axiosErr.response?.headers['retry-after']
        throw new RiotRateLimitError(
          typeof retryAfter === 'string' ? parseInt(retryAfter, 10) : undefined,
        )
      }
      if (status !== undefined && status >= 400) {
        throw new RiotApiError(`Riot API error: HTTP ${status}`, { url, status })
      }

      throw new RiotApiError('Riot API unreachable', { url, cause: String(err) })
    }
  }
}
