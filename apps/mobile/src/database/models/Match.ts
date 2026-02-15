import { Model } from '@nozbe/watermelondb';
import { field, date, readonly, relation } from '@nozbe/watermelondb/decorators';

export default class Match extends Model {
  static table = 'matches';
  static associations = {
    tournaments: { type: 'belongs_to' as const, key: 'tournament_id' },
    team_a: { type: 'belongs_to' as const, key: 'team_a_id' },
    team_b: { type: 'belongs_to' as const, key: 'team_b_id' },
  };

  @field('server_id') serverId!: string;
  @field('tournament_id') tournamentId!: string;
  @field('team_a_id') teamAId!: string;
  @field('team_b_id') teamBId!: string;
  @field('scheduled_at') scheduledAt!: number;
  @field('venue') venue!: string;
  @field('status') status!: string;
  @field('toss_winner') tossWinner!: string;
  @field('toss_decision') tossDecision!: string;
  @field('team_a_runs') teamARuns!: number;
  @field('team_a_wickets') teamAWickets!: number;
  @field('team_a_overs') teamAOvers!: number;
  @field('team_b_runs') teamBRuns!: number;
  @field('team_b_wickets') teamBWickets!: number;
  @field('team_b_overs') teamBOvers!: number;
  @field('winner_id') winnerId!: string;
  @field('synced') synced!: boolean;

  @readonly @date('created_at') createdAt!: Date;
  @readonly @date('updated_at') updatedAt!: Date;

  @relation('tournaments', 'tournament_id') tournament: any;
  @relation('teams', 'team_a_id') teamA: any;
  @relation('teams', 'team_b_id') teamB: any;
}
