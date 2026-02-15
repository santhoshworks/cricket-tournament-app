import { IsUUID, IsInt, IsBoolean, IsOptional, IsArray, ValidateNested, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export class PlayerXIDto {
  @IsUUID()
  playerId: string;

  @IsInt()
  @Min(1)
  @Max(11)
  battingOrder: number;

  @IsBoolean()
  @IsOptional()
  isCaptain?: boolean;

  @IsBoolean()
  @IsOptional()
  isWicketKeeper?: boolean;
}

export class SetPlayingXIDto {
  @IsUUID()
  teamId: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PlayerXIDto)
  players: PlayerXIDto[];
}
