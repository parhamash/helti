import { StatusBar } from 'expo-status-bar';
import { StyleSheet } from 'react-native';

import { AppScreen, AppText } from '@/components/helti';

export default function HomeScreen() {
  return (
    <AppScreen style={styles.container}>
      <StatusBar hidden />
      <AppText variant="display" tone="text">
        HELTI
      </AppText>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
