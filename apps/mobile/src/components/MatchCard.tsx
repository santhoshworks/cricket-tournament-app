import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '@/theme';

interface MatchCardProps {
  matchTitle: string;
  team1: string;
  team2: string;
  team1Score?: string;
  team2Score?: string;
  status: 'live' | 'upcoming' | 'completed';
  onPress?: () => void;
}

export function MatchCard({
  matchTitle,
  team1,
  team2,
  team1Score,
  team2Score,
  status,
  onPress,
}: MatchCardProps) {
  const { theme } = useTheme();

  const statusColor =
    status === 'live'
      ? theme.colors.error
      : status === 'completed'
      ? theme.colors.textSecondary
      : theme.colors.info;

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: theme.colors.surface }]}
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={styles.header}>
        <Text style={[styles.matchTitle, { color: theme.colors.text }]}>
          {matchTitle}
        </Text>
        <View style={[styles.statusBadge, { backgroundColor: statusColor }]}>
          <Text style={styles.statusText}>{status.toUpperCase()}</Text>
        </View>
      </View>

      <View style={styles.teamsContainer}>
        <View style={styles.teamRow}>
          <Text style={[styles.teamName, { color: theme.colors.text }]}>{team1}</Text>
          {team1Score && (
            <Text style={[styles.score, { color: theme.colors.text }]}>{team1Score}</Text>
          )}
        </View>

        <View style={styles.teamRow}>
          <Text style={[styles.teamName, { color: theme.colors.text }]}>{team2}</Text>
          {team2Score && (
            <Text style={[styles.score, { color: theme.colors.text }]}>{team2Score}</Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  matchTitle: {
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '700',
  },
  teamsContainer: {
    gap: 8,
  },
  teamRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  teamName: {
    fontSize: 16,
    fontWeight: '500',
  },
  score: {
    fontSize: 16,
    fontWeight: '700',
  },
});
