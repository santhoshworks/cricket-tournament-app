import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Innings } from './innings.entity';
import { Player } from './player.entity';

export enum DismissalType {
  BOWLED = 'bowled',
  CAUGHT = 'caught',
  LBW = 'lbw',
  RUN_OUT = 'run_out',
  STUMPED = 'stumped',
  HIT_WICKET = 'hit_wicket',
  CAUGHT_AND_BOWLED = 'caught_and_bowled',
  HIT_THE_BALL_TWICE = 'hit_the_ball_twice',
  OBSTRUCTING_THE_FIELD = 'obstructing_the_field',
  TIMED_OUT = 'timed_out',
  RETIRED_HURT = 'retired_hurt',
  RETIRED_OUT = 'retired_out',
}

export enum ExtrasType {
  WIDE = 'wide',
  NO_BALL = 'no_ball',
  BYE = 'bye',
  LEG_BYE = 'leg_bye',
  PENALTY = 'penalty',
}

export enum ShotType {
  DRIVE = 'drive',
  CUT = 'cut',
  PULL = 'pull',
  HOOK = 'hook',
  SWEEP = 'sweep',
  FLICK = 'flick',
  GLANCE = 'glance',
  DEFENSE = 'defense',
  LEAVE = 'leave',
  SLOG = 'slog',
  REVERSE_SWEEP = 'reverse_sweep',
  SCOOP = 'scoop',
  UPPER_CUT = 'upper_cut',
}

@Entity('balls')
export class Ball {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'innings_id' })
  inningsId: string;

  @ManyToOne(() => Innings)
  @JoinColumn({ name: 'innings_id' })
  innings: Innings;

  @Column({ name: 'over_number', type: 'int' })
  overNumber: number;

  @Column({ name: 'ball_number', type: 'int' })
  ballNumber: number;

  @Column({ name: 'batsman_id' })
  batsmanId: string;

  @ManyToOne(() => Player)
  @JoinColumn({ name: 'batsman_id' })
  batsman: Player;

  @Column({ name: 'non_striker_id' })
  nonStrikerId: string;

  @ManyToOne(() => Player)
  @JoinColumn({ name: 'non_striker_id' })
  nonStriker: Player;

  @Column({ name: 'bowler_id' })
  bowlerId: string;

  @ManyToOne(() => Player)
  @JoinColumn({ name: 'bowler_id' })
  bowler: Player;

  @Column({ name: 'runs_scored', type: 'int', default: 0 })
  runsScored: number;

  @Column({ name: 'extras_type', type: 'enum', enum: ExtrasType, nullable: true })
  extrasType: ExtrasType | null;

  @Column({ name: 'extras_runs', type: 'int', default: 0 })
  extrasRuns: number;

  @Column({ name: 'total_runs', type: 'int', default: 0 })
  totalRuns: number;

  @Column({ name: 'is_wicket', default: false })
  isWicket: boolean;

  @Column({ name: 'dismissal_type', type: 'enum', enum: DismissalType, nullable: true })
  dismissalType: DismissalType | null;

  @Column({ name: 'dismissed_player_id', nullable: true })
  dismissedPlayerId: string | null;

  @ManyToOne(() => Player, { nullable: true })
  @JoinColumn({ name: 'dismissed_player_id' })
  dismissedPlayer: Player | null;

  @Column({ name: 'fielder_id', nullable: true })
  fielderId: string | null;

  @ManyToOne(() => Player, { nullable: true })
  @JoinColumn({ name: 'fielder_id' })
  fielder: Player | null;

  @Column({ name: 'is_boundary', default: false })
  isBoundary: boolean;

  @Column({ name: 'is_six', default: false })
  isSix: boolean;

  @Column({ name: 'is_valid_delivery', default: true })
  isValidDelivery: boolean;

  @Column({ name: 'shot_type', type: 'enum', enum: ShotType, nullable: true })
  shotType: ShotType | null;

  @Column({ name: 'wagon_wheel_angle', type: 'int', nullable: true })
  wagonWheelAngle: number | null;

  @Column({ name: 'wagon_wheel_distance', type: 'int', nullable: true })
  wagonWheelDistance: number | null;

  @Column({ type: 'text', nullable: true })
  commentary: string | null;

  @Column({ name: 'timestamp_in_video', type: 'int', nullable: true })
  timestampInVideo: number | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
