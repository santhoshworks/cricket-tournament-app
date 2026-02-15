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

@Controller('organizations')
export class OrganizationsController {
  constructor(private readonly organizationsService: OrganizationsService) {}

  @Post()
  async create(@Body() dto: CreateOrganizationDto) {
    return { data: await this.organizationsService.create(dto) };
  }

  @Get()
  async findAll() {
    return { data: await this.organizationsService.findAll() };
  }

  @Get(':slug')
  async findBySlug(@Param('slug') slug: string) {
    const org = await this.organizationsService.findBySlug(slug);
    if (!org) {
      throw new NotFoundException('Organization not found');
    }
    return { data: org };
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateOrganizationDto) {
    const org = await this.organizationsService.update(id, dto);
    if (!org) {
      throw new NotFoundException('Organization not found');
    }
    return { data: org };
  }
}
