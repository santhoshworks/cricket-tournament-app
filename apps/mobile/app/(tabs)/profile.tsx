import { View, Text, StyleSheet, Alert, ScrollView, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '@/theme';
import { useAuthStore } from '@/store';
import { Button } from '@/components';

export default function ProfileTab() {
  const { theme } = useTheme();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const loading = useAuthStore((state) => state.loading);

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/(auth)/login');
        },
      },
    ]);
  };

  // Mock player statistics (would come from API)
  const playerStats = {
    batting: {
      matches: 87,
      innings: 82,
      runs: 2845,
      average: 38.45,
      strikeRate: 142.8,
      highScore: 112,
      fifties: 18,
      hundreds: 5,
      fours: 285,
      sixes: 92,
    },
    bowling: {
      matches: 87,
      innings: 45,
      wickets: 34,
      average: 28.5,
      economy: 7.2,
      strikeRate: 23.7,
      bestFigures: '4/22',
      fourWickets: 2,
      fiveWickets: 0,
    },
    fielding: {
      catches: 42,
      runOuts: 8,
      stumpings: 0,
    },
  };

  const recentMatches = [
    { id: 1, opponent: 'Team A', runs: 45, wickets: 2, result: 'Won' },
    { id: 2, opponent: 'Team B', runs: 72, wickets: 0, result: 'Lost' },
    { id: 3, opponent: 'Team C', runs: 28, wickets: 1, result: 'Won' },
    { id: 4, opponent: 'Team D', runs: 88, wickets: 3, result: 'Won' },
    { id: 5, opponent: 'Team E', runs: 34, wickets: 0, result: 'Lost' },
  ];

  const achievements = [
    { id: 1, title: 'Century Maker', description: 'Scored 5 centuries', icon: '💯' },
    { id: 2, title: 'Strike Master', description: 'Strike rate over 140', icon: '⚡' },
    { id: 3, title: 'Match Winner', description: 'Won 50+ matches', icon: '🏆' },
    { id: 4, title: 'Six Machine', description: 'Hit 90+ sixes', icon: '🚀' },
  ];

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView style={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.colors.text }]}>Player Profile</Text>
          {user && (
            <View style={[styles.userInfo, { backgroundColor: theme.colors.surface }]}>
              <View style={[styles.avatar, { backgroundColor: theme.colors.primary }]}>
                <Text style={styles.avatarText}>
                  {user.firstName?.[0]}{user.lastName?.[0]}
                </Text>
              </View>
              <View style={styles.userDetails}>
                <Text style={[styles.name, { color: theme.colors.text }]}>
                  {user.firstName} {user.lastName}
                </Text>
                <Text style={[styles.email, { color: theme.colors.textSecondary }]}>
                  {user.email}
                </Text>
                <Text style={[styles.role, { color: theme.colors.primary }]}>
                  {user.role}
                </Text>
              </View>
            </View>
          )}
        </View>

        {/* Career Statistics */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Career Statistics
          </Text>

          {/* Batting Stats */}
          <View style={[styles.statsCard, { backgroundColor: theme.colors.surface }]}>
            <Text style={[styles.statsCardTitle, { color: theme.colors.text }]}>
              Batting
            </Text>
            <View style={styles.statsGrid}>
              <View style={styles.statItem}>
                <Text style={[styles.statValue, { color: theme.colors.primary }]}>
                  {playerStats.batting.runs}
                </Text>
                <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                  Runs
                </Text>
              </View>
              <View style={styles.statItem}>
                <Text style={[styles.statValue, { color: theme.colors.primary }]}>
                  {playerStats.batting.average}
                </Text>
                <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                  Average
                </Text>
              </View>
              <View style={styles.statItem}>
                <Text style={[styles.statValue, { color: theme.colors.primary }]}>
                  {playerStats.batting.strikeRate}
                </Text>
                <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                  Strike Rate
                </Text>
              </View>
              <View style={styles.statItem}>
                <Text style={[styles.statValue, { color: theme.colors.primary }]}>
                  {playerStats.batting.highScore}
                </Text>
                <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                  High Score
                </Text>
              </View>
              <View style={styles.statItem}>
                <Text style={[styles.statValue, { color: theme.colors.primary }]}>
                  {playerStats.batting.hundreds}/{playerStats.batting.fifties}
                </Text>
                <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                  100s/50s
                </Text>
              </View>
              <View style={styles.statItem}>
                <Text style={[styles.statValue, { color: theme.colors.primary }]}>
                  {playerStats.batting.sixes}
                </Text>
                <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                  Sixes
                </Text>
              </View>
            </View>
          </View>

          {/* Bowling Stats */}
          <View style={[styles.statsCard, { backgroundColor: theme.colors.surface }]}>
            <Text style={[styles.statsCardTitle, { color: theme.colors.text }]}>
              Bowling
            </Text>
            <View style={styles.statsGrid}>
              <View style={styles.statItem}>
                <Text style={[styles.statValue, { color: theme.colors.primary }]}>
                  {playerStats.bowling.wickets}
                </Text>
                <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                  Wickets
                </Text>
              </View>
              <View style={styles.statItem}>
                <Text style={[styles.statValue, { color: theme.colors.primary }]}>
                  {playerStats.bowling.average}
                </Text>
                <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                  Average
                </Text>
              </View>
              <View style={styles.statItem}>
                <Text style={[styles.statValue, { color: theme.colors.primary }]}>
                  {playerStats.bowling.economy}
                </Text>
                <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                  Economy
                </Text>
              </View>
              <View style={styles.statItem}>
                <Text style={[styles.statValue, { color: theme.colors.primary }]}>
                  {playerStats.bowling.bestFigures}
                </Text>
                <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                  Best
                </Text>
              </View>
            </View>
          </View>

          {/* Fielding Stats */}
          <View style={[styles.statsCard, { backgroundColor: theme.colors.surface }]}>
            <Text style={[styles.statsCardTitle, { color: theme.colors.text }]}>
              Fielding
            </Text>
            <View style={styles.statsGrid}>
              <View style={styles.statItem}>
                <Text style={[styles.statValue, { color: theme.colors.primary }]}>
                  {playerStats.fielding.catches}
                </Text>
                <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                  Catches
                </Text>
              </View>
              <View style={styles.statItem}>
                <Text style={[styles.statValue, { color: theme.colors.primary }]}>
                  {playerStats.fielding.runOuts}
                </Text>
                <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                  Run Outs
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Recent Matches */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Recent Matches
          </Text>
          {recentMatches.map((match) => (
            <TouchableOpacity
              key={match.id}
              style={[styles.matchCard, { backgroundColor: theme.colors.surface }]}
            >
              <View style={styles.matchInfo}>
                <Text style={[styles.matchOpponent, { color: theme.colors.text }]}>
                  vs {match.opponent}
                </Text>
                <Text style={[styles.matchStats, { color: theme.colors.textSecondary }]}>
                  {match.runs} runs, {match.wickets} wickets
                </Text>
              </View>
              <View
                style={[
                  styles.resultBadge,
                  {
                    backgroundColor:
                      match.result === 'Won' ? '#4CAF50' : '#F44336',
                  },
                ]}
              >
                <Text style={styles.resultText}>{match.result}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Achievements */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Achievements
          </Text>
          <View style={styles.achievementsGrid}>
            {achievements.map((achievement) => (
              <View
                key={achievement.id}
                style={[styles.achievementCard, { backgroundColor: theme.colors.surface }]}
              >
                <Text style={styles.achievementIcon}>{achievement.icon}</Text>
                <Text style={[styles.achievementTitle, { color: theme.colors.text }]}>
                  {achievement.title}
                </Text>
                <Text
                  style={[styles.achievementDesc, { color: theme.colors.textSecondary }]}
                >
                  {achievement.description}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Logout Button */}
        <View style={styles.actions}>
          <Button
            title="Logout"
            onPress={handleLogout}
            loading={loading}
            variant="outline"
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  header: {
    padding: 20,
    paddingTop: 60,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  userInfo: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 12,
    gap: 16,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  userDetails: {
    flex: 1,
    justifyContent: 'center',
  },
  name: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 4,
  },
  email: {
    fontSize: 14,
    marginBottom: 4,
  },
  role: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  section: {
    padding: 20,
    paddingTop: 0,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 16,
  },
  statsCard: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  statsCardTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  statItem: {
    flex: 1,
    minWidth: '30%',
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: 12,
    marginTop: 4,
  },
  matchCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  matchInfo: {
    flex: 1,
  },
  matchOpponent: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  matchStats: {
    fontSize: 14,
  },
  resultBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  resultText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  achievementsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  achievementCard: {
    flex: 1,
    minWidth: '45%',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  achievementIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  achievementTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
    textAlign: 'center',
  },
  achievementDesc: {
    fontSize: 11,
    textAlign: 'center',
  },
  actions: {
    padding: 20,
    paddingTop: 0,
    paddingBottom: 40,
  },
});
