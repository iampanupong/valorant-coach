import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Res,
} from '@nestjs/common'
import { ApiOperation, ApiTags } from '@nestjs/swagger'
import { Throttle } from '@nestjs/throttler'
import type { Response } from 'express'
import { AuthService } from './auth.service'
import { LookupDto } from './dto/lookup.dto'
import { Public } from '../common/decorators/public.decorator'
import { CurrentUser } from '../common/decorators/current-user.decorator'
import type { AuthenticatedUser } from './types'

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('lookup')
  @Public()
  @HttpCode(200)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiOperation({ summary: 'Resolve Riot ID to PUUID and issue session JWT (dev mode)' })
  async lookup(
    @Body() dto: LookupDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ data: { gameName: string; tagLine: string; region: string } }> {
    // PUUID resolved by Riot API inside AuthService — never from client input
    const result = await this.authService.lookup(dto)
    const token = this.authService.issueJwt(result)

    res.cookie(this.authService.cookieName(), token, this.authService.buildCookieOptions())

    return {
      data: {
        gameName: result.gameName,
        tagLine: result.tagLine,
        region: result.region,
      },
    }
  }

  @Post('logout')
  @Public()
  @HttpCode(204)
  @ApiOperation({ summary: 'Clear session cookie' })
  logout(@Res({ passthrough: true }) res: Response): void {
    res.clearCookie(this.authService.cookieName(), { path: '/' })
  }

  @Get('me')
  @ApiOperation({ summary: 'Return current user identity from JWT' })
  me(
    @CurrentUser() user: AuthenticatedUser,
  ): { data: { gameName: string; tagLine: string; region: string } } {
    return {
      data: {
        gameName: user.gameName,
        tagLine: user.tagLine,
        region: user.region,
      },
    }
  }
}
