import { Controller, Get, Param, Query } from '@nestjs/common'
import { ApiOperation, ApiTags } from '@nestjs/swagger'
import { Throttle } from '@nestjs/throttler'
import { MatchService } from './match.service'
import { MatchListQueryDto } from './dto/match-query.dto'
import { CurrentUser } from '../common/decorators/current-user.decorator'
import type { AuthenticatedUser } from '../auth/types'
import type { MatchSummary } from '@vc/shared'

@ApiTags('matches')
@Controller('me/matches')
export class MatchController {
  constructor(private readonly matchService: MatchService) {}

  @Get()
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  @ApiOperation({ summary: 'Paginated match list' })
  async getMatches(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: MatchListQueryDto,
  ): Promise<{ data: { matches: MatchSummary[]; nextCursor: string | null } }> {
    const result = await this.matchService.getMatches(user, {
      cursor: query.cursor,
      limit: query.limit ?? 10,
      mode: query.mode ?? 'competitive',
    })
    return { data: result }
  }

  @Get(':matchId')
  @ApiOperation({ summary: 'Full detail for a single match' })
  async getMatch(
    @CurrentUser() user: AuthenticatedUser,
    @Param('matchId') matchId: string,
  ): Promise<{ data: MatchSummary }> {
    const match = await this.matchService.getMatchById(
      matchId as import('@vc/shared').MatchId,
      user,
    )
    return { data: match }
  }
}
