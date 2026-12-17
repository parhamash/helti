import { useQueryClient } from '@tanstack/react-query';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';
import { AppState } from 'react-native';

import { authService, type AuthSession } from '@/features/auth/auth-service';
import { getErrorMessage } from '@/lib/errors';

type AuthContextValue = {
  session: AuthSession | null;
  isLoading: boolean;
  sessionRestoreFailed: boolean;
  recoveryPending: boolean;
  initializationError: string | null;
  notice: string | null;
  clearNotice: () => void;
  retrySessionRestore: () => void;
  clearRecoveryPending: () => void;
  signOut: () => Promise<void>;
};

const sessionRestoreTimeoutMs = 5_000;

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const queryClient = useQueryClient();
  const [initialization] = useState(() => {
    try {
      authService.initialize();
      return { available: true, error: null };
    } catch (error) {
      return { available: false, error: getErrorMessage(error) };
    }
  });
  const [session, setSession] = useState<AuthSession | null>(null);
  const [isLoading, setIsLoading] = useState(initialization.available);
  const [sessionRestoreFailed, setSessionRestoreFailed] = useState(false);
  const [recoveryPending, setRecoveryPending] = useState(false);
  const [restoreAttempt, setRestoreAttempt] = useState(0);
  const [initializationError, setInitializationError] = useState<string | null>(
    initialization.error,
  );
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!initialization.available) return;

    let active = true;
    let sessionReady = false;
    let recoveryStateReady = false;
    let recoveryStateChanged = false;
    let timeout: ReturnType<typeof setTimeout>;
    const finishRestore = () => {
      if (sessionReady && recoveryStateReady) {
        clearTimeout(timeout);
        setIsLoading(false);
        setSessionRestoreFailed(false);
        setInitializationError(null);
      }
    };
    const failRestore = (error: unknown) => {
      if (!active) return;
      clearTimeout(timeout);
      setInitializationError(getErrorMessage(error));
      setIsLoading(false);
      setSessionRestoreFailed(true);
    };
    timeout = setTimeout(() => {
      if (!active) return;
      setInitializationError(
        'Session restore is taking longer than expected. Check your connection and retry.',
      );
      setIsLoading(false);
      setSessionRestoreFailed(true);
    }, sessionRestoreTimeoutMs);

    const subscription = authService.onAuthStateChange((nextSession, change) => {
      setSession(nextSession);
      if (change === 'password-recovery') {
        recoveryStateChanged = true;
        setRecoveryPending(true);
        void authService.markPendingRecovery().catch(failRestore);
      } else if (change === 'signed-out' || change === 'signed-in') {
        recoveryStateChanged = true;
        setRecoveryPending(false);
        void authService.clearPendingRecovery().catch(failRestore);
      }
      if (nextSession) setInitializationError(null);
      if (change !== 'initial' || nextSession) {
        clearTimeout(timeout);
        setIsLoading(false);
        setSessionRestoreFailed(false);
      }
    });

    const appStateSubscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        authService.startAutoRefresh();
      } else {
        authService.stopAutoRefresh();
      }
    });

    if (AppState.currentState === 'active') authService.startAutoRefresh();

    void authService
      .getSession()
      .then((nextSession) => {
        if (!active) return;
        setSession(nextSession);
        sessionReady = true;
        if (!nextSession) {
          recoveryStateChanged = true;
          setRecoveryPending(false);
          void authService.clearPendingRecovery().catch(failRestore);
        }
        finishRestore();
      })
      .catch(failRestore);

    void authService
      .hasPendingRecovery()
      .then((pending) => {
        if (!active) return;
        if (!recoveryStateChanged) setRecoveryPending(pending);
        recoveryStateReady = true;
        finishRestore();
      })
      .catch(failRestore);

    return () => {
      active = false;
      clearTimeout(timeout);
      subscription.unsubscribe();
      appStateSubscription.remove();
      authService.stopAutoRefresh();
    };
  }, [initialization.available, restoreAttempt]);

  const clearNotice = useCallback(() => setNotice(null), []);
  const clearRecoveryPending = useCallback(() => setRecoveryPending(false), []);
  const retrySessionRestore = useCallback(() => {
    setInitializationError(null);
    setSessionRestoreFailed(false);
    setIsLoading(true);
    setRestoreAttempt((attempt) => attempt + 1);
  }, []);

  const signOut = useCallback(async () => {
    setNotice(null);
    try {
      const errorMessage = await authService.signOutLocally();
      if (errorMessage) {
        setNotice(
          `Sign-out completed locally, but the server could not be reached: ${errorMessage}`,
        );
      }
    } catch (error) {
      setNotice(`Sign-out failed: ${getErrorMessage(error)}`);
    } finally {
      setRecoveryPending(false);
      queryClient.clear();
    }
  }, [queryClient]);

  const value = useMemo(
    () => ({
      session,
      isLoading,
      sessionRestoreFailed,
      recoveryPending,
      initializationError,
      notice,
      clearNotice,
      retrySessionRestore,
      clearRecoveryPending,
      signOut,
    }),
    [
      session,
      isLoading,
      sessionRestoreFailed,
      recoveryPending,
      initializationError,
      notice,
      clearNotice,
      retrySessionRestore,
      clearRecoveryPending,
      signOut,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider.');
  return context;
}
