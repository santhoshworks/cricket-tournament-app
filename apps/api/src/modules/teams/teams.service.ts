import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Team } from '../../database/entities/team.entity';
import { TeamPlayer } from '../../database/entities/team-player.entity';
import { CreateTeamDto } from './dto/create-team.dto';
import { UpdateTeamDto } from './dto/update-team.dto';

@Injectable()
export class TeamsService {
  constructor(
    @InjectRepository(Team)
    private readonly teamRepository: Repository<Team>,
    @InjectRepository(TeamPlayer)
    private readonly teamPlayerRepository: Repository<TeamPlayer>,
  ) {}

  async create(orgId: string, dto: CreateTeamDto): Promise<Team> {
    const team = this.teamRepository.create({
      ...dto,
      orgId,
    });
    return this.teamRepository.save(team);
  }

  async findAll(orgId: string): Promise<Team[]> {
    return this.teamRepository.find({
      where: { orgId, isActive: true },
      order: { name: 'ASC' },
    });
  }

  async findById(id: string): Promise<Team | null> {
    return this.teamRepository.findOne({
      where: { id },
      relations: ['manager'],
    });
  }

  async findByOrgAndId(orgId: string, id: string): Promise<Team | null> {
    return this.teamRepository.findOne({ where: { id, orgId } });
  }

  async update(orgId: string, id: string, dto: UpdateTeamDto): Promise<Team> {
    const team = await this.findByOrgAndId(orgId, id);
    if (!team) {
      throw new NotFoundException('Team not found');
    }

    Object.assign(team, dto);
    return this.teamRepository.save(team);
  }

  async deactivate(orgId: string, id: string): Promise<void> {
    const team = await this.findByOrgAndId(orgId, id);
    if (!team) {
      throw new NotFoundException('Team not found');
    }

    team.isActive = false;
    await this.teamRepository.save(team);
  }

  async addPlayer(teamId: string, playerId: string, jerseyNumber?: number): Promise<TeamPlayer> {
    const teamPlayer = this.teamPlayerRepository.create({
      teamId,
      playerId,
      jerseyNumber,
    });
    return this.teamPlayerRepository.save(teamPlayer);
  }

  async removePlayer(teamId: string, playerId: string): Promise<void> {
    const teamPlayer = await this.teamPlayerRepository.findOne({
      where: { teamId, playerId },
    });

    if (!teamPlayer) {
      throw new NotFoundException('Player not in team');
    }

    teamPlayer.isActive = false;
    await this.teamPlayerRepository.save(teamPlayer);
  }

  async getPlayers(teamId: string): Promise<TeamPlayer[]> {
    return this.teamPlayerRepository.find({
      where: { teamId, isActive: true },
      relations: ['player'],
    });
  }
}
