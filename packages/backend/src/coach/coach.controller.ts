import { Body, Controller, Get, HttpCode, Post, Res } from '@nestjs/common'
import { ApiOperation, ApiTags } from '@nestjs/swagger'
import { Throttle } from '@nestjs/throttler'
import type { Response } from 'express'
import { CoachService } from './coach.service'
import { CoachRequestDto } from './dto/coach-request.dto'
import { CurrentUser } from '../common/decorators/current-user.decorator'
import type { AuthenticatedUser } from '../auth/types'

@ApiTags('coach')
@Controller('me/coach')
export class CoachController {
  constructor(private readonly coachService: CoachService) {}

  @Post()
  @HttpCode(200)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ApiOperation({ summary: 'Stream AI coaching feedback via SSE' })
  async stream(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CoachRequestDto,
    @Res() res: Response,
  ): Promise<void> {
    await this.coachService.streamCoach(
      user,
      dto.focus ?? 'general',
      dto.matchCount ?? 20,
      res,
    )
  }

  @Get('history')
  @ApiOperation({ summary: 'Return cached previous coach sessions' })
  async getHistory(
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<{ data: { sessions: unknown[] } }> {
    const sessions = await this.coachService.getHistory(user.puuid)
    return { data: { sessions } }
  }
}
