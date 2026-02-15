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

export enum BowlerStatus {
  NOT_BOWLED = 'not_bowled',
  BOWLING = 'bowling',
  COMPLETED = 'completed',
}

@Entity('bowler_innings')
@Unique(['inningsId', 'playerId'])
export class BowlerInnings {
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

  @Column({ name: 'bowling_order', type: 'int' })
  bowlingOrder: number;

  @Column({
    type: 'enum',
    enum: BowlerStatus,
    default: BowlerStatus.NOT_BOWLED,
  })
  status: BowlerStatus;

  @Column({ type: 'decimal', precision: 4, scale: 1, default: 0 })
  overs: number;

  @Column({ type: 'int', default: 0 })
  maidens: number;

  @Column({ type: 'int', default: 0 })
  runs: number;

  @Column({ type: 'int', default: 0 })
  wickets: number;

  @Column({ type: 'int', default: 0 })
  wides: number;

  @Column({ type: 'int', default: 0 })
  noballs: number;

  @Column({ type: 'int', default: 0 })
  dots: number;

  @Column({ type: 'int', default: 0 })
  fours: number;

  @Column({ type: 'int', default: 0 })
  sixes: number;

  @Column({ name: 'economy_rate', type: 'decimal', precision: 5, scale: 2, default: 0 })
  economyRate: number;

  @Column({ name: 'current_spell_overs', type: 'decimal', precision: 4, scale: 1, default: 0 })
  currentSpellOvers: number;

  @Column({ name: 'current_spell_runs', type: 'int', default: 0 })
  currentSpellRuns: number;

  @Column({ name: 'current_spell_wickets', type: 'int', default: 0 })
  currentSpellWickets: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
