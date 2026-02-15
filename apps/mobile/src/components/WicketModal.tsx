import { useState } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, ScrollView } from 'react-native';
import { useTheme } from '@/theme';
import { Button } from './Button';

type DismissalType =
  | 'bowled'
  | 'caught'
  | 'lbw'
  | 'run_out'
  | 'stumped'
  | 'hit_wicket'
  | 'retired';

interface WicketModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: (dismissal: DismissalType, fielder?: string) => void;
  fielders?: string[];
}

export function WicketModal({ visible, onClose, onConfirm, fielders = [] }: WicketModalProps) {
  const { theme } = useTheme();
  const [dismissalType, setDismissalType] = useState<DismissalType | null>(null);
  const [selectedFielder, setSelectedFielder] = useState<string | null>(null);

  const dismissalTypes: { value: DismissalType; label: string; needsFielder: boolean }[] = [
    { value: 'bowled', label: 'Bowled', needsFielder: false },
    { value: 'caught', label: 'Caught', needsFielder: true },
    { value: 'lbw', label: 'LBW', needsFielder: false },
    { value: 'run_out', label: 'Run Out', needsFielder: true },
    { value: 'stumped', label: 'Stumped', needsFielder: true },
    { value: 'hit_wicket', label: 'Hit Wicket', needsFielder: false },
    { value: 'retired', label: 'Retired Hurt', needsFielder: false },
  ];

  const selectedDismissal = dismissalTypes.find((d) => d.value === dismissalType);

  const handleConfirm = () => {
    if (!dismissalType) return;
    onConfirm(dismissalType, selectedFielder || undefined);
    handleReset();
  };

  const handleReset = () => {
    setDismissalType(null);
    setSelectedFielder(null);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={[styles.modal, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.title, { color: theme.colors.text }]}>
            Wicket Details
          </Text>

          {/* Dismissal Type Selection */}
          {!dismissalType ? (
            <ScrollView style={styles.optionsList}>
              {dismissalTypes.map((type) => (
                <TouchableOpacity
                  key={type.value}
                  style={[
                    styles.option,
                    { borderColor: theme.colors.border },
                  ]}
                  onPress={() => setDismissalType(type.value)}
                >
                  <Text style={[styles.optionText, { color: theme.colors.text }]}>
                    {type.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          ) : selectedDismissal?.needsFielder && !selectedFielder ? (
            /* Fielder Selection */
            <ScrollView style={styles.optionsList}>
              <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
                Select Fielder
              </Text>
              {fielders.map((fielder) => (
                <TouchableOpacity
                  key={fielder}
                  style={[
                    styles.option,
                    { borderColor: theme.colors.border },
                  ]}
                  onPress={() => setSelectedFielder(fielder)}
                >
                  <Text style={[styles.optionText, { color: theme.colors.text }]}>
                    {fielder}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          ) : (
            /* Summary */
            <View style={styles.summary}>
              <Text style={[styles.summaryText, { color: theme.colors.text }]}>
                Dismissal: {selectedDismissal?.label}
              </Text>
              {selectedFielder && (
                <Text style={[styles.summaryText, { color: theme.colors.text }]}>
                  Fielder: {selectedFielder}
                </Text>
              )}
            </View>
          )}

          {/* Actions */}
          <View style={styles.actions}>
            {dismissalType && (
              <Button
                title="Confirm"
                onPress={handleConfirm}
                variant="primary"
                style={styles.actionButton}
              />
            )}
            <Button
              title="Cancel"
              onPress={handleReset}
              variant="outline"
              style={styles.actionButton}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modal: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    maxHeight: '80%',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 12,
  },
  optionsList: {
    marginBottom: 20,
    maxHeight: 300,
  },
  option: {
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 8,
  },
  optionText: {
    fontSize: 16,
    fontWeight: '500',
  },
  summary: {
    padding: 20,
    marginBottom: 20,
    gap: 8,
  },
  summaryText: {
    fontSize: 18,
    fontWeight: '600',
  },
  actions: {
    gap: 12,
  },
  actionButton: {
    marginVertical: 0,
  },
});
