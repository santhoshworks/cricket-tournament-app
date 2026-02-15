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
import { User } from './user.entity';

export enum PlayerRole {
  BATSMAN = 'batsman',
  BOWLER = 'bowler',
  ALL_ROUNDER = 'all_rounder',
  WICKET_KEEPER = 'wicket_keeper',
  WICKET_KEEPER_BATSMAN = 'wicket_keeper_batsman',
}

export enum BattingStyle {
  RIGHT_HAND = 'right_hand',
  LEFT_HAND = 'left_hand',
}

export enum BowlingStyle {
  RIGHT_ARM_FAST = 'right_arm_fast',
  RIGHT_ARM_MEDIUM = 'right_arm_medium',
  RIGHT_ARM_OFF_SPIN = 'right_arm_off_spin',
  RIGHT_ARM_LEG_SPIN = 'right_arm_leg_spin',
  LEFT_ARM_FAST = 'left_arm_fast',
  LEFT_ARM_MEDIUM = 'left_arm_medium',
  LEFT_ARM_SPIN = 'left_arm_spin',
  LEFT_ARM_CHINAMAN = 'left_arm_chinaman',
  NONE = 'none',
}

@Entity('players')
export class Player {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'org_id' })
  orgId: string;

  @ManyToOne(() => Organization)
  @JoinColumn({ name: 'org_id' })
  organization: Organization;

  @Column({ name: 'user_id', nullable: true })
  userId: string | null;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'user_id' })
  user: User | null;

  @Column({ name: 'first_name', length: 100 })
  firstName: string;

  @Column({ name: 'last_name', length: 100 })
  lastName: string;

  @Column({ name: 'display_name', length: 100, nullable: true })
  displayName: string | null;

  @Column({ name: 'jersey_number', type: 'int', nullable: true })
  jerseyNumber: number | null;

  @Column({ name: 'date_of_birth', type: 'date', nullable: true })
  dateOfBirth: Date | null;

  @Column({ length: 20, nullable: true })
  phone: string | null;

  @Column({ name: 'avatar_url', nullable: true })
  avatarUrl: string | null;

  @Column({
    type: 'enum',
    enum: PlayerRole,
    default: PlayerRole.BATSMAN,
  })
  role: PlayerRole;

  @Column({
    name: 'batting_style',
    type: 'enum',
    enum: BattingStyle,
    default: BattingStyle.RIGHT_HAND,
  })
  battingStyle: BattingStyle;

  @Column({
    name: 'bowling_style',
    type: 'enum',
    enum: BowlingStyle,
    default: BowlingStyle.NONE,
  })
  bowlingStyle: BowlingStyle;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
