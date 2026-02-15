import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Unique,
} from 'typeorm';
import { Tournament } from './tournament.entity';
import { Team } from './team.entity';

@Entity('tournament_standings')
@Unique(['tournamentId', 'teamId'])
export class TournamentStandings {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'tournament_id' })
  tournamentId: string;

  @ManyToOne(() => Tournament)
  @JoinColumn({ name: 'tournament_id' })
  tournament: Tournament;

  @Column({ name: 'team_id' })
  teamId: string;

  @ManyToOne(() => Team)
  @JoinColumn({ name: 'team_id' })
  team: Team;

  @Column({ name: 'group_name', length: 50, nullable: true })
  groupName: string | null;

  @Column({ type: 'int', default: 0 })
  played: number;

  @Column({ type: 'int', default: 0 })
  won: number;

  @Column({ type: 'int', default: 0 })
  lost: number;

  @Column({ type: 'int', default: 0 })
  tied: number;

  @Column({ name: 'no_result', type: 'int', default: 0 })
  noResult: number;

  @Column({ type: 'int', default: 0 })
  points: number;

  @Column({ name: 'runs_scored', type: 'int', default: 0 })
  runsScored: number;

  @Column({ name: 'overs_faced', type: 'decimal', precision: 5, scale: 1, default: 0 })
  oversFaced: number;

  @Column({ name: 'runs_conceded', type: 'int', default: 0 })
  runsConceded: number;

  @Column({ name: 'overs_bowled', type: 'decimal', precision: 5, scale: 1, default: 0 })
  oversBowled: number;

  @Column({ name: 'net_run_rate', type: 'decimal', precision: 6, scale: 3, default: 0 })
  netRunRate: number;

  @Column({ type: 'int', default: 0 })
  position: number;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
