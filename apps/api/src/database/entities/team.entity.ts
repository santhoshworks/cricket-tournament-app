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

@Entity('teams')
export class Team {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'org_id' })
  orgId: string;

  @ManyToOne(() => Organization)
  @JoinColumn({ name: 'org_id' })
  organization: Organization;

  @Column({ length: 255 })
  name: string;

  @Column({ name: 'short_name', length: 10, nullable: true })
  shortName: string | null;

  @Column({ name: 'logo_url', nullable: true })
  logoUrl: string | null;

  @Column({ name: 'primary_color', length: 7, nullable: true })
  primaryColor: string | null;

  @Column({ name: 'secondary_color', length: 7, nullable: true })
  secondaryColor: string | null;

  @Column({ name: 'manager_id', nullable: true })
  managerId: string | null;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'manager_id' })
  manager: User | null;

  @Column({ name: 'captain_id', nullable: true })
  captainId: string | null;

  @Column({ name: 'vice_captain_id', nullable: true })
  viceCaptainId: string | null;

  @Column({ name: 'home_venue', nullable: true })
  homeVenue: string | null;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
