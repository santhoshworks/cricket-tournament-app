import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { LineChart, BarChart } from 'react-native-chart-kit';
import { useTheme } from '@/theme';

const screenWidth = Dimensions.get('window').width;

interface PlayerStatsProps {
  playerName?: string;
  recentScores?: number[];
  strikeRateHistory?: number[];
  averageByFormat?: { format: string; average: number }[];
}

export function PlayerStats({
  playerName = 'Player',
  recentScores = [45, 28, 62, 18, 34, 51, 72, 39, 88, 15],
  strikeRateHistory = [125, 138, 145, 110, 132, 148, 155, 128, 162, 118],
  averageByFormat = [
    { format: 'T20', average: 42.5 },
    { format: 'ODI', average: 38.2 },
    { format: 'Test', average: 35.8 },
  ],
}: PlayerStatsProps) {
  const { theme } = useTheme();

  const chartConfig = {
    backgroundColor: theme.colors.surface,
    backgroundGradientFrom: theme.colors.surface,
    backgroundGradientTo: theme.colors.surface,
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(76, 175, 80, ${opacity})`,
    labelColor: (opacity = 1) => theme.colors.text,
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: '4',
      strokeWidth: '2',
      stroke: theme.colors.primary,
    },
  };

  const totalRuns = recentScores.reduce((a, b) => a + b, 0);
  const avgScore = totalRuns / recentScores.length;
  const avgStrikeRate = strikeRateHistory.reduce((a, b) => a + b, 0) / strikeRateHistory.length;
  const highScore = Math.max(...recentScores);
  const fifties = recentScores.filter((s) => s >= 50 && s < 100).length;
  const hundreds = recentScores.filter((s) => s >= 100).length;

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: theme.colors.text }]}>
        {playerName} - Performance
      </Text>

      {/* Recent Form */}
      <View style={styles.chartSection}>
        <Text style={[styles.chartTitle, { color: theme.colors.text }]}>
          Last 10 Innings
        </Text>
        <LineChart
          data={{
            labels: recentScores.map((_, i) => `${i + 1}`),
            datasets: [
              {
                data: recentScores,
              },
            ],
          }}
          width={screenWidth - 40}
          height={220}
          chartConfig={chartConfig}
          bezier
          style={styles.chart}
          withInnerLines={false}
          withDots={true}
        />
      </View>

      {/* Strike Rate Trend */}
      <View style={styles.chartSection}>
        <Text style={[styles.chartTitle, { color: theme.colors.text }]}>
          Strike Rate Trend
        </Text>
        <LineChart
          data={{
            labels: strikeRateHistory.map((_, i) => (i % 2 === 0 ? `${i + 1}` : '')),
            datasets: [
              {
                data: strikeRateHistory,
              },
            ],
          }}
          width={screenWidth - 40}
          height={220}
          chartConfig={{
            ...chartConfig,
            color: (opacity = 1) => `rgba(255, 152, 0, ${opacity})`,
          }}
          style={styles.chart}
          withInnerLines={true}
        />
      </View>

      {/* Average by Format */}
      <View style={styles.chartSection}>
        <Text style={[styles.chartTitle, { color: theme.colors.text }]}>
          Average by Format
        </Text>
        <BarChart
          data={{
            labels: averageByFormat.map((f) => f.format),
            datasets: [
              {
                data: averageByFormat.map((f) => f.average),
              },
            ],
          }}
          width={screenWidth - 40}
          height={220}
          chartConfig={chartConfig}
          style={styles.chart}
          showValuesOnTopOfBars
          fromZero
        />
      </View>

      {/* Career Stats Summary */}
      <View style={[styles.statsGrid, { backgroundColor: theme.colors.surface }]}>
        <View style={styles.statBox}>
          <Text style={[styles.statValue, { color: theme.colors.primary }]}>
            {avgScore.toFixed(1)}
          </Text>
          <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
            Average
          </Text>
        </View>
        <View style={styles.statBox}>
          <Text style={[styles.statValue, { color: theme.colors.primary }]}>
            {avgStrikeRate.toFixed(1)}
          </Text>
          <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
            Strike Rate
          </Text>
        </View>
        <View style={styles.statBox}>
          <Text style={[styles.statValue, { color: theme.colors.primary }]}>
            {highScore}
          </Text>
          <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
            High Score
          </Text>
        </View>
        <View style={styles.statBox}>
          <Text style={[styles.statValue, { color: theme.colors.primary }]}>
            {fifties}/{hundreds}
          </Text>
          <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
            50s/100s
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    padding: 20,
    paddingBottom: 10,
  },
  chartSection: {
    marginVertical: 16,
    paddingHorizontal: 20,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  chart: {
    borderRadius: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    margin: 20,
    padding: 16,
    borderRadius: 12,
    gap: 16,
  },
  statBox: {
    flex: 1,
    minWidth: '45%',
    alignItems: 'center',
    gap: 4,
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: 12,
    textAlign: 'center',
  },
});
