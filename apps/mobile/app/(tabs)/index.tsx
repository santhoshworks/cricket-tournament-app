import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useTheme } from '@/theme';
import { useAuthStore } from '@/store';

export default function HomeTab() {
  const { theme } = useTheme();
  const user = useAuthStore((state) => state.user);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        {/* Welcome Section */}
        <View style={styles.welcomeSection}>
          <Text style={[styles.greeting, { color: theme.colors.textSecondary }]}>
            Welcome back,
          </Text>
          <Text style={[styles.userName, { color: theme.colors.text }]}>
            {user?.firstName || 'User'}
          </Text>
        </View>

        {/* Quick Stats */}
        <View style={styles.statsSection}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Quick Stats
          </Text>
          <View style={styles.statsGrid}>
            <View
              style={[
                styles.statCard,
                { backgroundColor: theme.colors.primary, opacity: 0.1 },
              ]}
            >
              <View
                style={[styles.statCardInner, { backgroundColor: theme.colors.primary }]}
              >
                <Text style={[styles.statValue, { color: '#fff' }]}>12</Text>
                <Text style={[styles.statLabel, { color: '#fff' }]}>Tournaments</Text>
              </View>
            </View>

            <View
              style={[
                styles.statCard,
                { backgroundColor: theme.colors.success, opacity: 0.1 },
              ]}
            >
              <View
                style={[styles.statCardInner, { backgroundColor: theme.colors.success }]}
              >
                <Text style={[styles.statValue, { color: '#fff' }]}>45</Text>
                <Text style={[styles.statLabel, { color: '#fff' }]}>Matches</Text>
              </View>
            </View>

            <View
              style={[
                styles.statCard,
                { backgroundColor: theme.colors.secondary, opacity: 0.1 },
              ]}
            >
              <View
                style={[
                  styles.statCardInner,
                  { backgroundColor: theme.colors.secondary },
                ]}
              >
                <Text style={[styles.statValue, { color: '#fff' }]}>8</Text>
                <Text style={[styles.statLabel, { color: '#fff' }]}>Live</Text>
              </View>
            </View>

            <View
              style={[
                styles.statCard,
                { backgroundColor: theme.colors.accent, opacity: 0.1 },
              ]}
            >
              <View
                style={[styles.statCardInner, { backgroundColor: theme.colors.accent }]}
              >
                <Text style={[styles.statValue, { color: '#fff' }]}>156</Text>
                <Text style={[styles.statLabel, { color: '#fff' }]}>Players</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Live Matches Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Live Matches
          </Text>
          <View
            style={[
              styles.emptyState,
              { backgroundColor: theme.colors.background, borderColor: theme.colors.border },
            ]}
          >
            <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>
              No live matches at the moment
            </Text>
          </View>
        </View>

        {/* Upcoming Matches Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Upcoming Matches
          </Text>
          <View
            style={[
              styles.emptyState,
              { backgroundColor: theme.colors.background, borderColor: theme.colors.border },
            ]}
          >
            <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>
              No upcoming matches scheduled
            </Text>
          </View>
        </View>

        {/* Recent Activity Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Recent Activity
          </Text>
          <View
            style={[
              styles.emptyState,
              { backgroundColor: theme.colors.background, borderColor: theme.colors.border },
            ]}
          >
            <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>
              No recent activity
            </Text>
          </View>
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
  welcomeSection: {
    marginBottom: 24,
  },
  greeting: {
    fontSize: 16,
    marginBottom: 4,
  },
  userName: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  statsSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 12,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
  },
  statCard: {
    width: '50%',
    padding: 6,
  },
  statCardInner: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  section: {
    marginBottom: 24,
  },
  emptyState: {
    padding: 32,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
  },
});
