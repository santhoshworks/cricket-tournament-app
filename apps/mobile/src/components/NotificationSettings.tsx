import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Switch, ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '@/theme';
import { useNotifications } from '@/hooks';

interface NotificationPreferences {
  matchStart: boolean;
  scoreUpdates: boolean;
  wickets: boolean;
  matchEnd: boolean;
  tournamentStart: boolean;
  boundaries: boolean;
  milestones: boolean;
}

const DEFAULT_PREFERENCES: NotificationPreferences = {
  matchStart: true,
  scoreUpdates: true,
  wickets: true,
  matchEnd: true,
  tournamentStart: true,
  boundaries: true,
  milestones: true,
};

const STORAGE_KEY = '@notification_preferences';

export function NotificationSettings() {
  const { theme } = useTheme();
  const { hasPermission, requestPermission, permissionStatus } = useNotifications();
  const [preferences, setPreferences] = useState<NotificationPreferences>(DEFAULT_PREFERENCES);

  useEffect(() => {
    loadPreferences();
  }, []);

  const loadPreferences = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        setPreferences(JSON.parse(stored));
      }
    } catch (error) {
      console.error('[NotificationSettings] Failed to load preferences:', error);
    }
  };

  const savePreferences = async (newPreferences: NotificationPreferences) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newPreferences));
      setPreferences(newPreferences);
    } catch (error) {
      console.error('[NotificationSettings] Failed to save preferences:', error);
    }
  };

  const togglePreference = (key: keyof NotificationPreferences) => {
    const newPreferences = {
      ...preferences,
      [key]: !preferences[key],
    };
    savePreferences(newPreferences);
  };

  const settings = [
    {
      key: 'matchStart' as const,
      title: 'Match Start',
      description: 'Notify when a match begins',
    },
    {
      key: 'scoreUpdates' as const,
      title: 'Score Updates',
      description: 'Get updates on score changes',
    },
    {
      key: 'boundaries' as const,
      title: 'Boundaries',
      description: 'Notify on fours and sixes',
    },
    {
      key: 'wickets' as const,
      title: 'Wickets',
      description: 'Get notified when a wicket falls',
    },
    {
      key: 'milestones' as const,
      title: 'Milestones',
      description: 'Notify on player milestones (50s, 100s)',
    },
    {
      key: 'matchEnd' as const,
      title: 'Match End',
      description: 'Notify when a match concludes',
    },
    {
      key: 'tournamentStart' as const,
      title: 'Tournament Start',
      description: 'Get notified when tournaments begin',
    },
  ];

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.content}>
        <Text style={[styles.title, { color: theme.colors.text }]}>
          Notification Settings
        </Text>

        {/* Permission Status */}
        <View
          style={[
            styles.permissionCard,
            {
              backgroundColor: hasPermission ? '#E8F5E9' : '#FFF3E0',
              borderColor: hasPermission ? '#4CAF50' : '#FF9800',
            },
          ]}
        >
          <Text style={[styles.permissionTitle, { color: hasPermission ? '#2E7D32' : '#E65100' }]}>
            {hasPermission ? '✓ Notifications Enabled' : '⚠️ Notifications Disabled'}
          </Text>
          {!hasPermission && (
            <>
              <Text style={[styles.permissionText, { color: '#E65100' }]}>
                Enable notifications to receive match updates
              </Text>
              <Text
                style={[styles.permissionLink, { color: theme.colors.primary }]}
                onPress={requestPermission}
              >
                Enable Notifications
              </Text>
            </>
          )}
        </View>

        {/* Notification Preferences */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Notification Types
          </Text>
          {settings.map((setting) => (
            <View
              key={setting.key}
              style={[styles.settingRow, { backgroundColor: theme.colors.surface }]}
            >
              <View style={styles.settingInfo}>
                <Text style={[styles.settingTitle, { color: theme.colors.text }]}>
                  {setting.title}
                </Text>
                <Text style={[styles.settingDescription, { color: theme.colors.textSecondary }]}>
                  {setting.description}
                </Text>
              </View>
              <Switch
                value={preferences[setting.key]}
                onValueChange={() => togglePreference(setting.key)}
                trackColor={{ false: '#767577', true: theme.colors.primary }}
                thumbColor="#fff"
                disabled={!hasPermission}
              />
            </View>
          ))}
        </View>

        {/* Info */}
        <View style={[styles.infoBox, { backgroundColor: '#E3F2FD', borderColor: '#2196F3' }]}>
          <Text style={[styles.infoText, { color: '#1565C0' }]}>
            ℹ️ Notification preferences are stored locally. Enable specific notifications to customize your experience.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  permissionCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 24,
  },
  permissionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  permissionText: {
    fontSize: 14,
    marginBottom: 12,
  },
  permissionLink: {
    fontSize: 14,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  settingInfo: {
    flex: 1,
    marginRight: 16,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 14,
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
});
