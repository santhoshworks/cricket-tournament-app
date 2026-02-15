import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  NotFoundException,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { MatchesService } from './matches.service';
import { CreateMatchDto } from './dto/create-match.dto';
import { RecordTossDto } from './dto/toss.dto';
import { SetPlayingXIDto } from './dto/playing-xi.dto';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { User, UserRole } from '../../database/entities/user.entity';

@Controller('matches')
export class MatchesController {
  constructor(private readonly matchesService: MatchesService) {}

  @Roles(UserRole.ORG_ADMIN, UserRole.SUPER_ADMIN)
  @Post()
  async create(@Body() dto: CreateMatchDto) {
    const match = await this.matchesService.create(dto);
    return { data: match };
  }

  @Get('live')
  async getLiveMatches(@CurrentUser() user: User) {
    const matches = await this.matchesService.getLiveMatches(user.orgId);
    return { data: matches };
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const match = await this.matchesService.findById(id);
    if (!match) {
      throw new NotFoundException('Match not found');
    }
    return { data: match };
  }

  @Get('tournament/:tournamentId')
  async findByTournament(@Param('tournamentId') tournamentId: string) {
    const matches = await this.matchesService.findByTournament(tournamentId);
    return { data: matches };
  }

  @Roles(UserRole.ORG_ADMIN, UserRole.SUPER_ADMIN, UserRole.SCORER)
  @Post(':id/toss')
  async recordToss(@Param('id') id: string, @Body() dto: RecordTossDto) {
    const toss = await this.matchesService.recordToss(id, dto);
    return { data: toss };
  }

  @Get(':id/toss')
  async getToss(@Param('id') id: string) {
    const toss = await this.matchesService.getToss(id);
    return { data: toss };
  }

  @Roles(UserRole.ORG_ADMIN, UserRole.SUPER_ADMIN, UserRole.TEAM_MANAGER, UserRole.SCORER)
  @Post(':id/playing-xi')
  async setPlayingXI(@Param('id') id: string, @Body() dto: SetPlayingXIDto) {
    const playingXI = await this.matchesService.setPlayingXI(id, dto);
    return { data: playingXI };
  }

  @Get(':id/playing-xi/:teamId')
  async getPlayingXI(@Param('id') id: string, @Param('teamId') teamId: string) {
    const playingXI = await this.matchesService.getPlayingXI(id, teamId);
    return { data: playingXI };
  }

  @Roles(UserRole.ORG_ADMIN, UserRole.SUPER_ADMIN, UserRole.SCORER)
  @Post(':id/start')
  @HttpCode(HttpStatus.OK)
  async startMatch(@Param('id') id: string) {
    const match = await this.matchesService.startMatch(id);
    return { data: match };
  }

  @Get(':id/innings')
  async getInnings(@Param('id') id: string) {
    const innings = await this.matchesService.getInnings(id);
    return { data: innings };
  }

  @Get(':id/innings/current')
  async getCurrentInnings(@Param('id') id: string) {
    const innings = await this.matchesService.getCurrentInnings(id);
    return { data: innings };
  }

  @Roles(UserRole.ORG_ADMIN, UserRole.SUPER_ADMIN, UserRole.SCORER)
  @Post('innings/:inningsId/end')
  @HttpCode(HttpStatus.OK)
  async endInnings(@Param('inningsId') inningsId: string) {
    const innings = await this.matchesService.endInnings(inningsId);
    return { data: innings };
  }
}
