import { useEffect, useState } from 'react';
import * as Notifications from 'expo-notifications';
import { notificationService } from '@/services/notificationService';

export function useNotifications() {
  const [notification, setNotification] = useState<Notifications.Notification | null>(null);
  const [lastResponse, setLastResponse] = useState<Notifications.NotificationResponse | null>(
    null
  );
  const [permissionStatus, setPermissionStatus] = useState<string>('undetermined');

  useEffect(() => {
    // Initialize notification service
    notificationService.initialize().catch((error) => {
      console.error('[useNotifications] Initialization failed:', error);
    });

    // Check permission status
    Notifications.getPermissionsAsync().then(({ status }) => {
      setPermissionStatus(status);
    });

    // Listen for incoming notifications while app is foregrounded
    const notificationListener = notificationService.addNotificationReceivedListener(
      (notification) => {
        console.log('[useNotifications] Notification received:', notification);
        setNotification(notification);
      }
    );

    // Listen for notification taps
    const responseListener = notificationService.addNotificationResponseReceivedListener(
      (response) => {
        console.log('[useNotifications] Notification tapped:', response);
        setLastResponse(response);
      }
    );

    return () => {
      notificationListener.remove();
      responseListener.remove();
    };
  }, []);

  const requestPermission = async () => {
    const { status } = await Notifications.requestPermissionsAsync();
    setPermissionStatus(status);
    return status === 'granted';
  };

  const scheduleNotification = async (
    title: string,
    body: string,
    data?: any,
    seconds?: number
  ) => {
    const trigger = seconds ? { seconds } : null;
    return await notificationService.scheduleLocalNotification(title, body, data, trigger);
  };

  return {
    notification,
    lastResponse,
    permissionStatus,
    hasPermission: permissionStatus === 'granted',
    requestPermission,
    scheduleNotification,
    clearBadge: () => notificationService.clearBadge(),
    setBadgeCount: (count: number) => notificationService.setBadgeCount(count),
    cancelNotification: (id: string) => notificationService.cancelNotification(id),
    cancelAll: () => notificationService.cancelAllNotifications(),
  };
}
