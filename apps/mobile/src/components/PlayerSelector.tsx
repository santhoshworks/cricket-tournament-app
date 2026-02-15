import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useState } from 'react';
import { useTheme } from '@/theme';

interface Player {
  id: string;
  name: string;
  role: string;
}

interface PlayerSelectorProps {
  players: Player[];
  maxSelection?: number;
  onSelectionChange?: (selected: Player[]) => void;
}

export function PlayerSelector({
  players,
  maxSelection = 11,
  onSelectionChange,
}: PlayerSelectorProps) {
  const { theme } = useTheme();
  const [selectedPlayers, setSelectedPlayers] = useState<Set<string>>(new Set());

  const togglePlayer = (playerId: string) => {
    const newSelected = new Set(selectedPlayers);
    if (newSelected.has(playerId)) {
      newSelected.delete(playerId);
    } else {
      if (newSelected.size >= maxSelection) {
        return; // Max reached
      }
      newSelected.add(playerId);
    }
    setSelectedPlayers(newSelected);

    const selected = players.filter((p) => newSelected.has(p.id));
    onSelectionChange?.(selected);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.colors.text }]}>
          Select Playing XI
        </Text>
        <Text style={[styles.counter, { color: theme.colors.textSecondary }]}>
          {selectedPlayers.size}/{maxSelection}
        </Text>
      </View>

      <ScrollView style={styles.list}>
        {players.map((player) => {
          const isSelected = selectedPlayers.has(player.id);
          return (
            <TouchableOpacity
              key={player.id}
              style={[
                styles.playerItem,
                {
                  backgroundColor: isSelected
                    ? theme.colors.primary
                    : theme.colors.surface,
                  borderColor: theme.colors.border,
                },
              ]}
              onPress={() => togglePlayer(player.id)}
            >
              <View style={styles.playerInfo}>
                <Text
                  style={[
                    styles.playerName,
                    { color: isSelected ? '#fff' : theme.colors.text },
                  ]}
                >
                  {player.name}
                </Text>
                <Text
                  style={[
                    styles.playerRole,
                    { color: isSelected ? '#fff' : theme.colors.textSecondary },
                  ]}
                >
                  {player.role}
                </Text>
              </View>
              <View
                style={[
                  styles.checkbox,
                  {
                    backgroundColor: isSelected ? '#fff' : 'transparent',
                    borderColor: isSelected ? '#fff' : theme.colors.border,
                  },
                ]}
              >
                {isSelected && <Text style={styles.checkmark}>✓</Text>}
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
  },
  counter: {
    fontSize: 18,
    fontWeight: '600',
  },
  list: {
    flex: 1,
  },
  playerItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 8,
  },
  playerInfo: {
    flex: 1,
  },
  playerName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  playerRole: {
    fontSize: 14,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkmark: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#007AFF',
  },
});
