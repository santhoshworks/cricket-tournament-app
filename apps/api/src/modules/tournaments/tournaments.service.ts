import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Tournament, TournamentStatus } from '../../database/entities/tournament.entity';
import { TournamentTeam, RegistrationStatus } from '../../database/entities/tournament-team.entity';
import { TournamentStandings } from '../../database/entities/tournament-standings.entity';
import { CreateTournamentDto } from './dto/create-tournament.dto';
import { UpdateTournamentDto } from './dto/update-tournament.dto';

@Injectable()
export class TournamentsService {
  constructor(
    @InjectRepository(Tournament)
    private readonly tournamentRepository: Repository<Tournament>,
    @InjectRepository(TournamentTeam)
    private readonly tournamentTeamRepository: Repository<TournamentTeam>,
    @InjectRepository(TournamentStandings)
    private readonly standingsRepository: Repository<TournamentStandings>,
  ) {}

  async create(orgId: string, userId: string, dto: CreateTournamentDto): Promise<Tournament> {
    const tournament = this.tournamentRepository.create({
      ...dto,
      orgId,
      createdBy: userId,
      startDate: new Date(dto.startDate),
      endDate: dto.endDate ? new Date(dto.endDate) : null,
      registrationDeadline: dto.registrationDeadline
        ? new Date(dto.registrationDeadline)
        : null,
    });
    return this.tournamentRepository.save(tournament);
  }

  async findAll(orgId: string): Promise<Tournament[]> {
    return this.tournamentRepository.find({
      where: { orgId },
      order: { startDate: 'DESC' },
    });
  }

  async findById(id: string): Promise<Tournament | null> {
    return this.tournamentRepository.findOne({
      where: { id },
      relations: ['organization'],
    });
  }

  async findByOrgAndId(orgId: string, id: string): Promise<Tournament | null> {
    return this.tournamentRepository.findOne({ where: { id, orgId } });
  }

  async update(
    orgId: string,
    id: string,
    dto: UpdateTournamentDto,
  ): Promise<Tournament> {
    const tournament = await this.findByOrgAndId(orgId, id);
    if (!tournament) {
      throw new NotFoundException('Tournament not found');
    }

    if (dto.startDate) {
      tournament.startDate = new Date(dto.startDate);
    }
    if (dto.endDate) {
      tournament.endDate = new Date(dto.endDate);
    }
    if (dto.registrationDeadline) {
      tournament.registrationDeadline = new Date(dto.registrationDeadline);
    }

    Object.assign(tournament, dto);
    return this.tournamentRepository.save(tournament);
  }

  async delete(orgId: string, id: string): Promise<void> {
    const tournament = await this.findByOrgAndId(orgId, id);
    if (!tournament) {
      throw new NotFoundException('Tournament not found');
    }

    if (tournament.status !== TournamentStatus.DRAFT) {
      throw new ForbiddenException('Can only delete tournaments in draft status');
    }

    await this.tournamentRepository.remove(tournament);
  }

  async registerTeam(
    tournamentId: string,
    teamId: string,
    groupName?: string,
  ): Promise<TournamentTeam> {
    const existing = await this.tournamentTeamRepository.findOne({
      where: { tournamentId, teamId },
    });

    if (existing) {
      throw new ForbiddenException('Team already registered');
    }

    const registration = this.tournamentTeamRepository.create({
      tournamentId,
      teamId,
      groupName,
    });
    return this.tournamentTeamRepository.save(registration);
  }

  async approveTeam(tournamentId: string, teamId: string): Promise<TournamentTeam> {
    const registration = await this.tournamentTeamRepository.findOne({
      where: { tournamentId, teamId },
    });

    if (!registration) {
      throw new NotFoundException('Team registration not found');
    }

    registration.registrationStatus = RegistrationStatus.APPROVED;
    return this.tournamentTeamRepository.save(registration);
  }

  async getTeams(tournamentId: string): Promise<TournamentTeam[]> {
    return this.tournamentTeamRepository.find({
      where: { tournamentId },
      relations: ['team'],
    });
  }

  async getStandings(tournamentId: string, groupName?: string): Promise<TournamentStandings[]> {
    const query: any = { tournamentId };
    if (groupName) {
      query.groupName = groupName;
    }

    return this.standingsRepository.find({
      where: query,
      relations: ['team'],
      order: { position: 'ASC' },
    });
  }

  async initializeStandings(tournamentId: string): Promise<void> {
    const teams = await this.tournamentTeamRepository.find({
      where: { tournamentId, registrationStatus: RegistrationStatus.APPROVED },
    });

    const standings = teams.map((tt, index) =>
      this.standingsRepository.create({
        tournamentId,
        teamId: tt.teamId,
        groupName: tt.groupName,
        position: index + 1,
      }),
    );

    await this.standingsRepository.save(standings);
  }
}
