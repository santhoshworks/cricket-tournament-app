import { IsString, IsNotEmpty, Matches, IsOptional, IsObject } from 'class-validator';

export class CreateOrganizationDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @Matches(/^[a-z0-9-]+$/, { message: 'Slug must be lowercase alphanumeric with hyphens' })
  slug: string;

  @IsObject()
  @IsOptional()
  branding?: Record<string, any>;

  @IsObject()
  @IsOptional()
  settings?: Record<string, any>;
}
