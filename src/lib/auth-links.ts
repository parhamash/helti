import * as Linking from 'expo-linking';

export function getEmailConfirmationRedirectUrl() {
  return Linking.createURL('auth/confirm');
}

export function getPasswordResetRedirectUrl() {
  return Linking.createURL('auth/reset-password');
}
