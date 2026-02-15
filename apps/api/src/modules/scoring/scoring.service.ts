import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Ball, ExtrasType, DismissalType } from '../../database/entities/ball.entity';
import { Innings, InningsStatus } from '../../database/entities/innings.entity';
import { BatsmanInnings, BatsmanStatus } from '../../database/entities/batsman-innings.entity';
import { BowlerInnings, BowlerStatus } from '../../database/entities/bowler-innings.entity';
import { Commentary, CommentaryType } from '../../database/entities/commentary.entity';
import { RecordBallDto } from '../matches/dto/record-ball.dto';
import { calculateTotalRuns, isValidDelivery } from '@cricket/logic';

@Injectable()
export class ScoringService {
  constructor(
    @InjectRepository(Ball)
    private readonly ballRepository: Repository<Ball>,
    @InjectRepository(Innings)
    private readonly inningsRepository: Repository<Innings>,
    @InjectRepository(BatsmanInnings)
    private readonly batsmanInningsRepository: Repository<BatsmanInnings>,
    @InjectRepository(BowlerInnings)
    private readonly bowlerInningsRepository: Repository<BowlerInnings>,
    @InjectRepository(Commentary)
    private readonly commentaryRepository: Repository<Commentary>,
  ) {}

  async recordBall(
    inningsId: string,
    batsmanId: string,
    nonStrikerId: string,
    bowlerId: string,
    dto: RecordBallDto,
  ): Promise<Ball> {
    const innings = await this.inningsRepository.findOne({
      where: { id: inningsId },
      relations: ['match'],
    });

    if (!innings) {
      throw new NotFoundException('Innings not found');
    }

    if (innings.status !== InningsStatus.IN_PROGRESS) {
      throw new BadRequestException('Innings is not in progress');
    }

    const currentOver = Math.floor(innings.oversCompleted);
    const currentBall = Math.round((innings.oversCompleted - currentOver) * 10);

    const extrasType = dto.extrasType as ExtrasType | null || null;
    const totalRuns = calculateTotalRuns({
      runsScored: dto.runsScored,
      extrasType: extrasType as any,
      extrasRuns: dto.extrasRuns || 0,
    });
    const validDelivery = isValidDelivery(extrasType as any);

    const ball = this.ballRepository.create({
      inningsId,
      overNumber: currentOver + 1,
      ballNumber: validDelivery ? currentBall + 1 : currentBall,
      batsmanId,
      nonStrikerId,
      bowlerId,
      runsScored: dto.runsScored,
      extrasType,
      extrasRuns: dto.extrasRuns || 0,
      totalRuns,
      isWicket: dto.isWicket || false,
      dismissalType: dto.dismissalType,
      dismissedPlayerId: dto.dismissedPlayerId,
      fielderId: dto.fielderId,
      isBoundary: dto.runsScored === 4,
      isSix: dto.runsScored === 6,
      isValidDelivery: validDelivery,
      shotType: dto.shotType,
      wagonWheelAngle: dto.wagonWheelAngle,
      wagonWheelDistance: dto.wagonWheelDistance,
      commentary: dto.commentary,
    });

    await this.ballRepository.save(ball);

    // Update innings totals
    await this.updateInningsAfterBall(innings, ball, validDelivery);

    // Update batsman stats
    await this.updateBatsmanStats(inningsId, batsmanId, ball);

    // Update bowler stats
    await this.updateBowlerStats(inningsId, bowlerId, ball, validDelivery);

    // Handle wicket
    if (dto.isWicket && dto.dismissedPlayerId) {
      await this.handleWicket(inningsId, dto.dismissedPlayerId, dto.dismissalType!, bowlerId, dto.fielderId);
    }

    // Generate auto-commentary
    await this.generateCommentary(innings.match.id, ball, innings.inningsNumber);

    return ball;
  }

  private async updateInningsAfterBall(
    innings: Innings,
    ball: Ball,
    validDelivery: boolean,
  ): Promise<void> {
    innings.totalRuns += ball.totalRuns;

    if (validDelivery) {
      const currentBalls = Math.round((innings.oversCompleted - Math.floor(innings.oversCompleted)) * 10);
      if (currentBalls === 5) {
        innings.oversCompleted = Math.floor(innings.oversCompleted) + 1;
      } else {
        innings.oversCompleted = Math.floor(innings.oversCompleted) + (currentBalls + 1) / 10;
      }
    }

    if (ball.isWicket) {
      innings.wickets += 1;
    }

    // Update extras
    innings.extras += ball.extrasRuns;
    if (ball.extrasType === ExtrasType.WIDE) {
      innings.wides += ball.totalRuns;
    } else if (ball.extrasType === ExtrasType.NO_BALL) {
      innings.noballs += 1;
    } else if (ball.extrasType === ExtrasType.BYE) {
      innings.byes += ball.extrasRuns;
    } else if (ball.extrasType === ExtrasType.LEG_BYE) {
      innings.legByes += ball.extrasRuns;
    }

    await this.inningsRepository.save(innings);
  }

