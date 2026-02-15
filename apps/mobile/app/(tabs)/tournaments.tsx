import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useTheme } from '@/theme';

// Mock tournament data
const mockTournaments = [
  { id: '1', name: 'Summer Cricket League 2026', teams: 8, matches: 24, status: 'ongoing' },
  { id: '2', name: 'District Championship', teams: 12, matches: 36, status: 'upcoming' },
  { id: '3', name: 'Corporate Cup', teams: 6, matches: 15, status: 'completed' },
];

export default function TournamentsTab() {
  const { theme } = useTheme();

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={[styles.header, { color: theme.colors.text }]}>
          Tournaments
        </Text>

        <View style={styles.list}>
          {mockTournaments.map((tournament) => (
            <TouchableOpacity
              key={tournament.id}
              style={[
                styles.card,
                { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
              ]}
            >
              <Text style={[styles.tournamentName, { color: theme.colors.text }]}>
                {tournament.name}
              </Text>

              <View style={styles.infoRow}>
                <Text style={[styles.infoText, { color: theme.colors.textSecondary }]}>
                  {tournament.teams} Teams • {tournament.matches} Matches
                </Text>
                <View
                  style={[
                    styles.statusBadge,
                    {
                      backgroundColor:
                        tournament.status === 'ongoing'
                          ? theme.colors.success
                          : tournament.status === 'upcoming'
                          ? theme.colors.info
                          : theme.colors.textSecondary,
                    },
                  ]}
                >
                  <Text style={styles.statusText}>
                    {tournament.status.toUpperCase()}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    padding: 16,
  },
  header: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  list: {
    gap: 12,
  },
  card: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
  },
  tournamentName: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoText: {
    fontSize: 14,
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
});
