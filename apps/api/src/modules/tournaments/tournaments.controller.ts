import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  NotFoundException,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { TournamentsService } from './tournaments.service';
import { CreateTournamentDto } from './dto/create-tournament.dto';
import { UpdateTournamentDto } from './dto/update-tournament.dto';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { User, UserRole } from '../../database/entities/user.entity';

@Controller('tournaments')
export class TournamentsController {
  constructor(private readonly tournamentsService: TournamentsService) {}

  @Roles(UserRole.ORG_ADMIN, UserRole.SUPER_ADMIN)
  @Post()
  async create(@CurrentUser() user: User, @Body() dto: CreateTournamentDto) {
    const tournament = await this.tournamentsService.create(user.orgId, user.id, dto);
    return { data: tournament };
  }

  @Get()
  async findAll(@CurrentUser() user: User) {
    const tournaments = await this.tournamentsService.findAll(user.orgId);
    return { data: tournaments };
  }

  @Get(':id')
  async findOne(@CurrentUser() user: User, @Param('id') id: string) {
    const tournament = await this.tournamentsService.findByOrgAndId(user.orgId, id);
    if (!tournament) {
      throw new NotFoundException('Tournament not found');
    }
    return { data: tournament };
  }

  @Roles(UserRole.ORG_ADMIN, UserRole.SUPER_ADMIN)
  @Patch(':id')
  async update(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body() dto: UpdateTournamentDto,
  ) {
    const tournament = await this.tournamentsService.update(user.orgId, id, dto);
    return { data: tournament };
  }

  @Roles(UserRole.ORG_ADMIN, UserRole.SUPER_ADMIN)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(@CurrentUser() user: User, @Param('id') id: string) {
    await this.tournamentsService.delete(user.orgId, id);
  }

  @Post(':id/teams/:teamId')
  async registerTeam(
    @Param('id') id: string,
    @Param('teamId') teamId: string,
    @Body('groupName') groupName?: string,
  ) {
    const registration = await this.tournamentsService.registerTeam(id, teamId, groupName);
    return { data: registration };
  }

  @Roles(UserRole.ORG_ADMIN, UserRole.SUPER_ADMIN)
  @Post(':id/teams/:teamId/approve')
  async approveTeam(@Param('id') id: string, @Param('teamId') teamId: string) {
    const registration = await this.tournamentsService.approveTeam(id, teamId);
    return { data: registration };
  }

  @Get(':id/teams')
  async getTeams(@Param('id') id: string) {
    const teams = await this.tournamentsService.getTeams(id);
    return { data: teams };
  }

  @Get(':id/standings')
  async getStandings(@Param('id') id: string, @Query('group') groupName?: string) {
    const standings = await this.tournamentsService.getStandings(id, groupName);
    return { data: standings };
  }
}
