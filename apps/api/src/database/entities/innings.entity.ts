import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Match } from './match.entity';
import { Team } from './team.entity';

export enum InningsStatus {
  NOT_STARTED = 'not_started',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  DECLARED = 'declared',
  FORFEITED = 'forfeited',
}

@Entity('innings')
export class Innings {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'match_id' })
  matchId: string;

  @ManyToOne(() => Match)
  @JoinColumn({ name: 'match_id' })
  match: Match;

  @Column({ name: 'innings_number', type: 'int' })
  inningsNumber: number;

  @Column({ name: 'batting_team_id' })
  battingTeamId: string;

  @ManyToOne(() => Team)
  @JoinColumn({ name: 'batting_team_id' })
  battingTeam: Team;

  @Column({ name: 'bowling_team_id' })
  bowlingTeamId: string;

  @ManyToOne(() => Team)
  @JoinColumn({ name: 'bowling_team_id' })
  bowlingTeam: Team;

  @Column({
    type: 'enum',
    enum: InningsStatus,
    default: InningsStatus.NOT_STARTED,
  })
  status: InningsStatus;

  @Column({ name: 'total_runs', type: 'int', default: 0 })
  totalRuns: number;

  @Column({ type: 'int', default: 0 })
  wickets: number;

  @Column({ name: 'overs_completed', type: 'decimal', precision: 4, scale: 1, default: 0 })
  oversCompleted: number;

  @Column({ type: 'int', default: 0 })
  extras: number;

  @Column({ type: 'int', default: 0 })
  wides: number;

  @Column({ type: 'int', default: 0 })
  noballs: number;

  @Column({ type: 'int', default: 0 })
  byes: number;

  @Column({ name: 'leg_byes', type: 'int', default: 0 })
  legByes: number;

  @Column({ type: 'int', default: 0 })
  penalties: number;

  @Column({ type: 'int', nullable: true })
  target: number | null;

  @Column({ name: 'current_striker_id', nullable: true })
  currentStrikerId: string | null;

  @Column({ name: 'current_non_striker_id', nullable: true })
  currentNonStrikerId: string | null;

  @Column({ name: 'current_bowler_id', nullable: true })
  currentBowlerId: string | null;

  @Column({ name: 'is_super_over', default: false })
  isSuperOver: boolean;

  @Column({ name: 'started_at', type: 'timestamp', nullable: true })
  startedAt: Date | null;

  @Column({ name: 'ended_at', type: 'timestamp', nullable: true })
  endedAt: Date | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
