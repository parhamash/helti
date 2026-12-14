import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { AppButton, AppFeedback, AppScreen, AppText } from '@/components/helti';
import { useAuth } from '@/providers/auth-provider';

export function HomeScreen() {
  const { session, signOut, notice } = useAuth();
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function handleSignOut() {
    setIsSigningOut(true);
    await signOut();
    setIsSigningOut(false);
  }

  return (
    <AppScreen style={styles.content}>
      <AppText variant="display">HELTI</AppText>
      <AppText variant="body" style={styles.centeredText}>
        Signed in as {session?.user.email ?? 'your account'}
      </AppText>
      {notice && <AppFeedback variant="warning" message={notice} />}
      <AppButton loading={isSigningOut} onPress={handleSignOut}>
        {isSigningOut ? 'Signing out…' : 'Sign out'}
      </AppButton>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  content: {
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