  private async updateBatsmanStats(
    inningsId: string,
    batsmanId: string,
    ball: Ball,
  ): Promise<void> {
    let batsmanInnings = await this.batsmanInningsRepository.findOne({
      where: { inningsId, playerId: batsmanId },
    });

    if (!batsmanInnings) {
      const count = await this.batsmanInningsRepository.count({ where: { inningsId } });
      batsmanInnings = this.batsmanInningsRepository.create({
        inningsId,
        playerId: batsmanId,
        battingPosition: count + 1,
        status: BatsmanStatus.BATTING,
        startedAt: new Date(),
      });
    }

    // Only count valid deliveries and not wide/no-ball
    if (ball.isValidDelivery && ball.extrasType !== ExtrasType.WIDE) {
      batsmanInnings.ballsFaced += 1;
    }

    // Runs scored by batsman (not extras like byes/leg-byes)
    if (!ball.extrasType || ball.extrasType === ExtrasType.NO_BALL) {
      batsmanInnings.runs += ball.runsScored;

      if (ball.runsScored === 0) batsmanInnings.dots += 1;
      if (ball.runsScored === 1) batsmanInnings.singles += 1;
      if (ball.runsScored === 2) batsmanInnings.doubles += 1;
      if (ball.runsScored === 3) batsmanInnings.triples += 1;
      if (ball.isBoundary) batsmanInnings.fours += 1;
      if (ball.isSix) batsmanInnings.sixes += 1;
    }

    // Calculate strike rate
    if (batsmanInnings.ballsFaced > 0) {
      batsmanInnings.strikeRate = (batsmanInnings.runs / batsmanInnings.ballsFaced) * 100;
    }

    await this.batsmanInningsRepository.save(batsmanInnings);
  }

  private async updateBowlerStats(
    inningsId: string,
    bowlerId: string,
    ball: Ball,
    validDelivery: boolean,
  ): Promise<void> {
    let bowlerInnings = await this.bowlerInningsRepository.findOne({
      where: { inningsId, playerId: bowlerId },
    });

    if (!bowlerInnings) {
      const count = await this.bowlerInningsRepository.count({ where: { inningsId } });
      bowlerInnings = this.bowlerInningsRepository.create({
        inningsId,
        playerId: bowlerId,
        bowlingOrder: count + 1,
        status: BowlerStatus.BOWLING,
      });
    }

    bowlerInnings.runs += ball.totalRuns;

    if (ball.extrasType === ExtrasType.WIDE) {
      bowlerInnings.wides += ball.totalRuns;
    } else if (ball.extrasType === ExtrasType.NO_BALL) {
      bowlerInnings.noballs += 1;
    }

    if (ball.isBoundary) bowlerInnings.fours += 1;
    if (ball.isSix) bowlerInnings.sixes += 1;

    if (ball.isWicket && ball.dismissalType && this.isBowlerWicket(ball.dismissalType)) {
      bowlerInnings.wickets += 1;
    }

    if (validDelivery) {
      const currentBalls = Math.round((bowlerInnings.overs - Math.floor(bowlerInnings.overs)) * 10);
      if (currentBalls === 5) {
        bowlerInnings.overs = Math.floor(bowlerInnings.overs) + 1;
      } else {
        bowlerInnings.overs = Math.floor(bowlerInnings.overs) + (currentBalls + 1) / 10;
      }

      if (ball.totalRuns === 0 && !ball.isWicket) {
        bowlerInnings.dots += 1;
      }
    }

    // Calculate economy
    const totalBalls = Math.floor(bowlerInnings.overs) * 6 +
      Math.round((bowlerInnings.overs - Math.floor(bowlerInnings.overs)) * 10);
    if (totalBalls > 0) {
      bowlerInnings.economyRate = (bowlerInnings.runs / totalBalls) * 6;
    }

    await this.bowlerInningsRepository.save(bowlerInnings);
  }

