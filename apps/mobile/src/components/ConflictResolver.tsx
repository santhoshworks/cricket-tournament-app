import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Modal, ScrollView, TouchableOpacity } from 'react-native';
import { useTheme } from '@/theme';
import { Button } from './Button';
import { conflictResolver, Conflict } from '@/services/conflictResolver';

export function ConflictResolverModal() {
  const { theme } = useTheme();
  const [conflicts, setConflicts] = useState<Conflict[]>([]);
  const [selectedConflict, setSelectedConflict] = useState<Conflict | null>(null);
  const [selectedVersion, setSelectedVersion] = useState<'local' | 'server' | null>(null);

  useEffect(() => {
    loadConflicts();
    const interval = setInterval(loadConflicts, 10000); // Check every 10 seconds
    return () => clearInterval(interval);
  }, []);

  const loadConflicts = () => {
    const unresolved = conflictResolver.getUnresolvedConflicts();
    setConflicts(unresolved);
    if (unresolved.length > 0 && !selectedConflict) {
      setSelectedConflict(unresolved[0]);
    }
  };

  const handleResolve = () => {
    if (!selectedConflict || !selectedVersion) return;

    const resolution =
      selectedVersion === 'local'
        ? selectedConflict.localVersion
        : selectedConflict.serverVersion;

    conflictResolver.manualResolve(selectedConflict.id, resolution);
    setSelectedConflict(null);
    setSelectedVersion(null);
    loadConflicts();
  };

  const handleMerge = () => {
    if (!selectedConflict) return;

    // Simple merge: prefer local for some fields
    const merged = conflictResolver.mergeData(
      selectedConflict.localVersion,
      selectedConflict.serverVersion,
      ['name', 'status'] // Prefer local values for these fields
    );

    conflictResolver.manualResolve(selectedConflict.id, merged);
    setSelectedConflict(null);
    setSelectedVersion(null);
    loadConflicts();
  };

  if (conflicts.length === 0) {
    return null;
  }

  return (
    <Modal visible={true} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={[styles.modal, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.title, { color: theme.colors.text }]}>
            Conflict Resolution
          </Text>
          <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
            {conflicts.length} conflict{conflicts.length !== 1 ? 's' : ''} require your attention
          </Text>

          {selectedConflict && (
            <ScrollView style={styles.content}>
              <View style={styles.conflictInfo}>
                <Text style={[styles.entityType, { color: theme.colors.text }]}>
                  {selectedConflict.entityType.toUpperCase()} #{selectedConflict.entityId}
                </Text>
                <Text style={[styles.timestamp, { color: theme.colors.textSecondary }]}>
                  Local: {new Date(selectedConflict.localTimestamp).toLocaleString()}
                  {'\n'}
                  Server: {new Date(selectedConflict.serverTimestamp).toLocaleString()}
                </Text>
              </View>

              {/* Local Version */}
              <TouchableOpacity
                style={[
                  styles.versionCard,
                  {
                    backgroundColor: theme.colors.background,
                    borderColor:
                      selectedVersion === 'local' ? theme.colors.primary : theme.colors.border,
                    borderWidth: selectedVersion === 'local' ? 2 : 1,
                  },
                ]}
                onPress={() => setSelectedVersion('local')}
              >
                <View style={styles.versionHeader}>
                  <Text style={[styles.versionTitle, { color: theme.colors.text }]}>
                    Your Version
                  </Text>
                  {selectedVersion === 'local' && (
                    <Text style={[styles.selected, { color: theme.colors.primary }]}>
                      ✓ Selected
                    </Text>
                  )}
                </View>
                <Text style={[styles.versionData, { color: theme.colors.textSecondary }]}>
                  {JSON.stringify(selectedConflict.localVersion, null, 2)}
                </Text>
              </TouchableOpacity>

              {/* Server Version */}
              <TouchableOpacity
                style={[
                  styles.versionCard,
                  {
                    backgroundColor: theme.colors.background,
                    borderColor:
                      selectedVersion === 'server' ? theme.colors.primary : theme.colors.border,
                    borderWidth: selectedVersion === 'server' ? 2 : 1,
                  },
                ]}
                onPress={() => setSelectedVersion('server')}
              >
                <View style={styles.versionHeader}>
                  <Text style={[styles.versionTitle, { color: theme.colors.text }]}>
                    Server Version
                  </Text>
                  {selectedVersion === 'server' && (
                    <Text style={[styles.selected, { color: theme.colors.primary }]}>
                      ✓ Selected
                    </Text>
                  )}
                </View>
                <Text style={[styles.versionData, { color: theme.colors.textSecondary }]}>
                  {JSON.stringify(selectedConflict.serverVersion, null, 2)}
                </Text>
              </TouchableOpacity>
            </ScrollView>
          )}

          {/* Actions */}
          <View style={styles.actions}>
            <Button
              title="Use Selected"
              onPress={handleResolve}
              disabled={!selectedVersion}
              style={styles.actionButton}
            />
            <Button
              title="Smart Merge"
              onPress={handleMerge}
              variant="outline"
              style={styles.actionButton}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modal: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    maxHeight: '90%',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    marginBottom: 20,
  },
  content: {
    maxHeight: 400,
  },
  conflictInfo: {
    marginBottom: 20,
  },
  entityType: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  timestamp: {
    fontSize: 12,
    lineHeight: 18,
  },
  versionCard: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  versionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  versionTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  selected: {
    fontSize: 14,
    fontWeight: '600',
  },
  versionData: {
    fontSize: 12,
    fontFamily: 'monospace',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  actionButton: {
    flex: 1,
    marginVertical: 0,
  },
});
