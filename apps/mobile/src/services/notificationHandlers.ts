import { router } from 'expo-router';
import { notificationService } from './notificationService';

export interface NotificationPayload {
  type: 'match_start' | 'score_update' | 'wicket' | 'match_end' | 'tournament_start';
  matchId?: string;
  tournamentId?: string;
  title: string;
  body: string;
  data?: any;
}

export class NotificationHandlers {
  // Handle match start notification
  async handleMatchStart(payload: NotificationPayload) {
    console.log('[NotificationHandler] Match started:', payload);

    await notificationService.scheduleLocalNotification(
      payload.title,
      payload.body,
      {
        type: 'match_start',
        matchId: payload.matchId,
        ...payload.data,
      }
    );
  }

  // Handle score update notification
  async handleScoreUpdate(payload: NotificationPayload) {
    console.log('[NotificationHandler] Score updated:', payload);

    // Only show if significant (boundary, wicket, milestone)
    if (this.isSignificantUpdate(payload.data)) {
      await notificationService.scheduleLocalNotification(
        payload.title,
        payload.body,
        {
          type: 'score_update',
          matchId: payload.matchId,
          ...payload.data,
        }
      );
    }
  }

  // Handle wicket notification
  async handleWicket(payload: NotificationPayload) {
    console.log('[NotificationHandler] Wicket fell:', payload);

    await notificationService.scheduleLocalNotification(
      `🏏 ${payload.title}`,
      payload.body,
      {
        type: 'wicket',
        matchId: payload.matchId,
        ...payload.data,
      }
    );

    // Increment badge count
    const currentBadge = await notificationService.getBadgeCount();
    await notificationService.setBadgeCount(currentBadge + 1);
  }

  // Handle match end notification
  async handleMatchEnd(payload: NotificationPayload) {
    console.log('[NotificationHandler] Match ended:', payload);

    await notificationService.scheduleLocalNotification(
      `🏆 ${payload.title}`,
      payload.body,
      {
        type: 'match_end',
        matchId: payload.matchId,
        ...payload.data,
      }
    );
  }

  // Handle tournament start notification
  async handleTournamentStart(payload: NotificationPayload) {
    console.log('[NotificationHandler] Tournament started:', payload);

    await notificationService.scheduleLocalNotification(
      payload.title,
      payload.body,
      {
        type: 'tournament_start',
        tournamentId: payload.tournamentId,
        ...payload.data,
      }
    );
  }

  // Handle notification tap - route to appropriate screen
  handleNotificationTap(data: any) {
    console.log('[NotificationHandler] Notification tapped:', data);

    switch (data.type) {
      case 'match_start':
      case 'score_update':
      case 'wicket':
      case 'match_end':
        if (data.matchId) {
          router.push(`/(tabs)/match-detail?id=${data.matchId}`);
        }
        break;

      case 'tournament_start':
        if (data.tournamentId) {
          router.push(`/(tabs)/tournaments?id=${data.tournamentId}`);
        }
        break;

      default:
        console.log('[NotificationHandler] Unknown notification type:', data.type);
    }

    // Clear badge when opening notification
    notificationService.clearBadge();
  }

  // Determine if update is significant enough to notify
  private isSignificantUpdate(data: any): boolean {
    if (!data) return false;

    // Show notifications for boundaries
    if (data.runs === 4 || data.runs === 6) return true;

    // Show for milestones
    if (data.milestone) return true;

    // Show for wickets
    if (data.wicket) return true;

    // Show for match state changes
    if (data.stateChange) return true;

    return false;
  }

  // Route notification based on type
  async routeNotification(payload: NotificationPayload) {
    switch (payload.type) {
      case 'match_start':
        return this.handleMatchStart(payload);
      case 'score_update':
        return this.handleScoreUpdate(payload);
      case 'wicket':
        return this.handleWicket(payload);
      case 'match_end':
        return this.handleMatchEnd(payload);
      case 'tournament_start':
        return this.handleTournamentStart(payload);
      default:
        console.warn('[NotificationHandler] Unknown notification type:', payload.type);
    }
  }
}

export const notificationHandlers = new NotificationHandlers();
