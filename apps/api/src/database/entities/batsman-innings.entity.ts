import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Unique,
} from 'typeorm';
import { Innings } from './innings.entity';
import { Player } from './player.entity';
import { DismissalType } from './ball.entity';

export enum BatsmanStatus {
  NOT_BATTED = 'not_batted',
  BATTING = 'batting',
  OUT = 'out',
  RETIRED_HURT = 'retired_hurt',
  RETIRED_OUT = 'retired_out',
  NOT_OUT = 'not_out',
}

@Entity('batsman_innings')
@Unique(['inningsId', 'playerId'])
export class BatsmanInnings {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'innings_id' })
  inningsId: string;

  @ManyToOne(() => Innings)
  @JoinColumn({ name: 'innings_id' })
  innings: Innings;

  @Column({ name: 'player_id' })
  playerId: string;

  @ManyToOne(() => Player)
  @JoinColumn({ name: 'player_id' })
  player: Player;

  @Column({ name: 'batting_position', type: 'int' })
  battingPosition: number;

  @Column({
    type: 'enum',
    enum: BatsmanStatus,
    default: BatsmanStatus.NOT_BATTED,
  })
  status: BatsmanStatus;

  @Column({ type: 'int', default: 0 })
  runs: number;

  @Column({ name: 'balls_faced', type: 'int', default: 0 })
  ballsFaced: number;

  @Column({ type: 'int', default: 0 })
  fours: number;

  @Column({ type: 'int', default: 0 })
  sixes: number;

  @Column({ type: 'int', default: 0 })
  dots: number;

  @Column({ type: 'int', default: 0 })
  singles: number;

  @Column({ type: 'int', default: 0 })
  doubles: number;

  @Column({ type: 'int', default: 0 })
  triples: number;

  @Column({ name: 'strike_rate', type: 'decimal', precision: 6, scale: 2, default: 0 })
  strikeRate: number;

  @Column({ name: 'dismissal_type', type: 'enum', enum: DismissalType, nullable: true })
  dismissalType: DismissalType | null;

  @Column({ name: 'dismissed_by_id', nullable: true })
  dismissedById: string | null;

  @ManyToOne(() => Player, { nullable: true })
  @JoinColumn({ name: 'dismissed_by_id' })
  dismissedBy: Player | null;

  @Column({ name: 'fielder_id', nullable: true })
  fielderId: string | null;

  @ManyToOne(() => Player, { nullable: true })
  @JoinColumn({ name: 'fielder_id' })
  fielder: Player | null;

  @Column({ name: 'started_at', type: 'timestamp', nullable: true })
  startedAt: Date | null;

  @Column({ name: 'ended_at', type: 'timestamp', nullable: true })
  endedAt: Date | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
