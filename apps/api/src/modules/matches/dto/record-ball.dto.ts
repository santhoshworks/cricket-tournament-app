import {
  IsString,
  IsOptional,
  IsUUID,
  IsInt,
  IsBoolean,
  IsEnum,
  Min,
  Max,
} from 'class-validator';
import { DismissalType, ExtrasType, ShotType } from '../../../database/entities/ball.entity';

export class RecordBallDto {
  @IsInt()
  @Min(0)
  @Max(6)
  runsScored: number;

  @IsEnum(ExtrasType)
  @IsOptional()
  extrasType?: ExtrasType;

  @IsInt()
  @Min(0)
  @Max(7)
  @IsOptional()
  extrasRuns?: number;

  @IsBoolean()
  @IsOptional()
  isWicket?: boolean;

  @IsEnum(DismissalType)
  @IsOptional()
  dismissalType?: DismissalType;

  @IsUUID()
  @IsOptional()
  dismissedPlayerId?: string;

  @IsUUID()
  @IsOptional()
  fielderId?: string;

  @IsEnum(ShotType)
  @IsOptional()
  shotType?: ShotType;

  @IsInt()
  @Min(0)
  @Max(360)
  @IsOptional()
  wagonWheelAngle?: number;

  @IsInt()
  @Min(0)
  @Max(100)
  @IsOptional()
  wagonWheelDistance?: number;

  @IsString()
  @IsOptional()
  commentary?: string;
}