  private isBowlerWicket(dismissalType?: DismissalType): boolean {
    if (!dismissalType) return false;
    const nonBowlerWickets = [
      DismissalType.RUN_OUT,
      DismissalType.RETIRED_HURT,
      DismissalType.RETIRED_OUT,
      DismissalType.TIMED_OUT,
      DismissalType.OBSTRUCTING_THE_FIELD,
    ];
    return !nonBowlerWickets.includes(dismissalType);
  }

  private async handleWicket(
    inningsId: string,
    dismissedPlayerId: string,
    dismissalType: DismissalType,
    bowlerId: string,
    fielderId?: string,
  ): Promise<void> {
    const batsmanInnings = await this.batsmanInningsRepository.findOne({
      where: { inningsId, playerId: dismissedPlayerId },
    });

    if (batsmanInnings) {
      batsmanInnings.status = dismissalType === DismissalType.RETIRED_HURT
        ? BatsmanStatus.RETIRED_HURT
        : BatsmanStatus.OUT;
      batsmanInnings.dismissalType = dismissalType;
      batsmanInnings.dismissedById = this.isBowlerWicket(dismissalType) ? bowlerId : null;
      batsmanInnings.fielderId = fielderId || null;
      batsmanInnings.endedAt = new Date();
      await this.batsmanInningsRepository.save(batsmanInnings);
    }
  }

  private async generateCommentary(
    matchId: string,
    ball: Ball,
    inningsNumber: number,
  ): Promise<void> {
    let text = `${ball.overNumber}.${ball.ballNumber} `;

    if (ball.isWicket) {
      text += `WICKET! ${ball.dismissalType}. `;
    } else if (ball.isSix) {
      text += 'SIX! ';
    } else if (ball.isBoundary) {
      text += 'FOUR! ';
    } else if (ball.extrasType === ExtrasType.WIDE) {
      text += `Wide, ${ball.totalRuns} runs. `;
    } else if (ball.extrasType === ExtrasType.NO_BALL) {
      text += `No ball, ${ball.totalRuns} runs. `;
    } else if (ball.runsScored === 0) {
      text += 'Dot ball. ';
    } else {
      text += `${ball.runsScored} run${ball.runsScored > 1 ? 's' : ''}. `;
    }

    const commentary = this.commentaryRepository.create({
      matchId,
      ballId: ball.id,
      inningsNumber,
      overNumber: ball.overNumber,
      ballNumber: ball.ballNumber,
      type: ball.isWicket ? CommentaryType.WICKET : CommentaryType.BALL,
      text,
      isHighlighted: ball.isWicket || ball.isSix || ball.isBoundary,
    });

    await this.commentaryRepository.save(commentary);
  }

  async getBallsInOver(inningsId: string, overNumber: number): Promise<Ball[]> {
    return this.ballRepository.find({
      where: { inningsId, overNumber },
      relations: ['batsman', 'bowler'],
      order: { ballNumber: 'ASC' },
    });
  }

  async getScorecard(inningsId: string): Promise<{
    batting: BatsmanInnings[];
    bowling: BowlerInnings[];
    innings: Innings;
  }> {
    const [innings, batting, bowling] = await Promise.all([
      this.inningsRepository.findOne({
        where: { id: inningsId },
        relations: ['battingTeam', 'bowlingTeam'],
      }),
      this.batsmanInningsRepository.find({
        where: { inningsId },
        relations: ['player'],
        order: { battingPosition: 'ASC' },
      }),
      this.bowlerInningsRepository.find({
        where: { inningsId },
        relations: ['player'],
        order: { bowlingOrder: 'ASC' },
      }),
    ]);

    if (!innings) {
      throw new NotFoundException('Innings not found');
    }

    return { innings, batting, bowling };
  }

  async undoLastBall(inningsId: string): Promise<void> {
    const lastBall = await this.ballRepository.findOne({
      where: { inningsId },
      order: { createdAt: 'DESC' },
    });

    if (!lastBall) {
      throw new BadRequestException('No balls to undo');
    }

    // This is a simplified undo - a full implementation would need to
    // reverse all the stat changes made by the ball
    await this.ballRepository.remove(lastBall);

    // Recalculate innings totals
    const allBalls = await this.ballRepository.find({ where: { inningsId } });
    const innings = await this.inningsRepository.findOne({ where: { id: inningsId } });

    if (innings) {
      innings.totalRuns = allBalls.reduce((sum, b) => sum + b.totalRuns, 0);
      innings.wickets = allBalls.filter(b => b.isWicket).length;

      const validBalls = allBalls.filter(b => b.isValidDelivery).length;
      innings.oversCompleted = Math.floor(validBalls / 6) + (validBalls % 6) / 10;

      await this.inningsRepository.save(innings);
    }
  }
}
