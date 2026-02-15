import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useTheme } from '@/theme';
import { useNetworkStatus, useAutoSync } from '@/hooks';
import { syncService } from '@/services/syncService';

export function SyncStatus() {
  const { theme } = useTheme();
  const { isOnline, manualSync } = useAutoSync();
  const [queueStatus, setQueueStatus] = useState({ total: 0, pending: 0, failed: 0 });
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    loadQueueStatus();
    const interval = setInterval(loadQueueStatus, 5000); // Update every 5 seconds
    return () => clearInterval(interval);
  }, []);

  const loadQueueStatus = async () => {
    const status = await syncService.getQueueStatus();
    setQueueStatus(status);
  };

  const handleManualSync = async () => {
    setSyncing(true);
    try {
      await manualSync();
      await loadQueueStatus();
    } catch (error: any) {
      console.error('Manual sync failed:', error);
    } finally {
      setSyncing(false);
    }
  };

  if (queueStatus.total === 0 && isOnline) {
    return null; // Don't show anything if queue is empty and online
  }

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: isOnline ? '#E3F2FD' : '#FFF3CD',
          borderColor: isOnline ? '#2196F3' : '#FFC107',
        },
      ]}
    >
      <View style={styles.info}>
        <Text style={[styles.statusText, { color: isOnline ? '#1565C0' : '#856404' }]}>
          {isOnline ? '🌐 Online' : '📴 Offline'}
        </Text>
        {queueStatus.pending > 0 && (
          <Text style={[styles.queueText, { color: isOnline ? '#1565C0' : '#856404' }]}>
            {queueStatus.pending} pending sync{queueStatus.pending !== 1 ? 's' : ''}
          </Text>
        )}
        {queueStatus.failed > 0 && (
          <Text style={[styles.failedText, { color: '#D32F2F' }]}>
            {queueStatus.failed} failed
          </Text>
        )}
      </View>
      {isOnline && queueStatus.pending > 0 && (
        <TouchableOpacity
          style={[styles.syncButton, { backgroundColor: theme.colors.primary }]}
          onPress={handleManualSync}
          disabled={syncing}
        >
          {syncing ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.syncButtonText}>Sync Now</Text>
          )}
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
  },
  info: {
    flex: 1,
    gap: 4,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
  },
  queueText: {
    fontSize: 12,
  },
  failedText: {
    fontSize: 12,
    fontWeight: '600',
  },
  syncButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    minWidth: 80,
    alignItems: 'center',
  },
  syncButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});
