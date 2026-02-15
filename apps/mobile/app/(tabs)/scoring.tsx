import { useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { useTheme } from '@/theme';
import { Button } from '@/components';

export default function ScoringTab() {
  const { theme } = useTheme();
  const [tossWinner, setTossWinner] = useState<string | null>(null);
  const [decision, setDecision] = useState<'bat' | 'field' | null>(null);

  const teams = ['Team A', 'Team B'];

  const handleToss = (team: string) => {
    setTossWinner(team);
  };

  const handleDecision = (choice: 'bat' | 'field') => {
    setDecision(choice);
    Alert.alert(
      'Toss Complete',
      `${tossWinner} won the toss and elected to ${choice} first`
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={[styles.title, { color: theme.colors.text }]}>Toss</Text>

        {!tossWinner ? (
          <>
            <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
              Who won the toss?
            </Text>

            <View style={styles.coinContainer}>
              <View
                style={[
                  styles.coin,
                  { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary },
                ]}
              >
                <Text style={styles.coinText}>🏏</Text>
              </View>
            </View>

            <View style={styles.buttonGroup}>
              {teams.map((team) => (
                <Button
                  key={team}
                  title={team}
                  onPress={() => handleToss(team)}
                  variant="primary"
                  style={styles.teamButton}
                />
              ))}
            </View>
          </>
        ) : !decision ? (
          <>
            <View
              style={[
                styles.resultCard,
                { backgroundColor: theme.colors.background },
              ]}
            >
              <Text style={[styles.winnerText, { color: theme.colors.text }]}>
                {tossWinner} won the toss
              </Text>
            </View>

            <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
              Choose to bat or field first
            </Text>

            <View style={styles.buttonGroup}>
              <Button
                title="Bat First"
                onPress={() => handleDecision('bat')}
                variant="primary"
                style={styles.decisionButton}
              />
              <Button
                title="Field First"
                onPress={() => handleDecision('field')}
                variant="secondary"
                style={styles.decisionButton}
              />
            </View>
          </>
        ) : (
          <View
            style={[
              styles.resultCard,
              { backgroundColor: theme.colors.success },
            ]}
          >
            <Text style={styles.completeText}>
              {tossWinner} won the toss and elected to {decision} first
            </Text>
            <Button
              title="Start Match"
              onPress={() => Alert.alert('Match Started!')}
              variant="outline"
              style={styles.startButton}
            />
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 32,
    textAlign: 'center',
  },
  coinContainer: {
    alignItems: 'center',
    marginVertical: 40,
  },
  coin: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  coinText: {
    fontSize: 48,
  },
  buttonGroup: {
    gap: 12,
  },
  teamButton: {
    marginVertical: 0,
  },
  decisionButton: {
    marginVertical: 0,
  },
  resultCard: {
    padding: 24,
    borderRadius: 12,
    marginBottom: 32,
    alignItems: 'center',
  },
  winnerText: {
    fontSize: 20,
    fontWeight: '600',
  },
  completeText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 16,
  },
  startButton: {
    backgroundColor: '#fff',
  },
});

