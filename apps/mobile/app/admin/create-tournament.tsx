import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '@/theme';
import { Button } from '@/components';
import { TournamentForm } from '@/components/TournamentForm';
import { TeamManager } from '@/components/TeamManager';

type Step = 1 | 2 | 3;

interface Team {
  id: string;
  name: string;
}

export default function CreateTournamentScreen() {
  const { theme } = useTheme();
  const [step, setStep] = useState<Step>(1);
  const [loading, setLoading] = useState(false);

  // Tournament Details
  const [name, setName] = useState('');
  const [format, setFormat] = useState<'T20' | 'ODI' | 'Test'>('T20');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [location, setLocation] = useState('');

  // Teams
  const [teams, setTeams] = useState<Team[]>([]);

  const canProceedStep1 = name.trim().length > 0;
  const canProceedStep2 = teams.length >= 2;

  const handleNext = () => {
    if (step === 1 && canProceedStep1) {
      setStep(2);
    } else if (step === 2 && canProceedStep2) {
      setStep(3);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep((step - 1) as Step);
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      // Mock API call
      await new Promise((resolve) => setTimeout(resolve, 1500));

      Alert.alert(
        'Success',
        'Tournament created successfully!',
        [
          {
            text: 'OK',
            onPress: () => router.back(),
          },
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to create tournament. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.colors.surface }]}>
        <Text style={[styles.title, { color: theme.colors.text }]}>
          Create Tournament
        </Text>
        <View style={styles.stepsIndicator}>
          {[1, 2, 3].map((s) => (
            <View key={s} style={styles.stepContainer}>
              <View
                style={[
                  styles.stepCircle,
                  {
                    backgroundColor: step >= s ? theme.colors.primary : theme.colors.surface,
                    borderColor: theme.colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.stepNumber,
                    { color: step >= s ? '#fff' : theme.colors.textSecondary },
                  ]}
                >
                  {s}
                </Text>
              </View>
              {s < 3 && (
                <View
                  style={[
                    styles.stepLine,
                    {
                      backgroundColor: step > s ? theme.colors.primary : theme.colors.border,
                    },
                  ]}
                />
              )}
            </View>
          ))}
        </View>
        <View style={styles.stepLabels}>
          <Text style={[styles.stepLabel, { color: theme.colors.textSecondary }]}>
            Details
          </Text>
          <Text style={[styles.stepLabel, { color: theme.colors.textSecondary }]}>
            Teams
          </Text>
          <Text style={[styles.stepLabel, { color: theme.colors.textSecondary }]}>
            Review
          </Text>
        </View>
      </View>

      {/* Content */}
      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        {step === 1 && (
          <TournamentForm
            name={name}
            onNameChange={setName}
            format={format}
            onFormatChange={setFormat}
            startDate={startDate}
            onStartDateChange={setStartDate}
            endDate={endDate}
            onEndDateChange={setEndDate}
            location={location}
            onLocationChange={setLocation}
          />
        )}

        {step === 2 && <TeamManager teams={teams} onTeamsChange={setTeams} />}

        {step === 3 && (
          <View style={styles.review}>
            <Text style={[styles.reviewTitle, { color: theme.colors.text }]}>
              Review Tournament
            </Text>

            <View style={[styles.reviewSection, { backgroundColor: theme.colors.surface }]}>
              <Text style={[styles.reviewSectionTitle, { color: theme.colors.text }]}>
                Tournament Details
              </Text>
              <View style={styles.reviewRow}>
                <Text style={[styles.reviewLabel, { color: theme.colors.textSecondary }]}>
                  Name:
                </Text>
                <Text style={[styles.reviewValue, { color: theme.colors.text }]}>
                  {name}
                </Text>
              </View>
              <View style={styles.reviewRow}>
                <Text style={[styles.reviewLabel, { color: theme.colors.textSecondary }]}>
                  Format:
                </Text>
                <Text style={[styles.reviewValue, { color: theme.colors.text }]}>
                  {format}
                </Text>
              </View>
              {location && (
                <View style={styles.reviewRow}>
                  <Text style={[styles.reviewLabel, { color: theme.colors.textSecondary }]}>
                    Location:
                  </Text>
                  <Text style={[styles.reviewValue, { color: theme.colors.text }]}>
                    {location}
                  </Text>
                </View>
              )}
              {(startDate || endDate) && (
                <View style={styles.reviewRow}>
                  <Text style={[styles.reviewLabel, { color: theme.colors.textSecondary }]}>
                    Dates:
                  </Text>
                  <Text style={[styles.reviewValue, { color: theme.colors.text }]}>
                    {startDate || 'TBD'} - {endDate || 'TBD'}
                  </Text>
                </View>
              )}
            </View>

            <View style={[styles.reviewSection, { backgroundColor: theme.colors.surface }]}>
              <Text style={[styles.reviewSectionTitle, { color: theme.colors.text }]}>
                Teams ({teams.length})
              </Text>
              {teams.map((team, index) => (
                <View key={team.id} style={styles.reviewRow}>
                  <Text style={[styles.reviewLabel, { color: theme.colors.textSecondary }]}>
                    {index + 1}.
                  </Text>
                  <Text style={[styles.reviewValue, { color: theme.colors.text }]}>
                    {team.name}
                  </Text>
                </View>
              ))}
            </View>

            <View style={[styles.infoBox, { backgroundColor: '#E3F2FD', borderColor: '#2196F3' }]}>
              <Text style={[styles.infoText, { color: '#1565C0' }]}>
                ℹ️ Matches will be auto-generated in round-robin format after tournament creation
              </Text>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Actions */}
      <View style={[styles.actions, { backgroundColor: theme.colors.surface }]}>
        <Button
          title={step === 1 ? 'Cancel' : 'Back'}
          onPress={step === 1 ? () => router.back() : handleBack}
          variant="outline"
          style={styles.actionButton}
        />
        <Button
          title={step === 3 ? 'Create Tournament' : 'Next'}
          onPress={step === 3 ? handleSubmit : handleNext}
          disabled={step === 1 ? !canProceedStep1 : step === 2 ? !canProceedStep2 : false}
          loading={loading}
          style={styles.actionButton}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 20,
    paddingTop: 60,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 24,
  },
  stepsIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  stepContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepNumber: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  stepLine: {
    flex: 1,
    height: 2,
  },
  stepLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  stepLabel: {
    fontSize: 12,
    flex: 1,
    textAlign: 'center',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
  },
  review: {
    gap: 20,
  },
  reviewTitle: {
    fontSize: 20,
    fontWeight: '600',
  },
  reviewSection: {
    padding: 16,
    borderRadius: 12,
    gap: 12,
  },
  reviewSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  reviewRow: {
    flexDirection: 'row',
    gap: 12,
  },
  reviewLabel: {
    fontSize: 14,
    width: 80,
  },
  reviewValue: {
    fontSize: 14,
    fontWeight: '500',
    flex: 1,
  },
  infoBox: {
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
  },
  infoText: {
    fontSize: 14,
    lineHeight: 20,
  },
  actions: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
  },
  actionButton: {
    flex: 1,
    marginVertical: 0,
  },
});
