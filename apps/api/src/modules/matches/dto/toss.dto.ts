import { IsUUID, IsEnum, IsString, IsOptional } from 'class-validator';
import { TossDecision } from '../../../database/entities/toss.entity';

export class RecordTossDto {
  @IsUUID()
  winnerId: string;

  @IsEnum(TossDecision)
  decision: TossDecision;

  @IsUUID()
  @IsOptional()
  coinHeadsTeamId?: string;

  @IsString()
  @IsOptional()
  coinResult?: string;
}
