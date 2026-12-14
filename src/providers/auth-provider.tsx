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
  initializationError: string | null;
  notice: string | null;
  clearNotice: () => void;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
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
  const [initializationError, setInitializationError] = useState<string | null>(
    initialization.error,
  );
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!initialization.available) return;

    const subscription = authService.onAuthStateChange((nextSession) => {
      setSession(nextSession);
      if (nextSession) setInitializationError(null);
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
        setSession(nextSession);
      })
      .catch((error: unknown) => {
        setInitializationError(getErrorMessage(error));
      })
      .finally(() => setIsLoading(false));

    return () => {
      subscription.unsubscribe();
      appStateSubscription.remove();
      authService.stopAutoRefresh();
    };
  }, [initialization.available]);

  const clearNotice = useCallback(() => setNotice(null), []);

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
    }
  }, []);

  const value = useMemo(
    () => ({ session, isLoading, initializationError, notice, clearNotice, signOut }),
    [session, isLoading, initializationError, notice, clearNotice, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider.');
  return context;
}
