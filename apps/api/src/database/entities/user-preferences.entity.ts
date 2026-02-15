import {
  Entity,
  PrimaryColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { User } from './user.entity';

@Entity('user_preferences')
export class UserPreferences {
  @PrimaryColumn({ name: 'user_id', type: 'uuid' })
  userId: string;

  @OneToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ type: 'jsonb', name: 'notification_settings', default: {} })
  notificationSettings: {
    pushEnabled: boolean;
    emailEnabled: boolean;
    matchStart: boolean;
    matchEnd: boolean;
    scoreUpdates: boolean;
    teamUpdates: boolean;
    tournamentUpdates: boolean;
  };

  @Column({ type: 'jsonb', name: 'display_settings', default: {} })
  displaySettings: {
    theme: 'light' | 'dark' | 'system';
    language: string;
    dateFormat: string;
    timeFormat: '12h' | '24h';
  };

  @Column({ type: 'jsonb', name: 'scoring_defaults', default: {} })
  scoringDefaults: {
    confirmWickets: boolean;
    confirmExtras: boolean;
    autoCommentary: boolean;
    soundEffects: boolean;
  };

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
