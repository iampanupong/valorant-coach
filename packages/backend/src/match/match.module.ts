import { Module } from '@nestjs/common'
import { RiotModule } from '../riot/riot.module'
import { MatchService } from './match.service'
import { MatchController } from './match.controller'

@Module({
  imports: [RiotModule],
  controllers: [MatchController],
  providers: [MatchService],
  exports: [MatchService],
})
export class MatchModule {}
