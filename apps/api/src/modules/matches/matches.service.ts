import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Match, MatchStatus } from '../../database/entities/match.entity';
import { Toss, TossDecision } from '../../database/entities/toss.entity';
import { PlayingXI } from '../../database/entities/playing-xi.entity';
import { Innings, InningsStatus } from '../../database/entities/innings.entity';
import { CreateMatchDto } from './dto/create-match.dto';
import { RecordTossDto } from './dto/toss.dto';
import { SetPlayingXIDto } from './dto/playing-xi.dto';

@Injectable()
export class MatchesService {
  constructor(
    @InjectRepository(Match)
    private readonly matchRepository: Repository<Match>,
    @InjectRepository(Toss)
    private readonly tossRepository: Repository<Toss>,
    @InjectRepository(PlayingXI)
    private readonly playingXIRepository: Repository<PlayingXI>,
    @InjectRepository(Innings)
    private readonly inningsRepository: Repository<Innings>,
  ) {}

  async create(dto: CreateMatchDto): Promise<Match> {
    const match = this.matchRepository.create({
      ...dto,
      scheduledAt: new Date(dto.scheduledAt),
    });
    return this.matchRepository.save(match);
  }

  async findById(id: string): Promise<Match | null> {
    return this.matchRepository.findOne({
      where: { id },
      relations: ['team1', 'team2', 'venue', 'tournament'],
    });
  }

  async findByTournament(tournamentId: string): Promise<Match[]> {
    return this.matchRepository.find({
      where: { tournamentId },
      relations: ['team1', 'team2', 'venue'],
      order: { matchNumber: 'ASC' },
    });
  }

  async getLiveMatches(orgId: string): Promise<Match[]> {
    return this.matchRepository
      .createQueryBuilder('match')
      .innerJoin('match.tournament', 'tournament')
      .where('tournament.orgId = :orgId', { orgId })
      .andWhere('match.status = :status', { status: MatchStatus.IN_PROGRESS })
      .leftJoinAndSelect('match.team1', 'team1')
      .leftJoinAndSelect('match.team2', 'team2')
      .orderBy('match.startedAt', 'DESC')
      .getMany();
  }

  async recordToss(matchId: string, dto: RecordTossDto): Promise<Toss> {
    const match = await this.findById(matchId);
    if (!match) {
      throw new NotFoundException('Match not found');
    }

    if (match.status !== MatchStatus.SCHEDULED && match.status !== MatchStatus.TOSS) {
      throw new BadRequestException('Toss can only be recorded for scheduled matches');
    }

    const toss = this.tossRepository.create({
      matchId,
      ...dto,
    });

    await this.matchRepository.update(matchId, { status: MatchStatus.TOSS });

    return this.tossRepository.save(toss);
  }

  async getToss(matchId: string): Promise<Toss | null> {
    return this.tossRepository.findOne({
      where: { matchId },
      relations: ['winner'],
    });
  }

  async setPlayingXI(matchId: string, dto: SetPlayingXIDto): Promise<PlayingXI[]> {
    const match = await this.findById(matchId);
    if (!match) {
      throw new NotFoundException('Match not found');
    }

    if (dto.players.length !== 11) {
      throw new BadRequestException('Playing XI must have exactly 11 players');
    }

    // Remove existing entries
    await this.playingXIRepository.delete({ matchId, teamId: dto.teamId });

    const playingXI = dto.players.map((p) =>
      this.playingXIRepository.create({
        matchId,
        teamId: dto.teamId,
        ...p,
      }),
    );

    return this.playingXIRepository.save(playingXI);
  }

  async getPlayingXI(matchId: string, teamId: string): Promise<PlayingXI[]> {
    return this.playingXIRepository.find({
      where: { matchId, teamId },
      relations: ['player'],
      order: { battingOrder: 'ASC' },
    });
  }

  async startMatch(matchId: string): Promise<Match> {
    const match = await this.findById(matchId);
    if (!match) {
      throw new NotFoundException('Match not found');
    }

    const toss = await this.getToss(matchId);
    if (!toss) {
      throw new BadRequestException('Toss must be recorded before starting match');
    }

    // Determine batting/bowling teams
    const battingTeamId = toss.decision === TossDecision.BAT ? toss.winnerId :
      (toss.winnerId === match.team1Id ? match.team2Id : match.team1Id);
    const bowlingTeamId = battingTeamId === match.team1Id ? match.team2Id : match.team1Id;

    // Create first innings
    const innings = this.inningsRepository.create({
      matchId,
      inningsNumber: 1,
      battingTeamId,
      bowlingTeamId,
      status: InningsStatus.IN_PROGRESS,
      startedAt: new Date(),
    });
    await this.inningsRepository.save(innings);

    match.status = MatchStatus.IN_PROGRESS;
    match.startedAt = new Date();
    return this.matchRepository.save(match);
  }

  async getInnings(matchId: string): Promise<Innings[]> {
    return this.inningsRepository.find({
      where: { matchId },
      relations: ['battingTeam', 'bowlingTeam'],
      order: { inningsNumber: 'ASC' },
    });
  }

  async getCurrentInnings(matchId: string): Promise<Innings | null> {
    return this.inningsRepository.findOne({
      where: { matchId, status: InningsStatus.IN_PROGRESS },
      relations: ['battingTeam', 'bowlingTeam'],
    });
  }

  async endInnings(inningsId: string): Promise<Innings> {
    const innings = await this.inningsRepository.findOne({
      where: { id: inningsId },
      relations: ['match'],
    });

    if (!innings) {
      throw new NotFoundException('Innings not found');
    }

    innings.status = InningsStatus.COMPLETED;
    innings.endedAt = new Date();
    await this.inningsRepository.save(innings);

    // Check if this was the last innings
    if (innings.inningsNumber === 2) {
      await this.completeMatch(innings.matchId);
    } else {
      // Start second innings
      const match = innings.match;
      const secondInnings = this.inningsRepository.create({
        matchId: match.id,
        inningsNumber: 2,
        battingTeamId: innings.bowlingTeamId,
        bowlingTeamId: innings.battingTeamId,
        target: innings.totalRuns + 1,
        status: InningsStatus.IN_PROGRESS,
        startedAt: new Date(),
      });
      await this.inningsRepository.save(secondInnings);
      await this.matchRepository.update(match.id, { status: MatchStatus.INNINGS_BREAK });
    }

    return innings;
  }

  private async completeMatch(matchId: string): Promise<void> {
    const innings = await this.inningsRepository.find({
      where: { matchId },
      order: { inningsNumber: 'ASC' },
    });

    const firstInnings = innings[0];
    const secondInnings = innings[1];

    let winnerId: string | null = null;
    let result: string;

    if (secondInnings.totalRuns > firstInnings.totalRuns) {
      winnerId = secondInnings.battingTeamId;
      const wicketsLeft = 10 - secondInnings.wickets;
      result = `${wicketsLeft} wicket${wicketsLeft > 1 ? 's' : ''} win`;
    } else if (firstInnings.totalRuns > secondInnings.totalRuns) {
      winnerId = firstInnings.battingTeamId;
      const runsDiff = firstInnings.totalRuns - secondInnings.totalRuns;
      result = `${runsDiff} run${runsDiff > 1 ? 's' : ''} win`;
    } else {
      result = 'Match tied';
    }

    await this.matchRepository.update(matchId, {
      status: MatchStatus.COMPLETED,
      winnerId,
      result,
      endedAt: new Date(),
    });
  }
}
