import { useEffect, useRef } from 'react';
import { useNetworkStatus } from './useNetworkStatus';
import { syncService } from '@/services/syncService';

export function useAutoSync(enabled = true) {
  const { isOnline } = useNetworkStatus();
  const previousOnlineStatus = useRef<boolean | null>(null);

  useEffect(() => {
    if (!enabled) return;

    // Trigger sync when coming back online
    if (isOnline && previousOnlineStatus.current === false) {
      console.log('[AutoSync] Connection restored, starting sync');
      syncService.processQueue().catch((error) => {
        console.error('[AutoSync] Sync failed:', error);
      });
    }

    previousOnlineStatus.current = isOnline || false;
  }, [isOnline, enabled]);

  const manualSync = async () => {
    if (!isOnline) {
      throw new Error('Cannot sync while offline');
    }
    return syncService.processQueue();
  };

  return {
    isOnline,
    manualSync,
  };
}
