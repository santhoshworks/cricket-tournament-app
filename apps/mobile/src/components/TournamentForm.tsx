import { View, Text, StyleSheet, TextInput, TouchableOpacity } from 'react-native';
import { useTheme } from '@/theme';

interface TournamentFormProps {
  name: string;
  onNameChange: (value: string) => void;
  format: 'T20' | 'ODI' | 'Test';
  onFormatChange: (value: 'T20' | 'ODI' | 'Test') => void;
  startDate: string;
  onStartDateChange: (value: string) => void;
  endDate: string;
  onEndDateChange: (value: string) => void;
  location: string;
  onLocationChange: (value: string) => void;
}

export function TournamentForm({
  name,
  onNameChange,
  format,
  onFormatChange,
  startDate,
  onStartDateChange,
  endDate,
  onEndDateChange,
  location,
  onLocationChange,
}: TournamentFormProps) {
  const { theme } = useTheme();

  const formats: Array<'T20' | 'ODI' | 'Test'> = ['T20', 'ODI', 'Test'];

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: theme.colors.text }]}>
        Tournament Details
      </Text>

      {/* Tournament Name */}
      <View style={styles.field}>
        <Text style={[styles.label, { color: theme.colors.text }]}>
          Tournament Name *
        </Text>
        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: theme.colors.surface,
              color: theme.colors.text,
              borderColor: theme.colors.border,
            },
          ]}
          value={name}
          onChangeText={onNameChange}
          placeholder="Enter tournament name"
          placeholderTextColor={theme.colors.textSecondary}
        />
      </View>

      {/* Format Selection */}
      <View style={styles.field}>
        <Text style={[styles.label, { color: theme.colors.text }]}>
          Format *
        </Text>
        <View style={styles.formatRow}>
          {formats.map((f) => (
            <TouchableOpacity
              key={f}
              style={[
                styles.formatButton,
                {
                  backgroundColor: format === f ? theme.colors.primary : theme.colors.surface,
                  borderColor: theme.colors.border,
                },
              ]}
              onPress={() => onFormatChange(f)}
            >
              <Text
                style={[
                  styles.formatText,
                  { color: format === f ? '#fff' : theme.colors.text },
                ]}
              >
                {f}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Location */}
      <View style={styles.field}>
        <Text style={[styles.label, { color: theme.colors.text }]}>
          Location
        </Text>
        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: theme.colors.surface,
              color: theme.colors.text,
              borderColor: theme.colors.border,
            },
          ]}
          value={location}
          onChangeText={onLocationChange}
          placeholder="Enter location"
          placeholderTextColor={theme.colors.textSecondary}
        />
      </View>

      {/* Dates */}
      <View style={styles.dateRow}>
        <View style={[styles.field, styles.dateField]}>
          <Text style={[styles.label, { color: theme.colors.text }]}>
            Start Date
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: theme.colors.surface,
                color: theme.colors.text,
                borderColor: theme.colors.border,
              },
            ]}
            value={startDate}
            onChangeText={onStartDateChange}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={theme.colors.textSecondary}
          />
        </View>
        <View style={[styles.field, styles.dateField]}>
          <Text style={[styles.label, { color: theme.colors.text }]}>
            End Date
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: theme.colors.surface,
                color: theme.colors.text,
                borderColor: theme.colors.border,
              },
            ]}
            value={endDate}
            onChangeText={onEndDateChange}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={theme.colors.textSecondary}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 4,
  },
  field: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
  },
  input: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    fontSize: 16,
  },
  formatRow: {
    flexDirection: 'row',
    gap: 12,
  },
  formatButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  formatText: {
    fontSize: 16,
    fontWeight: '600',
  },
  dateRow: {
    flexDirection: 'row',
    gap: 12,
  },
  dateField: {
    flex: 1,
  },
});
