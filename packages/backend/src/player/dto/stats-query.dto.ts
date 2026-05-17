import { ApiPropertyOptional } from '@nestjs/swagger'
import { IsEnum, IsInt, IsOptional, Max, Min } from 'class-validator'
import { Type } from 'class-transformer'
import type { MatchMode } from '../../match/dto/match-query.dto'

export class StatsQueryDto {
  @ApiPropertyOptional({ default: 20, minimum: 1, maximum: 100 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  @Type(() => Number)
  count?: number = 20

  @ApiPropertyOptional({ enum: ['competitive', 'unrated', 'all'], default: 'competitive' })
  @IsOptional()
  @IsEnum(['competitive', 'unrated', 'all'])
  mode?: MatchMode = 'competitive'
}
