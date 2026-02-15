import { View, Text, StyleSheet, ScrollView, Dimensions } from 'react-native';
import { LineChart, BarChart, PieChart } from 'react-native-chart-kit';
import { useTheme } from '@/theme';

const screenWidth = Dimensions.get('window').width;

interface MatchStatsProps {
  runsByOver?: number[];
  runDistribution?: { name: string; runs: number; color: string }[];
  wicketsByOver?: { over: number; wickets: number }[];
}

export function MatchStats({
  runsByOver = [0, 6, 4, 8, 12, 6, 10, 14, 8, 6, 12, 15, 10, 8, 14, 12],
  runDistribution = [
    { name: 'Boundaries', runs: 45, color: '#4CAF50' },
    { name: 'Singles', runs: 28, color: '#2196F3' },
    { name: 'Twos', runs: 16, color: '#FF9800' },
    { name: 'Extras', runs: 8, color: '#F44336' },
  ],
  wicketsByOver,
}: MatchStatsProps) {
  const { theme } = useTheme();

  const chartConfig = {
    backgroundColor: theme.colors.surface,
    backgroundGradientFrom: theme.colors.surface,
    backgroundGradientTo: theme.colors.surface,
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(33, 150, 243, ${opacity})`,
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

  const pieChartData = runDistribution.map((item) => ({
    name: item.name,
    population: item.runs,
    color: item.color,
    legendFontColor: theme.colors.text,
    legendFontSize: 12,
  }));

  return (
    <ScrollView style={styles.container}>
      <Text style={[styles.title, { color: theme.colors.text }]}>
        Match Analytics
      </Text>

      {/* Run Rate by Over */}
      <View style={styles.chartSection}>
        <Text style={[styles.chartTitle, { color: theme.colors.text }]}>
          Runs by Over
        </Text>
        <LineChart
          data={{
            labels: runsByOver.map((_, i) => (i % 3 === 0 ? `${i + 1}` : '')),
            datasets: [
              {
                data: runsByOver,
              },
            ],
          }}
          width={screenWidth - 40}
          height={220}
          chartConfig={chartConfig}
          bezier
          style={styles.chart}
          withInnerLines={false}
          withOuterLines={true}
          withVerticalLabels={true}
          withHorizontalLabels={true}
        />
      </View>

      {/* Run Distribution */}
      <View style={styles.chartSection}>
        <Text style={[styles.chartTitle, { color: theme.colors.text }]}>
          Run Distribution
        </Text>
        <PieChart
          data={pieChartData}
          width={screenWidth - 40}
          height={220}
          chartConfig={chartConfig}
          accessor="population"
          backgroundColor="transparent"
          paddingLeft="15"
          style={styles.chart}
        />
      </View>

      {/* Partnership Bars */}
      <View style={styles.chartSection}>
        <Text style={[styles.chartTitle, { color: theme.colors.text }]}>
          Partnership Breakdown
        </Text>
        <BarChart
          data={{
            labels: ['1st', '2nd', '3rd', '4th', '5th'],
            datasets: [
              {
                data: [45, 28, 62, 18, 34],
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

      {/* Stats Summary */}
      <View style={[styles.summarySection, { backgroundColor: theme.colors.surface }]}>
        <Text style={[styles.summaryTitle, { color: theme.colors.text }]}>
          Key Insights
        </Text>
        <View style={styles.insightRow}>
          <Text style={[styles.insightLabel, { color: theme.colors.textSecondary }]}>
            Highest Scoring Over:
          </Text>
          <Text style={[styles.insightValue, { color: theme.colors.text }]}>
            {Math.max(...runsByOver)} runs (Over {runsByOver.indexOf(Math.max(...runsByOver)) + 1})
          </Text>
        </View>
        <View style={styles.insightRow}>
          <Text style={[styles.insightLabel, { color: theme.colors.textSecondary }]}>
            Average Run Rate:
          </Text>
          <Text style={[styles.insightValue, { color: theme.colors.text }]}>
            {(runsByOver.reduce((a, b) => a + b, 0) / runsByOver.length).toFixed(2)} per over
          </Text>
        </View>
        <View style={styles.insightRow}>
          <Text style={[styles.insightLabel, { color: theme.colors.textSecondary }]}>
            Boundary %:
          </Text>
          <Text style={[styles.insightValue, { color: theme.colors.text }]}>
            {((runDistribution[0].runs / runDistribution.reduce((a, b) => a + b.runs, 0)) * 100).toFixed(1)}%
          </Text>
        </View>
      </View>
    </ScrollView>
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
  summarySection: {
    margin: 20,
    padding: 16,
    borderRadius: 12,
    gap: 12,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  insightRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  insightLabel: {
    fontSize: 14,
    flex: 1,
  },
  insightValue: {
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
  },
});
