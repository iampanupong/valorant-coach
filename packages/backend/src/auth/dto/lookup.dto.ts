import { ApiProperty } from '@nestjs/swagger'
import { IsEnum, IsString, Length, Matches } from 'class-validator'
import type { Region } from '@vc/shared'

const REGIONS = ['ap', 'na', 'eu', 'kr', 'latam', 'br'] as const

export class LookupDto {
  @ApiProperty({ example: 'PlayerName', minLength: 3, maxLength: 16 })
  @IsString()
  @Length(3, 16)
  gameName!: string

  @ApiProperty({ example: 'TH1', minLength: 1, maxLength: 5 })
  @IsString()
  @Length(1, 5)
  @Matches(/^[a-zA-Z0-9]+$/, { message: 'tagLine must be alphanumeric' })
  tagLine!: string

  @ApiProperty({ enum: REGIONS, example: 'ap' })
  @IsEnum(REGIONS)
  region!: Region
}
