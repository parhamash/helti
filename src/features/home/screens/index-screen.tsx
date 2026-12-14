import { StyleSheet } from 'react-native';
import { ActivityIndicator } from 'react-native-paper';

import { AppScreen } from '@/components/helti';
import { AuthScreen } from '@/features/auth/screens/auth-screen';
import { HomeScreen } from '@/features/home/screens/home-screen';
import { useAuth } from '@/providers/auth-provider';

export default function IndexScreen() {
  const { isLoading, session } = useAuth();

  if (isLoading) {
    return (
      <AppScreen style={styles.container}>
        <ActivityIndicator size="large" />
      </AppScreen>
    );
  }

  if (session) return <HomeScreen />;
  return <AuthScreen />;
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
