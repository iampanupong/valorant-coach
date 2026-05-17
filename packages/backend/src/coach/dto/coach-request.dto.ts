import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { IsEnum, IsInt, IsOptional, Max, Min } from 'class-validator'
import { Type } from 'class-transformer'
import type { CoachFocus } from '@vc/shared'

const FOCUS_VALUES = ['general', 'aim', 'positioning', 'economy', 'agent-pool'] as const

export class CoachRequestDto {
  @ApiPropertyOptional({
    enum: FOCUS_VALUES,
    default: 'general',
    description: 'Area to focus coaching on',
  })
  @IsOptional()
  @IsEnum(FOCUS_VALUES)
  focus?: CoachFocus = 'general'

  @ApiProperty({ default: 20, minimum: 5, maximum: 50 })
  @IsOptional()
  @IsInt()
  @Min(5)
  @Max(50)
  @Type(() => Number)
  matchCount?: number = 20
}
