import { Module } from '@nestjs/common'
import { GeminiModule } from '../gemini/gemini.module'
import { PlayerModule } from '../player/player.module'
import { MatchModule } from '../match/match.module'
import { CoachService } from './coach.service'
import { CoachController } from './coach.controller'

@Module({
  imports: [GeminiModule, PlayerModule, MatchModule],
  controllers: [CoachController],
  providers: [CoachService],
})
export class CoachModule {}
