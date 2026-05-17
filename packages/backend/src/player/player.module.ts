import { Module } from '@nestjs/common'
import { MatchModule } from '../match/match.module'
import { PlayerService } from './player.service'
import { PlayerController } from './player.controller'

@Module({
  imports: [MatchModule],
  controllers: [PlayerController],
  providers: [PlayerService],
  exports: [PlayerService],
})
export class PlayerModule {}
