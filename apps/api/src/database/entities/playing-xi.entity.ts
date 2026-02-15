import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Unique,
} from 'typeorm';
import { Match } from './match.entity';
import { Team } from './team.entity';
import { Player } from './player.entity';

@Entity('playing_xi')
@Unique(['matchId', 'teamId', 'playerId'])
export class PlayingXI {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'match_id' })
  matchId: string;

  @ManyToOne(() => Match)
  @JoinColumn({ name: 'match_id' })
  match: Match;

  @Column({ name: 'team_id' })
  teamId: string;

  @ManyToOne(() => Team)
  @JoinColumn({ name: 'team_id' })
  team: Team;

  @Column({ name: 'player_id' })
  playerId: string;

  @ManyToOne(() => Player)
  @JoinColumn({ name: 'player_id' })
  player: Player;

  @Column({ name: 'batting_order', type: 'int' })
  battingOrder: number;

  @Column({ name: 'is_captain', default: false })
  isCaptain: boolean;

  @Column({ name: 'is_wicket_keeper', default: false })
  isWicketKeeper: boolean;

  @Column({ name: 'is_substitute', default: false })
  isSubstitute: boolean;

  @Column({ name: 'substituted_for', nullable: true })
  substitutedFor: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
