import { useEffect } from 'react';
import { websocketService } from '@/services/websocket';
import { notificationHandlers, NotificationPayload } from '@/services/notificationHandlers';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@notification_preferences';

export function useWebSocketNotifications(matchId?: string) {
  useEffect(() => {
    if (!matchId) return;

    // Join match room for updates
    websocketService.joinMatch(matchId);

    // Listen for match updates
    const handleMatchUpdate = async (data: any) => {
      console.log('[WebSocketNotifications] Match update:', data);

      const preferences = await getPreferences();

      // Handle match state changes
      if (data.status === 'live' && preferences.matchStart) {
        const payload: NotificationPayload = {
          type: 'match_start',
          matchId: data.id,
          title: 'Match Started!',
          body: `${data.teamA} vs ${data.teamB}`,
          data,
        };
        await notificationHandlers.routeNotification(payload);
      }

      if (data.status === 'completed' && preferences.matchEnd) {
        const payload: NotificationPayload = {
          type: 'match_end',
          matchId: data.id,
          title: 'Match Ended!',
          body: data.result || 'Match completed',
          data,
        };
        await notificationHandlers.routeNotification(payload);
      }
    };

    // Listen for score updates
    const handleScoreUpdate = async (data: any) => {
      console.log('[WebSocketNotifications] Score update:', data);

      const preferences = await getPreferences();

      if (!preferences.scoreUpdates) return;

      // Boundary notifications
      if ((data.runs === 4 || data.runs === 6) && preferences.boundaries) {
        const payload: NotificationPayload = {
          type: 'score_update',
          matchId: data.matchId,
          title: `${data.runs === 4 ? 'Four!' : 'Six!'}`,
          body: `${data.batsman} hits a ${data.runs === 4 ? 'boundary' : 'maximum'}!`,
          data: { ...data, runs: data.runs },
        };
        await notificationHandlers.routeNotification(payload);
      }

      // Milestone notifications
      if (data.milestone && preferences.milestones) {
        const payload: NotificationPayload = {
          type: 'score_update',
          matchId: data.matchId,
          title: 'Milestone!',
          body: `${data.batsman} reaches ${data.milestone}!`,
          data: { ...data, milestone: true },
        };
        await notificationHandlers.routeNotification(payload);
      }
    };

    // Listen for wickets
    const handleWicket = async (data: any) => {
      console.log('[WebSocketNotifications] Wicket:', data);

      const preferences = await getPreferences();

      if (!preferences.wickets) return;

      const payload: NotificationPayload = {
        type: 'wicket',
        matchId: data.matchId,
        title: 'Wicket!',
        body: `${data.batsman} dismissed for ${data.runs}`,
        data: { ...data, wicket: true },
      };
      await notificationHandlers.routeNotification(payload);
    };

    // Subscribe to events
    websocketService.onMatchUpdate(handleMatchUpdate);
    websocketService.onScoreUpdate(handleScoreUpdate);
    websocketService.onWicket(handleWicket);

    // Cleanup
    return () => {
      websocketService.off('match:update', handleMatchUpdate);
      websocketService.off('score:update', handleScoreUpdate);
      websocketService.off('wicket', handleWicket);
      websocketService.leaveMatch(matchId);
    };
  }, [matchId]);
}

async function getPreferences() {
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : {};
  } catch (error) {
    console.error('[WebSocketNotifications] Failed to load preferences:', error);
    return {};
  }
}
