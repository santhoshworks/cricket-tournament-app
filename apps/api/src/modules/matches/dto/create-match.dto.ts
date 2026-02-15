import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsUUID,
  IsInt,
  IsDateString,
  IsEnum,
  Min,
  Max,
} from 'class-validator';
import { MatchType } from '../../../database/entities/match.entity';

export class CreateMatchDto {
  @IsUUID()
  tournamentId: string;

  @IsInt()
  @Min(1)
  matchNumber: number;

  @IsEnum(MatchType)
  @IsOptional()
  matchType?: MatchType;

  @IsUUID()
  team1Id: string;

  @IsUUID()
  team2Id: string;

  @IsUUID()
  @IsOptional()
  venueId?: string;

  @IsDateString()
  scheduledAt: string;

  @IsInt()
  @Min(1)
  @Max(50)
  oversPerInnings: number;

  @IsString()
  @IsOptional()
  groupName?: string;
}
