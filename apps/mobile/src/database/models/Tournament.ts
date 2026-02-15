import { Model } from '@nozbe/watermelondb';
import { field, date, readonly, children } from '@nozbe/watermelondb/decorators';

export default class Tournament extends Model {
  static table = 'tournaments';
  static associations = {
    teams: { type: 'has_many' as const, foreignKey: 'tournament_id' },
    matches: { type: 'has_many' as const, foreignKey: 'tournament_id' },
  };

  @field('server_id') serverId!: string;
  @field('name') name!: string;
  @field('format') format!: string;
  @field('start_date') startDate!: string;
  @field('end_date') endDate!: string;
  @field('location') location!: string;
  @field('status') status!: string;
  @field('synced') synced!: boolean;

  @readonly @date('created_at') createdAt!: Date;
  @readonly @date('updated_at') updatedAt!: Date;

  @children('teams') teams: any;
  @children('matches') matches: any;
}
