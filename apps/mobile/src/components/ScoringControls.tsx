import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '@/theme';

interface ScoringControlsProps {
  onRunsScored: (runs: number) => void;
  onExtra: (type: 'wide' | 'noball' | 'bye' | 'legbye') => void;
  onWicket: () => void;
  disabled?: boolean;
}

export function ScoringControls({
  onRunsScored,
  onExtra,
  onWicket,
  disabled = false,
}: ScoringControlsProps) {
  const { theme } = useTheme();

  const runsButtons = [0, 1, 2, 3, 4, 6];
  const extrasButtons = [
    { label: 'WD', value: 'wide' as const },
    { label: 'NB', value: 'noball' as const },
    { label: 'B', value: 'bye' as const },
    { label: 'LB', value: 'legbye' as const },
  ];

  return (
    <View style={styles.container}>
      {/* Runs Buttons */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Runs</Text>
        <View style={styles.runsGrid}>
          {runsButtons.map((runs) => (
            <TouchableOpacity
              key={runs}
              style={[
                styles.runsButton,
                {
                  backgroundColor:
                    runs === 4 || runs === 6
                      ? theme.colors.primary
                      : theme.colors.background,
                  borderColor: theme.colors.border,
                },
                disabled && styles.disabledButton,
              ]}
              onPress={() => onRunsScored(runs)}
              disabled={disabled}
            >
              <Text
                style={[
                  styles.runsButtonText,
                  {
                    color: runs === 4 || runs === 6 ? '#fff' : theme.colors.text,
                  },
                ]}
              >
                {runs}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Extras Buttons */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Extras</Text>
        <View style={styles.extrasGrid}>
          {extrasButtons.map((extra) => (
            <TouchableOpacity
              key={extra.value}
              style={[
                styles.extraButton,
                {
                  backgroundColor: theme.colors.warning,
                  borderColor: theme.colors.border,
                },
                disabled && styles.disabledButton,
              ]}
              onPress={() => onExtra(extra.value)}
              disabled={disabled}
            >
              <Text style={styles.extraButtonText}>{extra.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Wicket Button */}
      <TouchableOpacity
        style={[
          styles.wicketButton,
          { backgroundColor: theme.colors.error },
          disabled && styles.disabledButton,
        ]}
        onPress={onWicket}
        disabled={disabled}
      >
        <Text style={styles.wicketButtonText}>WICKET</Text>
      </TouchableOpacity>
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
    fontSize: 16,
    fontWeight: '600',
  },
  runsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  runsButton: {
    width: 70,
    height: 70,
    borderRadius: 12,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  runsButtonText: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  extrasGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  extraButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  extraButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  wicketButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  wicketButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 1,
  },
  disabledButton: {
    opacity: 0.4,
  },
});
