import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ScoringService } from './scoring.service';
import { RecordBallDto } from '../matches/dto/record-ball.dto';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../../database/entities/user.entity';

@Controller('scoring')
export class ScoringController {
  constructor(private readonly scoringService: ScoringService) {}

  @Roles(UserRole.SCORER, UserRole.ORG_ADMIN, UserRole.SUPER_ADMIN)
  @Post('innings/:inningsId/ball')
  async recordBall(
    @Param('inningsId') inningsId: string,
    @Body() body: RecordBallDto & { batsmanId: string; nonStrikerId: string; bowlerId: string },
  ) {
    const ball = await this.scoringService.recordBall(
      inningsId,
      body.batsmanId,
      body.nonStrikerId,
      body.bowlerId,
      body,
    );
    return { data: ball };
  }

  @Get('innings/:inningsId/over/:overNumber')
  async getBallsInOver(
    @Param('inningsId') inningsId: string,
    @Param('overNumber') overNumber: string,
  ) {
    const balls = await this.scoringService.getBallsInOver(inningsId, parseInt(overNumber, 10));
    return { data: balls };
  }

  @Get('innings/:inningsId/scorecard')
  async getScorecard(@Param('inningsId') inningsId: string) {
    const scorecard = await this.scoringService.getScorecard(inningsId);
    return { data: scorecard };
  }

  @Roles(UserRole.SCORER, UserRole.ORG_ADMIN, UserRole.SUPER_ADMIN)
  @Delete('innings/:inningsId/undo')
  @HttpCode(HttpStatus.NO_CONTENT)
  async undoLastBall(@Param('inningsId') inningsId: string) {
    await this.scoringService.undoLastBall(inningsId);
  }
}
