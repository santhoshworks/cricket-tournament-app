import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Tournament } from './tournament.entity';
import { Team } from './team.entity';
import { Venue } from './venue.entity';

export enum MatchStatus {
  SCHEDULED = 'scheduled',
  TOSS = 'toss',
  IN_PROGRESS = 'in_progress',
  INNINGS_BREAK = 'innings_break',
  COMPLETED = 'completed',
  ABANDONED = 'abandoned',
  CANCELLED = 'cancelled',
  NO_RESULT = 'no_result',
}

export enum MatchType {
  LEAGUE = 'league',
  QUARTER_FINAL = 'quarter_final',
  SEMI_FINAL = 'semi_final',
  FINAL = 'final',
  PLAYOFF = 'playoff',
  FRIENDLY = 'friendly',
}

@Entity('matches')
export class Match {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'tournament_id' })
  tournamentId: string;

  @ManyToOne(() => Tournament)
  @JoinColumn({ name: 'tournament_id' })
  tournament: Tournament;

  @Column({ name: 'match_number', type: 'int' })
  matchNumber: number;

  @Column({
    name: 'match_type',
    type: 'enum',
    enum: MatchType,
    default: MatchType.LEAGUE,
  })
  matchType: MatchType;

  @Column({ name: 'team1_id' })
  team1Id: string;

  @ManyToOne(() => Team)
  @JoinColumn({ name: 'team1_id' })
  team1: Team;

  @Column({ name: 'team2_id' })
  team2Id: string;

  @ManyToOne(() => Team)
  @JoinColumn({ name: 'team2_id' })
  team2: Team;

  @Column({ name: 'venue_id', nullable: true })
  venueId: string | null;

  @ManyToOne(() => Venue, { nullable: true })
  @JoinColumn({ name: 'venue_id' })
  venue: Venue | null;

  @Column({ name: 'scheduled_at', type: 'timestamp' })
  scheduledAt: Date;

  @Column({ name: 'started_at', type: 'timestamp', nullable: true })
  startedAt: Date | null;

  @Column({ name: 'ended_at', type: 'timestamp', nullable: true })
  endedAt: Date | null;

  @Column({
    type: 'enum',
    enum: MatchStatus,
    default: MatchStatus.SCHEDULED,
  })
  status: MatchStatus;

  @Column({ name: 'overs_per_innings', type: 'int' })
  oversPerInnings: number;

  @Column({ name: 'winner_id', nullable: true })
  winnerId: string | null;

  @ManyToOne(() => Team, { nullable: true })
  @JoinColumn({ name: 'winner_id' })
  winner: Team | null;

  @Column({ type: 'text', nullable: true })
  result: string | null;

  @Column({ name: 'man_of_match_id', nullable: true })
  manOfMatchId: string | null;

  @Column({ name: 'is_super_over', default: false })
  isSuperOver: boolean;

  @Column({ name: 'group_name', length: 50, nullable: true })
  groupName: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
