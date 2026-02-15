import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { useTheme } from '@/theme';
import { ScoringControls } from '@/components';

export default function LiveScoringScreen() {
  const { theme } = useTheme();

  const [score, setScore] = useState({ runs: 0, wickets: 0, overs: 0, balls: 0 });
  const [currentBatsmen, setCurrentBatsmen] = useState([
    { name: 'Virat Kohli', runs: 45, balls: 32 },
    { name: 'Rohit Sharma', runs: 28, balls: 21 },
  ]);
  const [currentBowler] = useState({ name: 'Jasprit Bumrah', overs: '3.2', runs: 18, wickets: 1 });

  const handleRunsScored = (runs: number) => {
    setScore(prev => ({
      ...prev,
      runs: prev.runs + runs,
      balls: prev.balls + 1,
      overs: Math.floor((prev.balls + 1) / 6) + (prev.balls + 1) % 6 / 10,
    }));

    // Update current batsman
    setCurrentBatsmen(prev => {
      const updated = [...prev];
      updated[0] = { ...updated[0], runs: updated[0].runs + runs, balls: updated[0].balls + 1 };
      return updated;
    });
  };

  const handleExtra = (type: string) => {
    Alert.alert('Extra', `${type} recorded`);
    setScore(prev => ({ ...prev, runs: prev.runs + 1 }));
  };

  const handleWicket = () => {
    Alert.alert('Wicket!', 'Batsman dismissed');
    setScore(prev => ({
      ...prev,
      wickets: prev.wickets + 1,
      balls: prev.balls + 1,
      overs: Math.floor((prev.balls + 1) / 6) + (prev.balls + 1) % 6 / 10,
    }));
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        {/* Score Display */}
        <View style={[styles.scoreBoard, { backgroundColor: theme.colors.background }]}>
          <View style={styles.scoreRow}>
            <Text style={[styles.teamName, { color: theme.colors.text }]}>
              Mumbai Indians
            </Text>
          </View>
          <View style={styles.scoreRow}>
            <Text style={[styles.score, { color: theme.colors.text }]}>
              {score.runs}/{score.wickets}
            </Text>
            <Text style={[styles.overs, { color: theme.colors.textSecondary }]}>
              ({score.overs.toFixed(1)} ov)
            </Text>
          </View>
        </View>

        {/* Current Batsmen */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Current Batsmen
          </Text>
          {currentBatsmen.map((batsman, idx) => (
            <View
              key={idx}
              style={[styles.playerCard, { backgroundColor: theme.colors.surface }]}
            >
              <Text style={[styles.playerName, { color: theme.colors.text }]}>
                {batsman.name} {idx === 0 && '*'}
              </Text>
              <Text style={[styles.playerStats, { color: theme.colors.textSecondary }]}>
                {batsman.runs} ({batsman.balls})
              </Text>
            </View>
          ))}
        </View>

        {/* Current Bowler */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Current Bowler
          </Text>
          <View style={[styles.playerCard, { backgroundColor: theme.colors.surface }]}>
            <Text style={[styles.playerName, { color: theme.colors.text }]}>
              {currentBowler.name}
            </Text>
            <Text style={[styles.playerStats, { color: theme.colors.textSecondary }]}>
              {currentBowler.overs} ov • {currentBowler.runs}/{currentBowler.wickets}
            </Text>
          </View>
        </View>

        {/* Scoring Controls */}
        <View style={styles.section}>
          <ScoringControls
            onRunsScored={handleRunsScored}
            onExtra={handleExtra}
            onWicket={handleWicket}
          />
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
  scoreBoard: {
    padding: 20,
    borderRadius: 12,
    marginBottom: 24,
  },
  scoreRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 8,
  },
  teamName: {
    fontSize: 18,
    fontWeight: '600',
  },
  score: {
    fontSize: 48,
    fontWeight: 'bold',
  },
  overs: {
    fontSize: 20,
    marginLeft: 8,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  playerCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 8,
    marginBottom: 8,
  },
  playerName: {
    fontSize: 16,
    fontWeight: '600',
  },
  playerStats: {
    fontSize: 14,
  },
});
