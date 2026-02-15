import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Match } from '../../database/entities/match.entity';
import { Toss } from '../../database/entities/toss.entity';
import { PlayingXI } from '../../database/entities/playing-xi.entity';
import { Innings } from '../../database/entities/innings.entity';
import { MatchesService } from './matches.service';
import { MatchesController } from './matches.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Match, Toss, PlayingXI, Innings])],
  controllers: [MatchesController],
  providers: [MatchesService],
  exports: [MatchesService],
})
export class MatchesModule {}
