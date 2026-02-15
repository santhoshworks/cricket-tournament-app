import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Link } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useTheme } from '@/theme';

export default function Login() {
  const { theme } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.surface }]}>
      <Text style={[styles.title, { color: theme.colors.text }]}>Login</Text>
      <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
        Task 43: Theme Provider Complete
      </Text>

      <View style={styles.linkContainer}>
        <Text style={{ color: theme.colors.text }}>Don't have an account? </Text>
        <Link href="/(auth)/register" asChild>
          <TouchableOpacity>
            <Text style={[styles.link, { color: theme.colors.primary }]}>Register</Text>
          </TouchableOpacity>
        </Link>
      </View>

      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    marginBottom: 32,
  },
  linkContainer: {
    flexDirection: 'row',
    marginTop: 20,
  },
  link: {
    fontWeight: '600',
  },
});
