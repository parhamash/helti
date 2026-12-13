import * as SplashScreen from 'expo-splash-screen';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { AuthProvider, useAuth } from '@/providers/auth-provider';
import { ThemeProvider } from '@/providers/theme-provider';

void SplashScreen.preventAutoHideAsync().catch((error: unknown) => {
  console.error('Unable to hold the splash screen while restoring authentication:', error);
});

export default function RootLayout() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <SplashScreenController />
        <StatusBar hidden />
        <Stack screenOptions={{ headerShown: false }} />
      </AuthProvider>
    </ThemeProvider>
  );
}

function SplashScreenController() {
  const { isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading) {
      void SplashScreen.hideAsync().catch((error: unknown) => {
        console.error('Unable to hide the native splash screen:', error);
      });
    }
  }, [isLoading]);

  return null;
}
