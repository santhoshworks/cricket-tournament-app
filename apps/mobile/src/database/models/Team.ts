import { Model } from '@nozbe/watermelondb';
import { field, date, readonly, relation } from '@nozbe/watermelondb/decorators';

export default class Team extends Model {
  static table = 'teams';
  static associations = {
    tournaments: { type: 'belongs_to' as const, key: 'tournament_id' },
  };

  @field('server_id') serverId!: string;
  @field('tournament_id') tournamentId!: string;
  @field('name') name!: string;
  @field('logo_url') logoUrl!: string;
  @field('synced') synced!: boolean;

  @readonly @date('created_at') createdAt!: Date;
  @readonly @date('updated_at') updatedAt!: Date;

  @relation('tournaments', 'tournament_id') tournament: any;
}
