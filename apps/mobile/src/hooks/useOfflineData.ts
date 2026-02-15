import { useDatabase } from '@/providers';
import { Q } from '@nozbe/watermelondb';
import Tournament from '@/database/models/Tournament';
import Team from '@/database/models/Team';
import Match from '@/database/models/Match';

export function useOfflineData() {
  const database = useDatabase();

  const createTournament = async (data: {
    name: string;
    format: string;
    startDate?: string;
    endDate?: string;
    location?: string;
  }) => {
    return await database.write(async () => {
      const tournament = await database.get<Tournament>('tournaments').create((t) => {
        t.name = data.name;
        t.format = data.format;
        t.startDate = data.startDate || '';
        t.endDate = data.endDate || '';
        t.location = data.location || '';
        t.status = 'draft';
        t.synced = false;
      });
      return tournament;
    });
  };

  const getTournaments = async () => {
    return await database.get<Tournament>('tournaments').query().fetch();
  };

  const getUnsyncedRecords = async () => {
    const tournaments = await database
      .get<Tournament>('tournaments')
      .query(Q.where('synced', false))
      .fetch();

    const teams = await database
      .get<Team>('teams')
      .query(Q.where('synced', false))
      .fetch();

    const matches = await database
      .get<Match>('matches')
      .query(Q.where('synced', false))
      .fetch();

    return { tournaments, teams, matches };
  };

  const markAsSynced = async (tableName: string, recordId: string, serverId: string) => {
    const record: any = await database.get(tableName).find(recordId);
    await database.write(async () => {
      await record.update((r: any) => {
        r.synced = true;
        r.serverId = serverId;
      });
    });
  };

  return {
    createTournament,
    getTournaments,
    getUnsyncedRecords,
    markAsSynced,
  };
}
