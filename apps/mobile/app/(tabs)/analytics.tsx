import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useTheme } from '@/theme';
import { MatchStats } from '@/components/MatchStats';
import { PlayerStats } from '@/components/PlayerStats';

type ViewMode = 'match' | 'player';

export default function AnalyticsScreen() {
  const { theme } = useTheme();
  const [viewMode, setViewMode] = useState<ViewMode>('match');

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.colors.surface }]}>
        <Text style={[styles.headerTitle, { color: theme.colors.text }]}>
          Analytics
        </Text>

        {/* View Mode Toggle */}
        <View style={styles.toggleContainer}>
          <TouchableOpacity
            style={[
              styles.toggleButton,
              {
                backgroundColor: viewMode === 'match' ? theme.colors.primary : theme.colors.background,
                borderColor: theme.colors.border,
              },
            ]}
            onPress={() => setViewMode('match')}
          >
            <Text
              style={[
                styles.toggleText,
                { color: viewMode === 'match' ? '#fff' : theme.colors.text },
              ]}
            >
              Match
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.toggleButton,
              {
                backgroundColor: viewMode === 'player' ? theme.colors.primary : theme.colors.background,
                borderColor: theme.colors.border,
              },
            ]}
            onPress={() => setViewMode('player')}
          >
            <Text
              style={[
                styles.toggleText,
                { color: viewMode === 'player' ? '#fff' : theme.colors.text },
              ]}
            >
              Player
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Content */}
      <ScrollView style={styles.content}>
        {viewMode === 'match' ? <MatchStats /> : <PlayerStats playerName="Virat Kohli" />}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 20,
    paddingTop: 60,
    gap: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  toggleContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  toggleText: {
    fontSize: 16,
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
});
