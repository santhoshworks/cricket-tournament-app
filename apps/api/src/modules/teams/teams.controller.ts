import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  NotFoundException,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { TeamsService } from './teams.service';
import { CreateTeamDto } from './dto/create-team.dto';
import { UpdateTeamDto } from './dto/update-team.dto';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { User, UserRole } from '../../database/entities/user.entity';

@Controller('teams')
export class TeamsController {
  constructor(private readonly teamsService: TeamsService) {}

  @Roles(UserRole.ORG_ADMIN, UserRole.SUPER_ADMIN, UserRole.TEAM_MANAGER)
  @Post()
  async create(@CurrentUser() user: User, @Body() dto: CreateTeamDto) {
    const team = await this.teamsService.create(user.orgId, dto);
    return { data: team };
  }

  @Get()
  async findAll(@CurrentUser() user: User) {
    const teams = await this.teamsService.findAll(user.orgId);
    return { data: teams };
  }

  @Get(':id')
  async findOne(@CurrentUser() user: User, @Param('id') id: string) {
    const team = await this.teamsService.findByOrgAndId(user.orgId, id);
    if (!team) {
      throw new NotFoundException('Team not found');
    }
    return { data: team };
  }

  @Roles(UserRole.ORG_ADMIN, UserRole.SUPER_ADMIN, UserRole.TEAM_MANAGER)
  @Patch(':id')
  async update(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body() dto: UpdateTeamDto,
  ) {
    const team = await this.teamsService.update(user.orgId, id, dto);
    return { data: team };
  }

  @Roles(UserRole.ORG_ADMIN, UserRole.SUPER_ADMIN)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(@CurrentUser() user: User, @Param('id') id: string) {
    await this.teamsService.deactivate(user.orgId, id);
  }

  @Get(':id/players')
  async getPlayers(@Param('id') id: string) {
    const players = await this.teamsService.getPlayers(id);
    return { data: players };
  }

  @Roles(UserRole.ORG_ADMIN, UserRole.SUPER_ADMIN, UserRole.TEAM_MANAGER)
  @Post(':id/players/:playerId')
  async addPlayer(
    @Param('id') id: string,
    @Param('playerId') playerId: string,
    @Body('jerseyNumber') jerseyNumber?: number,
  ) {
    const teamPlayer = await this.teamsService.addPlayer(id, playerId, jerseyNumber);
    return { data: teamPlayer };
  }

  @Roles(UserRole.ORG_ADMIN, UserRole.SUPER_ADMIN, UserRole.TEAM_MANAGER)
  @Delete(':id/players/:playerId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async removePlayer(@Param('id') id: string, @Param('playerId') playerId: string) {
    await this.teamsService.removePlayer(id, playerId);
  }
}
