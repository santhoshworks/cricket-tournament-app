import { database } from '@/database';
import SyncQueue from '@/database/models/SyncQueue';
import { apiClient } from './api/client';
import { Q } from '@nozbe/watermelondb';
import { conflictResolver } from './conflictResolver';

export class SyncService {
  private isSyncing = false;
  private maxRetries = 3;

  async addToQueue(entityType: string, entityId: string, action: string, data: any) {
    await database.write(async () => {
      await database.get<SyncQueue>('sync_queue').create((record) => {
        record.entityType = entityType;
        record.entityId = entityId;
        record.action = action;
        record.data = JSON.stringify(data);
        record.attempts = 0;
        record.lastError = '';
      });
    });
  }

  async processQueue() {
    if (this.isSyncing) {
      console.log('[SyncService] Already syncing, skipping');
      return;
    }

    this.isSyncing = true;

    try {
      const pendingItems = await database
        .get<SyncQueue>('sync_queue')
        .query(Q.where('attempts', Q.lt(this.maxRetries)))
        .fetch();

      console.log(`[SyncService] Processing ${pendingItems.length} items`);

      for (const item of pendingItems) {
        try {
          await this.syncItem(item);
          // Delete from queue after successful sync
          await database.write(async () => {
            await item.destroyPermanently();
          });
        } catch (error: any) {
          console.error(`[SyncService] Error syncing item ${item.id}:`, error);
          // Update attempts and error
          await database.write(async () => {
            await item.update((record) => {
              record.attempts = item.attempts + 1;
              record.lastError = error.message || 'Unknown error';
            });
          });
        }
      }

      console.log('[SyncService] Queue processing complete');
    } catch (error) {
      console.error('[SyncService] Queue processing failed:', error);
    } finally {
      this.isSyncing = false;
    }
  }

  private async syncItem(item: SyncQueue) {
    const data = JSON.parse(item.data);

    switch (item.entityType) {
      case 'tournament':
        return await this.syncTournament(item.action, data, item.entityId);
      case 'team':
        return await this.syncTeam(item.action, data, item.entityId);
      case 'match':
        return await this.syncMatch(item.action, data, item.entityId);
      default:
        throw new Error(`Unknown entity type: ${item.entityType}`);
    }
  }

  private async syncTournament(action: string, data: any, localId: string) {
    if (action === 'create') {
      const response = await apiClient.post('/tournaments', data);

      // Update local record with server ID
      const tournament = await database.get('tournaments').find(localId);
      await database.write(async () => {
        await tournament.update((t: any) => {
          t.serverId = response.data.id;
          t.synced = true;
        });
      });

      return response.data;
    } else if (action === 'update') {
      // Fetch current server version
      const serverResponse = await apiClient.get(`/tournaments/${data.serverId}`);
      const serverData = serverResponse.data;

      // Detect conflict
      const conflict = conflictResolver.detectConflict('tournament', localId, data, serverData);

      if (conflict) {
        console.log('[SyncService] Conflict detected for tournament', conflict);
        const resolution = await conflictResolver.resolveConflict(conflict);

        if (resolution) {
          return await apiClient.put(`/tournaments/${data.serverId}`, resolution);
        } else {
          // Manual resolution required
          throw new Error('Conflict requires manual resolution');
        }
      }

      return await apiClient.put(`/tournaments/${data.serverId}`, data);
    } else if (action === 'delete') {
      return await apiClient.delete(`/tournaments/${data.serverId}`);
    }
  }

  private async syncTeam(action: string, data: any, localId: string) {
    if (action === 'create') {
      const response = await apiClient.post('/teams', data);

      const team = await database.get('teams').find(localId);
      await database.write(async () => {
        await team.update((t: any) => {
          t.serverId = response.data.id;
          t.synced = true;
        });
      });

      return response.data;
    } else if (action === 'update') {
      return await apiClient.put(`/teams/${data.serverId}`, data);
    } else if (action === 'delete') {
      return await apiClient.delete(`/teams/${data.serverId}`);
    }
  }

  private async syncMatch(action: string, data: any, localId: string) {
    if (action === 'create') {
      const response = await apiClient.post('/matches', data);

      const match = await database.get('matches').find(localId);
      await database.write(async () => {
        await match.update((m: any) => {
          m.serverId = response.data.id;
          m.synced = true;
        });
      });

      return response.data;
    } else if (action === 'update') {
      return await apiClient.put(`/matches/${data.serverId}`, data);
    } else if (action === 'delete') {
      return await apiClient.delete(`/matches/${data.serverId}`);
    }
  }

  async getQueueStatus() {
    const total = await database.get<SyncQueue>('sync_queue').query().fetchCount();
    const failed = await database
      .get<SyncQueue>('sync_queue')
      .query(Q.where('attempts', Q.gte(this.maxRetries)))
      .fetchCount();
    const pending = total - failed;

    return { total, pending, failed };
  }

  async clearFailedItems() {
    const failedItems = await database
      .get<SyncQueue>('sync_queue')
      .query(Q.where('attempts', Q.gte(this.maxRetries)))
      .fetch();

    await database.write(async () => {
      await Promise.all(failedItems.map((item) => item.destroyPermanently()));
    });
  }
}

export const syncService = new SyncService();
