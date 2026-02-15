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
import { PlayersService } from './players.service';
import { CreatePlayerDto } from './dto/create-player.dto';
import { UpdatePlayerDto } from './dto/update-player.dto';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { User, UserRole } from '../../database/entities/user.entity';

@Controller('players')
export class PlayersController {
  constructor(private readonly playersService: PlayersService) {}

  @Roles(UserRole.ORG_ADMIN, UserRole.SUPER_ADMIN, UserRole.TEAM_MANAGER)
  @Post()
  async create(@CurrentUser() user: User, @Body() dto: CreatePlayerDto) {
    const player = await this.playersService.create(user.orgId, dto);
    return { data: player };
  }

  @Get()
  async findAll(@CurrentUser() user: User, @Query('q') query?: string) {
    if (query) {
      const players = await this.playersService.search(user.orgId, query);
      return { data: players };
    }
    const players = await this.playersService.findAll(user.orgId);
    return { data: players };
  }

  @Get(':id')
  async findOne(@CurrentUser() user: User, @Param('id') id: string) {
    const player = await this.playersService.findByOrgAndId(user.orgId, id);
    if (!player) {
      throw new NotFoundException('Player not found');
    }
    return { data: player };
  }

  @Roles(UserRole.ORG_ADMIN, UserRole.SUPER_ADMIN, UserRole.TEAM_MANAGER)
  @Patch(':id')
  async update(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body() dto: UpdatePlayerDto,
  ) {
    const player = await this.playersService.update(user.orgId, id, dto);
    return { data: player };
  }

  @Roles(UserRole.ORG_ADMIN, UserRole.SUPER_ADMIN)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(@CurrentUser() user: User, @Param('id') id: string) {
    await this.playersService.deactivate(user.orgId, id);
  }
}
