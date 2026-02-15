import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '@/theme';

interface WagonWheelProps {
  onShotSelect: (zone: number, runs: number) => void;
  disabled?: boolean;
}

export function WagonWheel({ onShotSelect, disabled = false }: WagonWheelProps) {
  const { theme } = useTheme();

  // Cricket field zones (8 segments)
  const zones = [
    { id: 1, label: 'Fine Leg', angle: 0 },
    { id: 2, label: 'Square Leg', angle: 45 },
    { id: 3, label: 'Mid Wicket', angle: 90 },
    { id: 4, label: 'Long On', angle: 135 },
    { id: 5, label: 'Long Off', angle: 180 },
    { id: 6, label: 'Cover', angle: 225 },
    { id: 7, label: 'Point', angle: 270 },
    { id: 8, label: 'Third Man', angle: 315 },
  ];

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: theme.colors.text }]}>
        Wagon Wheel
      </Text>
      <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
        Select shot direction
      </Text>

      {/* Field Visualization */}
      <View style={styles.field}>
        <View
          style={[
            styles.circle,
            { borderColor: theme.colors.border },
          ]}
        >
          {/* Pitch in center */}
          <View style={[styles.pitch, { backgroundColor: theme.colors.primary }]}>
            <Text style={styles.pitchText}>🏏</Text>
          </View>

          {/* Zone Buttons */}
          {zones.map((zone, idx) => {
            const isTop = idx < 4;
            const isLeft = idx % 4 < 2;

            return (
              <TouchableOpacity
                key={zone.id}
                style={[
                  styles.zone,
                  {
                    backgroundColor: theme.colors.background,
                    borderColor: theme.colors.border,
                    top: isTop ? 10 : undefined,
                    bottom: isTop ? undefined : 10,
                    left: isLeft ? 10 : undefined,
                    right: isLeft ? undefined : 10,
                  },
                  disabled && styles.disabled,
                ]}
                onPress={() => !disabled && onShotSelect(zone.id, 4)}
                disabled={disabled}
              >
                <Text style={[styles.zoneText, { color: theme.colors.text }]}>
                  {zone.label.split(' ')[0]}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Quick Run Buttons */}
      <View style={styles.runsRow}>
        {[1, 2, 4, 6].map((runs) => (
          <TouchableOpacity
            key={runs}
            style={[
              styles.runButton,
              {
                backgroundColor:
                  runs === 4 || runs === 6 ? theme.colors.primary : theme.colors.background,
                borderColor: theme.colors.border,
              },
              disabled && styles.disabled,
            ]}
            onPress={() => !disabled && onShotSelect(1, runs)}
            disabled={disabled}
          >
            <Text
              style={[
                styles.runButtonText,
                { color: runs === 4 || runs === 6 ? '#fff' : theme.colors.text },
              ]}
            >
              {runs}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  subtitle: {
    fontSize: 14,
  },
  field: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  circle: {
    width: 280,
    height: 280,
    borderRadius: 140,
    borderWidth: 2,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pitch: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pitchText: {
    fontSize: 24,
  },
  zone: {
    position: 'absolute',
    width: 70,
    height: 50,
    borderRadius: 8,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  zoneText: {
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
  },
  runsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
  },
  runButton: {
    width: 60,
    height: 60,
    borderRadius: 8,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  runButtonText: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  disabled: {
    opacity: 0.4,
  },
});
