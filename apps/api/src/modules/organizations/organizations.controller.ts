import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  NotFoundException,
} from '@nestjs/common';
import { OrganizationsService } from './organizations.service';
import { CreateOrganizationDto } from './dto/create-organization.dto';
import { UpdateOrganizationDto } from './dto/update-organization.dto';
import { Public } from '../auth/decorators/public.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../../database/entities/user.entity';

@Controller('organizations')
export class OrganizationsController {
  constructor(private readonly organizationsService: OrganizationsService) {}

  @Roles(UserRole.SUPER_ADMIN)
  @Post()
  async create(@Body() dto: CreateOrganizationDto) {
    return { data: await this.organizationsService.create(dto) };
  }

  @Roles(UserRole.SUPER_ADMIN)
  @Get()
  async findAll() {
    return { data: await this.organizationsService.findAll() };
  }

  @Public()
  @Get(':slug')
  async findBySlug(@Param('slug') slug: string) {
    const org = await this.organizationsService.findBySlug(slug);
    if (!org) {
      throw new NotFoundException('Organization not found');
    }
    return { data: org };
  }

  @Roles(UserRole.SUPER_ADMIN, UserRole.ORG_ADMIN)
  @Patch(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateOrganizationDto) {
    const org = await this.organizationsService.update(id, dto);
    if (!org) {
      throw new NotFoundException('Organization not found');
    }
    return { data: org };
  }
}
