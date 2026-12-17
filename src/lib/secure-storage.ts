import 'react-native-get-random-values';
import './web-crypto';

import AsyncStorage from '@react-native-async-storage/async-storage';
import * as aesjs from 'aes-js';
import * as SecureStore from 'expo-secure-store';

const recoveryPendingKey = 'helti.auth.recovery-pending';

async function removeStoredItem(key: string) {
  await AsyncStorage.removeItem(key);
  await SecureStore.deleteItemAsync(key);
}

export const authStorage = {
  async getItem(key: string) {
    const encryptedValue = await AsyncStorage.getItem(key);
    if (encryptedValue === null) return null;

    const encryptionKey = await SecureStore.getItemAsync(key);
    if (encryptionKey === null) {
      await removeStoredItem(key);
      return null;
    }

    try {
      const cipher = new aesjs.ModeOfOperation.ctr(
        aesjs.utils.hex.toBytes(encryptionKey),
        new aesjs.Counter(1),
      );
      return aesjs.utils.utf8.fromBytes(cipher.decrypt(aesjs.utils.hex.toBytes(encryptedValue)));
    } catch {
      await removeStoredItem(key);
      return null;
    }
  },

  async setItem(key: string, value: string) {
    const encryptionKey = crypto.getRandomValues(new Uint8Array(32));
    const cipher = new aesjs.ModeOfOperation.ctr(encryptionKey, new aesjs.Counter(1));
    const encryptedValue = aesjs.utils.hex.fromBytes(
      cipher.encrypt(aesjs.utils.utf8.toBytes(value)),
    );

    await SecureStore.setItemAsync(key, aesjs.utils.hex.fromBytes(encryptionKey), {
      keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    });
    await AsyncStorage.setItem(key, encryptedValue);
  },

  async removeItem(key: string) {
    await removeStoredItem(key);
  },

  async hasPendingRecovery() {
    return (await AsyncStorage.getItem(recoveryPendingKey)) === 'true';
  },

  async setPendingRecovery(pending: boolean) {
    if (pending) {
      await AsyncStorage.setItem(recoveryPendingKey, 'true');
    } else {
      await AsyncStorage.removeItem(recoveryPendingKey);
    }
  },
};
