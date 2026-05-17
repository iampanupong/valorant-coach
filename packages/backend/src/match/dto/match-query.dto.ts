import { ApiPropertyOptional } from '@nestjs/swagger'
import { IsEnum, IsInt, IsOptional, IsString, Max, Min } from 'class-validator'
import { Type } from 'class-transformer'

export type MatchMode = 'competitive' | 'unrated' | 'all'

export class MatchListQueryDto {
  @ApiPropertyOptional({ description: 'MatchId cursor for pagination' })
  @IsOptional()
  @IsString()
  cursor?: string

  @ApiPropertyOptional({ default: 10, minimum: 1, maximum: 20 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(20)
  @Type(() => Number)
  limit?: number = 10

  @ApiPropertyOptional({ enum: ['competitive', 'unrated', 'all'], default: 'competitive' })
  @IsOptional()
  @IsEnum(['competitive', 'unrated', 'all'])
  mode?: MatchMode = 'competitive'
}
