import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useTheme } from '@/theme';

// Mock match data
const mockMatch = {
  title: 'Summer Cricket League - Semi Final',
  status: 'live',
  team1: {
    name: 'Mumbai Indians',
    score: '186/4',
    overs: '18.3',
  },
  team2: {
    name: 'Chennai Super Kings',
    score: '142/8',
    overs: '20.0',
  },
  currentInnings: 2,
  venue: 'Wankhede Stadium',
  toss: 'Mumbai Indians won the toss and elected to bat',
  runRate: {
    current: '7.7',
    required: '8.5',
  },
};

export default function MatchDetailScreen() {
  const { theme } = useTheme();

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        {/* Match Header */}
        <View style={styles.header}>
          <Text style={[styles.matchTitle, { color: theme.colors.text }]}>
            {mockMatch.title}
          </Text>
          <View style={[styles.statusBadge, { backgroundColor: theme.colors.error }]}>
            <Text style={styles.statusText}>{mockMatch.status.toUpperCase()}</Text>
          </View>
        </View>

        {/* Teams Score */}
        <View style={[styles.scoreCard, { backgroundColor: theme.colors.background }]}>
          <View style={styles.teamScore}>
            <Text style={[styles.teamName, { color: theme.colors.text }]}>
              {mockMatch.team1.name}
            </Text>
            <View style={styles.scoreRow}>
              <Text style={[styles.score, { color: theme.colors.text }]}>
                {mockMatch.team1.score}
              </Text>
              <Text style={[styles.overs, { color: theme.colors.textSecondary }]}>
                ({mockMatch.team1.overs} ov)
              </Text>
            </View>
          </View>

          <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />

          <View style={styles.teamScore}>
            <Text style={[styles.teamName, { color: theme.colors.text }]}>
              {mockMatch.team2.name}
            </Text>
            <View style={styles.scoreRow}>
              <Text style={[styles.score, { color: theme.colors.text }]}>
                {mockMatch.team2.score}
              </Text>
              <Text style={[styles.overs, { color: theme.colors.textSecondary }]}>
                ({mockMatch.team2.overs} ov)
              </Text>
            </View>
          </View>
        </View>

        {/* Match Info */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Match Information
          </Text>
          <View style={[styles.infoCard, { backgroundColor: theme.colors.surface }]}>
            <InfoRow label="Venue" value={mockMatch.venue} />
            <InfoRow label="Toss" value={mockMatch.toss} />
            <InfoRow label="Current RR" value={mockMatch.runRate.current} />
            <InfoRow label="Required RR" value={mockMatch.runRate.required} />
          </View>
        </View>

        {/* Recent Overs */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Recent Overs
          </Text>
          <View style={styles.oversContainer}>
            {['1 . 4 6 . 2', '6 1 . 4 . 1', '. 2 4 1 W .'].map((over, idx) => (
              <View
                key={idx}
                style={[styles.overBall, { backgroundColor: theme.colors.background }]}
              >
                <Text style={[styles.overText, { color: theme.colors.text }]}>
                  {over}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  const { theme } = useTheme();
  return (
    <View style={styles.infoRow}>
      <Text style={[styles.infoLabel, { color: theme.colors.textSecondary }]}>
        {label}
      </Text>
      <Text style={[styles.infoValue, { color: theme.colors.text }]}>{value}</Text>
    </View>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  matchTitle: {
    fontSize: 18,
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
  scoreCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  teamScore: {
    paddingVertical: 12,
  },
  teamName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  score: {
    fontSize: 32,
    fontWeight: 'bold',
    marginRight: 8,
  },
  overs: {
    fontSize: 16,
  },
  divider: {
    height: 1,
    marginVertical: 8,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  infoCard: {
    borderRadius: 12,
    padding: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  infoLabel: {
    fontSize: 14,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  oversContainer: {
    gap: 8,
  },
  overBall: {
    padding: 12,
    borderRadius: 8,
  },
  overText: {
    fontSize: 16,
    fontFamily: 'monospace',
    letterSpacing: 4,
  },
});
