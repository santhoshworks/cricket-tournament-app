import { useEffect } from 'react';
import { Redirect } from 'expo-router';

export default function Index() {
  // TODO: Check auth state from Zustand store
  const isAuthenticated = false;

  if (isAuthenticated) {
    return <Redirect href="/(tabs)" />;
  }

  return <Redirect href="/(auth)/login" />;
}
