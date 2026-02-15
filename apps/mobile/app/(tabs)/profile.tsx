import { View, Text, StyleSheet, Alert } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '@/theme';
import { useAuthStore } from '@/store';
import { Button } from '@/components';

export default function ProfileTab() {
  const { theme } = useTheme();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const loading = useAuthStore((state) => state.loading);

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/(auth)/login');
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.colors.text }]}>Profile</Text>
          {user && (
            <View style={styles.userInfo}>
              <Text style={[styles.name, { color: theme.colors.text }]}>
                {user.firstName} {user.lastName}
              </Text>
              <Text style={[styles.email, { color: theme.colors.textSecondary }]}>
                {user.email}
              </Text>
              <Text style={[styles.role, { color: theme.colors.textSecondary }]}>
                Role: {user.role}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.actions}>
          <Button
            title="Logout"
            onPress={handleLogout}
            loading={loading}
            variant="outline"
          />
        </View>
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
  },
  header: {
    marginBottom: 32,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 24,
  },
  userInfo: {
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#f5f5f5',
  },
  name: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 4,
  },
  email: {
    fontSize: 16,
    marginBottom: 4,
  },
  role: {
    fontSize: 14,
    textTransform: 'capitalize',
  },
  actions: {
    marginTop: 'auto',
    paddingBottom: 24,
  },
});
