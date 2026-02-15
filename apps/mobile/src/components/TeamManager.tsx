import { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import { useTheme } from '@/theme';

interface Team {
  id: string;
  name: string;
}

interface TeamManagerProps {
  teams: Team[];
  onTeamsChange: (teams: Team[]) => void;
}

export function TeamManager({ teams, onTeamsChange }: TeamManagerProps) {
  const { theme } = useTheme();
  const [newTeamName, setNewTeamName] = useState('');

  const handleAddTeam = () => {
    if (newTeamName.trim()) {
      const newTeam: Team = {
        id: Date.now().toString(),
        name: newTeamName.trim(),
      };
      onTeamsChange([...teams, newTeam]);
      setNewTeamName('');
    }
  };

  const handleRemoveTeam = (teamId: string) => {
    onTeamsChange(teams.filter((t) => t.id !== teamId));
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: theme.colors.text }]}>
        Teams ({teams.length})
      </Text>
      <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
        Add at least 2 teams to the tournament
      </Text>

      {/* Add Team Input */}
      <View style={styles.addTeamRow}>
        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: theme.colors.surface,
              color: theme.colors.text,
              borderColor: theme.colors.border,
            },
          ]}
          value={newTeamName}
          onChangeText={setNewTeamName}
          placeholder="Enter team name"
          placeholderTextColor={theme.colors.textSecondary}
          onSubmitEditing={handleAddTeam}
        />
        <TouchableOpacity
          style={[
            styles.addButton,
            {
              backgroundColor: newTeamName.trim() ? theme.colors.primary : theme.colors.surface,
              borderColor: theme.colors.border,
            },
          ]}
          onPress={handleAddTeam}
          disabled={!newTeamName.trim()}
        >
          <Text
            style={[
              styles.addButtonText,
              { color: newTeamName.trim() ? '#fff' : theme.colors.textSecondary },
            ]}
          >
            Add
          </Text>
        </TouchableOpacity>
      </View>

      {/* Teams List */}
      <ScrollView style={styles.teamsList} showsVerticalScrollIndicator={false}>
        {teams.length === 0 ? (
          <View style={[styles.emptyState, { backgroundColor: theme.colors.surface }]}>
            <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>
              No teams added yet
            </Text>
          </View>
        ) : (
          teams.map((team, index) => (
            <View
              key={team.id}
              style={[
                styles.teamCard,
                { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
              ]}
            >
              <View style={styles.teamInfo}>
                <View style={[styles.teamNumber, { backgroundColor: theme.colors.primary }]}>
                  <Text style={styles.teamNumberText}>{index + 1}</Text>
                </View>
                <Text style={[styles.teamName, { color: theme.colors.text }]}>
                  {team.name}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.removeButton}
                onPress={() => handleRemoveTeam(team.id)}
              >
                <Text style={styles.removeButtonText}>✕</Text>
              </TouchableOpacity>
            </View>
          ))
        )}
      </ScrollView>

      {/* Team Count Warning */}
      {teams.length > 0 && teams.length < 2 && (
        <View style={[styles.warning, { backgroundColor: '#FFF3CD', borderColor: '#FFC107' }]}>
          <Text style={[styles.warningText, { color: '#856404' }]}>
            ⚠️ Add at least one more team
          </Text>
        </View>
      )}

      {/* Team Count Info */}
      {teams.length >= 2 && (
        <View style={[styles.info, { backgroundColor: '#D4EDDA', borderColor: '#28A745' }]}>
          <Text style={[styles.infoText, { color: '#155724' }]}>
            ✓ {teams.length} teams ready for tournament
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
  },
  subtitle: {
    fontSize: 14,
    marginTop: -8,
  },
  addTeamRow: {
    flexDirection: 'row',
    gap: 12,
  },
  input: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    fontSize: 16,
  },
  addButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    justifyContent: 'center',
  },
  addButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  teamsList: {
    maxHeight: 300,
  },
  emptyState: {
    padding: 24,
    borderRadius: 8,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
  },
  teamCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 8,
  },
  teamInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  teamNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  teamNumberText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  teamName: {
    fontSize: 16,
    fontWeight: '500',
    flex: 1,
  },
  removeButton: {
    padding: 8,
  },
  removeButtonText: {
    fontSize: 20,
    color: '#F44336',
  },
  warning: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  warningText: {
    fontSize: 14,
    fontWeight: '500',
  },
  info: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  infoText: {
    fontSize: 14,
    fontWeight: '500',
  },
});
