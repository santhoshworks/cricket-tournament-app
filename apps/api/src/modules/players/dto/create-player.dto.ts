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
import { PlayerRole, BattingStyle, BowlingStyle } from '../../../database/entities/player.entity';

export class CreatePlayerDto {
  @IsUUID()
  @IsOptional()
  userId?: string;

  @IsString()
  @IsNotEmpty()
  firstName: string;

  @IsString()
  @IsNotEmpty()
  lastName: string;

  @IsString()
  @IsOptional()
  displayName?: string;

  @IsInt()
  @Min(0)
  @Max(999)
  @IsOptional()
  jerseyNumber?: number;

  @IsDateString()
  @IsOptional()
  dateOfBirth?: string;

  @IsString()
  @IsOptional()
  phone?: string;

  @IsString()
  @IsOptional()
  avatarUrl?: string;

  @IsEnum(PlayerRole)
  @IsOptional()
  role?: PlayerRole;

  @IsEnum(BattingStyle)
  @IsOptional()
  battingStyle?: BattingStyle;

  @IsEnum(BowlingStyle)
  @IsOptional()
  bowlingStyle?: BowlingStyle;
}
