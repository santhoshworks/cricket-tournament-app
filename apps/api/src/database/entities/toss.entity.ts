import {
  Entity,
  PrimaryColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Match } from './match.entity';
import { Team } from './team.entity';

export enum TossDecision {
  BAT = 'bat',
  BOWL = 'bowl',
}

@Entity('tosses')
export class Toss {
  @PrimaryColumn({ name: 'match_id', type: 'uuid' })
  matchId: string;

  @ManyToOne(() => Match)
  @JoinColumn({ name: 'match_id' })
  match: Match;

  @Column({ name: 'winner_id' })
  winnerId: string;

  @ManyToOne(() => Team)
  @JoinColumn({ name: 'winner_id' })
  winner: Team;

  @Column({
    type: 'enum',
    enum: TossDecision,
  })
  decision: TossDecision;

  @Column({ name: 'coin_heads_team_id', nullable: true })
  coinHeadsTeamId: string | null;

  @Column({ name: 'coin_result', length: 10, nullable: true })
  coinResult: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
