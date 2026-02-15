import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Player } from '../../database/entities/player.entity';
import { CreatePlayerDto } from './dto/create-player.dto';
import { UpdatePlayerDto } from './dto/update-player.dto';

@Injectable()
export class PlayersService {
  constructor(
    @InjectRepository(Player)
    private readonly playerRepository: Repository<Player>,
  ) {}

  async create(orgId: string, dto: CreatePlayerDto): Promise<Player> {
    const player = this.playerRepository.create({
      ...dto,
      orgId,
      dateOfBirth: dto.dateOfBirth ? new Date(dto.dateOfBirth) : null,
    });
    return this.playerRepository.save(player);
  }

  async findAll(orgId: string): Promise<Player[]> {
    return this.playerRepository.find({
      where: { orgId, isActive: true },
      order: { lastName: 'ASC', firstName: 'ASC' },
    });
  }

  async findById(id: string): Promise<Player | null> {
    return this.playerRepository.findOne({
      where: { id },
      relations: ['user'],
    });
  }

  async findByOrgAndId(orgId: string, id: string): Promise<Player | null> {
    return this.playerRepository.findOne({ where: { id, orgId } });
  }

  async findByUserId(userId: string): Promise<Player | null> {
    return this.playerRepository.findOne({ where: { userId } });
  }

  async update(orgId: string, id: string, dto: UpdatePlayerDto): Promise<Player> {
    const player = await this.findByOrgAndId(orgId, id);
    if (!player) {
      throw new NotFoundException('Player not found');
    }

    if (dto.dateOfBirth) {
      player.dateOfBirth = new Date(dto.dateOfBirth);
    }

    Object.assign(player, dto);
    return this.playerRepository.save(player);
  }

  async deactivate(orgId: string, id: string): Promise<void> {
    const player = await this.findByOrgAndId(orgId, id);
    if (!player) {
      throw new NotFoundException('Player not found');
    }

    player.isActive = false;
    await this.playerRepository.save(player);
  }

  async search(orgId: string, query: string): Promise<Player[]> {
    return this.playerRepository
      .createQueryBuilder('player')
      .where('player.orgId = :orgId', { orgId })
      .andWhere('player.isActive = :isActive', { isActive: true })
      .andWhere(
        '(player.firstName ILIKE :query OR player.lastName ILIKE :query OR player.displayName ILIKE :query)',
        { query: `%${query}%` },
      )
      .orderBy('player.lastName', 'ASC')
      .addOrderBy('player.firstName', 'ASC')
      .limit(20)
      .getMany();
  }
}
