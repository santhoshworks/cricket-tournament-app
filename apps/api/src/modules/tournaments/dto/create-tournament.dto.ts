import {
  IsString,
  IsNotEmpty,
  IsEnum,
  IsInt,
  IsOptional,
  IsDateString,
  IsObject,
  Min,
  Max,
} from 'class-validator';
import { TournamentFormat } from '../../../database/entities/tournament.entity';

export class CreateTournamentDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsEnum(TournamentFormat)
  @IsOptional()
  format?: TournamentFormat;

  @IsInt()
  @Min(1)
  @Max(50)
  oversPerInnings: number;

  @IsInt()
  @Min(0)
  @Max(20)
  @IsOptional()
  powerplayOvers?: number;

  @IsInt()
  @Min(2)
  @Max(64)
  maxTeams: number;

  @IsInt()
  @Min(2)
  @Max(15)
  @IsOptional()
  playersPerTeam?: number;

  @IsDateString()
  startDate: string;

  @IsDateString()
  @IsOptional()
  endDate?: string;

  @IsDateString()
  @IsOptional()
  registrationDeadline?: string;

  @IsObject()
  @IsOptional()
  rules?: Record<string, any>;

  @IsObject()
  @IsOptional()
  prizes?: Record<string, any>;

  @IsString()
  @IsOptional()
  bannerUrl?: string;

  @IsString()
  @IsOptional()
  logoUrl?: string;
}
