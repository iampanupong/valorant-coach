import { Controller, Get, Query } from '@nestjs/common'
import { ApiOperation, ApiTags } from '@nestjs/swagger'
import { PlayerService } from './player.service'
import { StatsQueryDto } from './dto/stats-query.dto'
import { CurrentUser } from '../common/decorators/current-user.decorator'
import type { AuthenticatedUser } from '../auth/types'
import type { PlayerProfile, PlayerStats } from '@vc/shared'

@ApiTags('player')
@Controller('me')
export class PlayerController {
  constructor(private readonly playerService: PlayerService) {}

  @Get('profile')
  @ApiOperation({ summary: 'Full player profile including rank' })
  async getProfile(
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<{ data: PlayerProfile }> {
    const profile = await this.playerService.getProfile(user)
    return { data: profile }
  }

  @Get('stats')
  @ApiOperation({ summary: 'Aggregated statistics from recent matches' })
  async getStats(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: StatsQueryDto,
  ): Promise<{ data: PlayerStats }> {
    const stats = await this.playerService.getStats(
      user,
      query.count ?? 20,
      query.mode ?? 'competitive',
    )
    return { data: stats }
  }
}
