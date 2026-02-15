import { View, Text, StyleSheet } from 'react-native';

export default function ScoringTab() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Scoring</Text>
      <Text style={styles.subtitle}>Live match scoring</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
});
