import { Controller, Get } from '@nestjs/common'
import { ApiOperation, ApiTags } from '@nestjs/swagger'
import { SkipThrottle } from '@nestjs/throttler'
import { Public } from '../common/decorators/public.decorator'

@ApiTags('health')
@SkipThrottle()
@Controller('health')
export class HealthController {
  private readonly startedAt = Date.now()

  @Get()
  @Public()
  @ApiOperation({ summary: 'Liveness probe' })
  liveness(): { status: string; version: string; uptime: number } {
    return {
      status: 'ok',
      version: '1.0.0',
      uptime: Math.floor((Date.now() - this.startedAt) / 1000),
    }
  }

  @Get('ready')
  @Public()
  @ApiOperation({ summary: 'Readiness probe' })
  readiness(): { status: string } {
    return { status: 'ok' }
  }
}
