import { StyleSheet } from 'react-native';
import { ActivityIndicator } from 'react-native-paper';

import { AppButton, AppFeedback, AppScreen, AppText } from '@/components/helti';
import { AuthScreen } from '@/features/auth/screens/auth-screen';
import ResetPasswordScreen from '@/features/auth/screens/reset-password-screen';
import { HomeScreen } from '@/features/home/screens/home-screen';
import { useAuth } from '@/providers/auth-provider';

export default function IndexScreen() {
  const {
    initializationError,
    isLoading,
    recoveryPending,
    retrySessionRestore,
    session,
    sessionRestoreFailed,
  } = useAuth();

  if (isLoading) {
    return (
      <AppScreen style={styles.container}>
        <ActivityIndicator size="large" />
      </AppScreen>
    );
  }

  if (sessionRestoreFailed) {
    return (
      <AppScreen style={styles.container}>
        <AppText variant="title" style={styles.centeredText}>
          Could not restore your session
        </AppText>
        <AppFeedback
          variant="warning"
          message={initializationError ?? 'Check your connection and try again.'}
        />
        <AppButton onPress={retrySessionRestore}>Try again</AppButton>
      </AppScreen>
    );
  }

  if (session && recoveryPending) return <ResetPasswordScreen />;
  if (session) return <HomeScreen />;
  return <AuthScreen />;
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    flex: 1,
    gap: 16,
    justifyContent: 'center',
    padding: 24,
  },
  centeredText: {
    textAlign: 'center',
  },
});
