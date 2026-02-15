import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/theme';

interface BatsmanStats {
  name: string;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  strikeRate: number;
  isOut: boolean;
}

interface BowlerStats {
  name: string;
  overs: string;
  maidens: number;
  runs: number;
  wickets: number;
  economy: number;
}

interface ScorecardProps {
  batting: BatsmanStats[];
  bowling: BowlerStats[];
}

export function Scorecard({ batting, bowling }: ScorecardProps) {
  const { theme } = useTheme();

  return (
    <View style={styles.container}>
      {/* Batting Table */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
          Batting
        </Text>
        <View style={[styles.table, { borderColor: theme.colors.border }]}>
          {/* Header */}
          <View style={[styles.tableHeader, { backgroundColor: theme.colors.background }]}>
            <Text style={[styles.headerCell, styles.playerCell, { color: theme.colors.text }]}>
              Batsman
            </Text>
            <Text style={[styles.headerCell, styles.statCell, { color: theme.colors.text }]}>
              R
            </Text>
            <Text style={[styles.headerCell, styles.statCell, { color: theme.colors.text }]}>
              B
            </Text>
            <Text style={[styles.headerCell, styles.statCell, { color: theme.colors.text }]}>
              4s
            </Text>
            <Text style={[styles.headerCell, styles.statCell, { color: theme.colors.text }]}>
              6s
            </Text>
            <Text style={[styles.headerCell, styles.statCell, { color: theme.colors.text }]}>
              SR
            </Text>
          </View>

          {/* Rows */}
          {batting.map((batsman, idx) => (
            <View
              key={idx}
              style={[
                styles.tableRow,
                { borderTopColor: theme.colors.border },
                !batsman.isOut && styles.notOutRow,
              ]}
            >
              <Text style={[styles.cell, styles.playerCell, { color: theme.colors.text }]}>
                {batsman.name}
                {!batsman.isOut && <Text style={{ color: theme.colors.success }}>*</Text>}
              </Text>
              <Text style={[styles.cell, styles.statCell, { color: theme.colors.text }]}>
                {batsman.runs}
              </Text>
              <Text style={[styles.cell, styles.statCell, { color: theme.colors.text }]}>
                {batsman.balls}
              </Text>
              <Text style={[styles.cell, styles.statCell, { color: theme.colors.text }]}>
                {batsman.fours}
              </Text>
              <Text style={[styles.cell, styles.statCell, { color: theme.colors.text }]}>
                {batsman.sixes}
              </Text>
              <Text style={[styles.cell, styles.statCell, { color: theme.colors.text }]}>
                {batsman.strikeRate.toFixed(1)}
              </Text>
            </View>
          ))}
        </View>
      </View>

      {/* Bowling Table */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
          Bowling
        </Text>
        <View style={[styles.table, { borderColor: theme.colors.border }]}>
          {/* Header */}
          <View style={[styles.tableHeader, { backgroundColor: theme.colors.background }]}>
            <Text style={[styles.headerCell, styles.playerCell, { color: theme.colors.text }]}>
              Bowler
            </Text>
            <Text style={[styles.headerCell, styles.statCell, { color: theme.colors.text }]}>
              O
            </Text>
            <Text style={[styles.headerCell, styles.statCell, { color: theme.colors.text }]}>
              M
            </Text>
            <Text style={[styles.headerCell, styles.statCell, { color: theme.colors.text }]}>
              R
            </Text>
            <Text style={[styles.headerCell, styles.statCell, { color: theme.colors.text }]}>
              W
            </Text>
            <Text style={[styles.headerCell, styles.statCell, { color: theme.colors.text }]}>
              Econ
            </Text>
          </View>

          {/* Rows */}
          {bowling.map((bowler, idx) => (
            <View
              key={idx}
              style={[styles.tableRow, { borderTopColor: theme.colors.border }]}
            >
              <Text style={[styles.cell, styles.playerCell, { color: theme.colors.text }]}>
                {bowler.name}
              </Text>
              <Text style={[styles.cell, styles.statCell, { color: theme.colors.text }]}>
                {bowler.overs}
              </Text>
              <Text style={[styles.cell, styles.statCell, { color: theme.colors.text }]}>
                {bowler.maidens}
              </Text>
              <Text style={[styles.cell, styles.statCell, { color: theme.colors.text }]}>
                {bowler.runs}
              </Text>
              <Text style={[styles.cell, styles.statCell, { color: theme.colors.text }]}>
                {bowler.wickets}
              </Text>
              <Text style={[styles.cell, styles.statCell, { color: theme.colors.text }]}>
                {bowler.economy.toFixed(2)}
              </Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 24,
  },
  section: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  table: {
    borderWidth: 1,
    borderRadius: 8,
    overflow: 'hidden',
  },
  tableHeader: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderTopWidth: 1,
  },
  notOutRow: {
    // Could add background color for not out batsmen
  },
  headerCell: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  cell: {
    fontSize: 14,
  },
  playerCell: {
    flex: 2,
  },
  statCell: {
    flex: 1,
    textAlign: 'center',
  },
});
