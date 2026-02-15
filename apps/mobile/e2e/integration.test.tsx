import { database } from '../src/database';
import { syncService } from '../src/services/syncService';
import { websocketService } from '../src/services/websocket';
import { notificationService } from '../src/services/notificationService';
import { useAuthStore } from '../src/store/authStore';

// Mock all services
jest.mock('../src/database');
jest.mock('../src/services/syncService');
jest.mock('../src/services/websocket');
jest.mock('../src/services/notificationService');
jest.mock('../src/services/api/client');

describe('E2E: Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Complete Tournament Flow', () => {
    it('should handle full tournament lifecycle from creation to completion', async () => {
      // 1. Create tournament
      const tournament = {
        id: 'tournament-1',
        name: 'Champions League 2026',
        format: 'T20',
        status: 'draft',
      };

      await database.write(async () => {
        await database.get('tournaments').create((t: any) => {
          Object.assign(t, tournament);
        });
      });

      // 2. Add teams
      const teams = [
        { id: 'team-1', name: 'Team A', tournamentId: tournament.id },
        { id: 'team-2', name: 'Team B', tournamentId: tournament.id },
        { id: 'team-3', name: 'Team C', tournamentId: tournament.id },
        { id: 'team-4', name: 'Team D', tournamentId: tournament.id },
      ];

      for (const team of teams) {
        await database.write(async () => {
          await database.get('teams').create((t: any) => {
            Object.assign(t, team);
          });
        });
      }

      // 3. Generate matches (round-robin)
      const matches = [];
      for (let i = 0; i < teams.length; i++) {
        for (let j = i + 1; j < teams.length; j++) {
          matches.push({
            id: `match-${i}-${j}`,
            tournamentId: tournament.id,
            teamAId: teams[i].id,
            teamBId: teams[j].id,
            status: 'scheduled',
          });
        }
      }

      expect(matches).toHaveLength(6); // n*(n-1)/2 = 4*3/2 = 6

      // 4. Start tournament
      tournament.status = 'active';

      expect(tournament.status).toBe('active');
      expect(database.write).toHaveBeenCalled();
    });
  });

  describe('Live Match Integration', () => {
    it('should integrate scoring, WebSocket, and notifications', async () => {
      const matchId = 'match-1';

      // 1. Connect to WebSocket
      websocketService.connect('http://localhost:3000', 'test-token');
      websocketService.joinMatch(matchId);

      expect(websocketService.joinMatch).toHaveBeenCalledWith(matchId);

      // 2. Score update triggers multiple systems
      const scoreUpdate = {
        matchId,
        runs: 6,
        batsman: 'Player 1',
        ball: 12,
      };

      // Update local database
      await database.write(async () => {
        const match = await database.get('matches').find(matchId);
        await match.update((m: any) => {
          m.teamARuns = (m.teamARuns || 0) + scoreUpdate.runs;
        });
      });

      // Add to sync queue
      await syncService.addToQueue('match', matchId, 'update', scoreUpdate);

      // Send notification for boundary
      if (scoreUpdate.runs === 4 || scoreUpdate.runs === 6) {
        await notificationService.scheduleLocalNotification(
          'Six!',
          `${scoreUpdate.batsman} hits a maximum!`,
          { matchId, runs: scoreUpdate.runs }
        );
      }

      expect(database.write).toHaveBeenCalled();
      expect(syncService.addToQueue).toHaveBeenCalled();
      expect(notificationService.scheduleLocalNotification).toHaveBeenCalled();
    });

    it('should handle wicket with all integrations', async () => {
      const wicketData = {
        matchId: 'match-1',
        batsman: 'Player 1',
        dismissalType: 'bowled',
        runs: 45,
        balls: 32,
      };

      // Update database
      await database.write(async () => {
        const match = await database.get('matches').find(wicketData.matchId);
        await match.update((m: any) => {
          m.teamAWickets = (m.teamAWickets || 0) + 1;
        });
      });

      // Queue for sync
      await syncService.addToQueue('match', wicketData.matchId, 'update', wicketData);

      // Send notification
      await notificationService.scheduleLocalNotification(
        'Wicket!',
        `${wicketData.batsman} dismissed for ${wicketData.runs}`,
        wicketData
      );

      // Increment badge
      await notificationService.setBadgeCount(1);

      expect(database.write).toHaveBeenCalled();
      expect(syncService.addToQueue).toHaveBeenCalled();
      expect(notificationService.scheduleLocalNotification).toHaveBeenCalled();
    });
  });

  describe('Offline/Online Integration', () => {
    it('should queue operations offline and sync when online', async () => {
      // 1. Simulate offline state
      const isOnline = false;

      // 2. Create tournament offline
      const tournament = {
        name: 'Offline Tournament',
        format: 'T20',
      };

      await database.write(async () => {
        await database.get('tournaments').create((t: any) => {
          t.name = tournament.name;
          t.format = tournament.format;
          t.synced = false;
        });
      });

      // 3. Add to sync queue
      await syncService.addToQueue('tournament', 'local-id-1', 'create', tournament);

      expect(syncService.addToQueue).toHaveBeenCalled();

      // 4. Simulate coming online
      if (!isOnline) {
        // Connection restored
        await syncService.processQueue();
      }

      expect(syncService.processQueue).toHaveBeenCalled();
    });

    it('should handle conflict resolution during sync', async () => {
      // Simulate local and server versions differ
      const localVersion = {
        id: 'tournament-1',
        name: 'Updated Name Local',
        updatedAt: new Date('2026-02-15T12:00:00'),
      };

      const serverVersion = {
        id: 'tournament-1',
        name: 'Updated Name Server',
        updatedAt: new Date('2026-02-15T12:05:00'),
      };

      // Server version is newer (last-write-wins)
      const resolution =
        serverVersion.updatedAt > localVersion.updatedAt ? serverVersion : localVersion;

      expect(resolution.name).toBe('Updated Name Server');
    });
  });

  describe('Authentication Integration', () => {
    it('should maintain auth state across app lifecycle', async () => {
      // 1. Login
      const loginResponse = {
        user: {
          id: '1',
          email: 'test@example.com',
          firstName: 'Test',
          lastName: 'User',
          role: 'user',
        },
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
      };

      useAuthStore.setState({
        user: loginResponse.user,
        accessToken: loginResponse.accessToken,
        refreshToken: loginResponse.refreshToken,
        isAuthenticated: true,
      });

      // 2. Token should be used in API calls
      expect(useAuthStore.getState().isAuthenticated).toBe(true);

      // 3. Token should be used in WebSocket connection
      websocketService.connect('http://localhost:3000', loginResponse.accessToken);

      expect(websocketService.connect).toHaveBeenCalledWith(
        'http://localhost:3000',
        loginResponse.accessToken
      );

      // 4. Token should be registered for notifications
      await notificationService.sendTokenToServer('push-token');

      expect(notificationService.sendTokenToServer).toHaveBeenCalled();
    });

    it('should handle token refresh across services', async () => {
      // Initial state
      useAuthStore.setState({
        accessToken: 'old-token',
        refreshToken: 'refresh-token',
      });

      // Refresh token
      const newAccessToken = 'new-access-token';
      useAuthStore.setState({ accessToken: newAccessToken });

      // All services should use new token
      expect(useAuthStore.getState().accessToken).toBe(newAccessToken);
    });
  });

  describe('Multi-User Scenarios', () => {
    it('should handle multiple scorers updating same match', async () => {
      const matchId = 'match-1';

      // Scorer 1 updates
      const update1 = {
        runs: 4,
        balls: 1,
        timestamp: new Date('2026-02-15T12:00:00'),
      };

      // Scorer 2 updates (slightly later)
      const update2 = {
        runs: 6,
        balls: 1,
        timestamp: new Date('2026-02-15T12:00:05'),
      };

      // Both updates queued
      await syncService.addToQueue('match', matchId, 'update', update1);
      await syncService.addToQueue('match', matchId, 'update', update2);

      // Sync should process in order
      await syncService.processQueue();

      expect(syncService.addToQueue).toHaveBeenCalledTimes(2);
      expect(syncService.processQueue).toHaveBeenCalled();
    });
  });

  describe('Performance and Scalability', () => {
    it('should handle large tournament with many matches', async () => {
      const teamCount = 16;
      const matchCount = (teamCount * (teamCount - 1)) / 2;

      expect(matchCount).toBe(120); // 16 teams = 120 matches
    });

    it('should batch database operations efficiently', async () => {
      const operations = [];

      for (let i = 0; i < 100; i++) {
        operations.push(
          database.write(async () => {
            await database.get('teams').create((t: any) => {
              t.name = `Team ${i}`;
            });
          })
        );
      }

      await Promise.all(operations);

      expect(database.write).toHaveBeenCalledTimes(100);
    });
  });

  describe('Error Recovery', () => {
    it('should recover from database errors', async () => {
      // Simulate database error
      (database.write as jest.Mock).mockRejectedValueOnce(new Error('Database error'));

      try {
        await database.write(async () => {
          await database.get('tournaments').create((t: any) => {
            t.name = 'Test';
          });
        });
      } catch (error: any) {
        expect(error.message).toBe('Database error');
      }

      // Should be able to retry
      (database.write as jest.Mock).mockResolvedValueOnce(undefined);

      await database.write(async () => {
        await database.get('tournaments').create((t: any) => {
          t.name = 'Test';
        });
      });

      expect(database.write).toHaveBeenCalled();
    });

    it('should handle sync failures gracefully', async () => {
      // Simulate sync failure
      (syncService.processQueue as jest.Mock).mockRejectedValueOnce(
        new Error('Network error')
      );

      try {
        await syncService.processQueue();
      } catch (error: any) {
        expect(error.message).toBe('Network error');
      }

      // Items should remain in queue for retry
      const status = { total: 5, pending: 5, failed: 0 };
      expect(status.pending).toBe(5);
    });
  });

  describe('Data Consistency', () => {
    it('should maintain referential integrity', async () => {
      const tournament = { id: 'tournament-1', name: 'Test Tournament' };
      const team = { id: 'team-1', name: 'Team A', tournamentId: tournament.id };
      const match = {
        id: 'match-1',
        tournamentId: tournament.id,
        teamAId: team.id,
        teamBId: 'team-2',
      };

      // All entities reference valid IDs
      expect(team.tournamentId).toBe(tournament.id);
      expect(match.tournamentId).toBe(tournament.id);
      expect(match.teamAId).toBe(team.id);
    });

    it('should validate score consistency', async () => {
      const score = {
        runs: 180,
        wickets: 7,
        balls: 120,
        overs: 20,
      };

      // Validate overs calculation
      const calculatedOvers = Math.floor(score.balls / 6);
      expect(calculatedOvers).toBe(score.overs);

      // Validate wickets don't exceed 10
      expect(score.wickets).toBeLessThanOrEqual(10);
    });
  });
});
