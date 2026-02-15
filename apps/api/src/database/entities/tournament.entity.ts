import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Organization } from './organization.entity';

export enum TournamentFormat {
  LEAGUE = 'league',
  KNOCKOUT = 'knockout',
  GROUP_KNOCKOUT = 'group_knockout',
  SUPER_LEAGUE = 'super_league',
}

export enum TournamentStatus {
  DRAFT = 'draft',
  UPCOMING = 'upcoming',
  ONGOING = 'ongoing',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

@Entity('tournaments')
export class Tournament {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'org_id' })
  orgId: string;

  @ManyToOne(() => Organization)
  @JoinColumn({ name: 'org_id' })
  organization: Organization;

  @Column({ length: 255 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({
    type: 'enum',
    enum: TournamentFormat,
    default: TournamentFormat.LEAGUE,
  })
  format: TournamentFormat;

  @Column({
    type: 'enum',
    enum: TournamentStatus,
    default: TournamentStatus.DRAFT,
  })
  status: TournamentStatus;

  @Column({ name: 'overs_per_innings', type: 'int' })
  oversPerInnings: number;

  @Column({ name: 'powerplay_overs', type: 'int', default: 6 })
  powerplayOvers: number;

  @Column({ name: 'max_teams', type: 'int' })
  maxTeams: number;

  @Column({ name: 'players_per_team', type: 'int', default: 11 })
  playersPerTeam: number;

  @Column({ name: 'start_date', type: 'date' })
  startDate: Date;

  @Column({ name: 'end_date', type: 'date', nullable: true })
  endDate: Date | null;

  @Column({ name: 'registration_deadline', type: 'timestamp', nullable: true })
  registrationDeadline: Date | null;

  @Column({ type: 'jsonb', default: {} })
  rules: {
    wideRuns: number;
    noballRuns: number;
    freeHitOnNoBall: boolean;
    superOverOvers: number;
    maxOversPerBowler: number;
    maxWicketBonus: number;
    pointsForWin: number;
    pointsForTie: number;
    pointsForNR: number;
  };

  @Column({ type: 'jsonb', default: {} })
  prizes: {
    first: string;
    second: string;
    third?: string;
    manOfTheSeries?: string;
    bestBatsman?: string;
    bestBowler?: string;
  };

  @Column({ name: 'banner_url', nullable: true })
  bannerUrl: string | null;

  @Column({ name: 'logo_url', nullable: true })
  logoUrl: string | null;

  @Column({ name: 'created_by' })
  createdBy: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
