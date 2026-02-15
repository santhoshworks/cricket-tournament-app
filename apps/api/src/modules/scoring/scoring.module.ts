import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Ball } from '../../database/entities/ball.entity';
import { Innings } from '../../database/entities/innings.entity';
import { BatsmanInnings } from '../../database/entities/batsman-innings.entity';
import { BowlerInnings } from '../../database/entities/bowler-innings.entity';
import { Commentary } from '../../database/entities/commentary.entity';
import { ScoringService } from './scoring.service';
import { ScoringController } from './scoring.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Ball, Innings, BatsmanInnings, BowlerInnings, Commentary]),
  ],
  controllers: [ScoringController],
  providers: [ScoringService],
  exports: [ScoringService],
})
export class ScoringModule {}
