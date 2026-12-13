import type { Session } from '@supabase/supabase-js';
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

import { getErrorMessage } from '@/lib/errors';
import { getSupabaseClient } from '@/lib/supabase';

type AuthContextValue = {
  session: Session | null;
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
      return { client: getSupabaseClient(), error: null };
    } catch (error) {
      return { client: null, error: getErrorMessage(error) };
    }
  });
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(initialization.client !== null);
  const [initializationError, setInitializationError] = useState<string | null>(
    initialization.error,
  );
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const client = initialization.client;
    if (!client) return;

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (nextSession) setInitializationError(null);
    });

    const appStateSubscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        client.auth.startAutoRefresh();
      } else {
        client.auth.stopAutoRefresh();
      }
    });

    if (AppState.currentState === 'active') client.auth.startAutoRefresh();

    void client.auth
      .getSession()
      .then(({ data, error }) => {
        if (error) throw error;
        setSession(data.session);
      })
      .catch((error: unknown) => {
        setInitializationError(getErrorMessage(error));
      })
      .finally(() => setIsLoading(false));

    return () => {
      subscription.unsubscribe();
      appStateSubscription.remove();
      client.auth.stopAutoRefresh();
    };
  }, [initialization.client]);

  const clearNotice = useCallback(() => setNotice(null), []);

  const signOut = useCallback(async () => {
    setNotice(null);
    try {
      const { error } = await getSupabaseClient().auth.signOut({ scope: 'local' });
      if (error) {
        setNotice(
          `Sign-out completed locally, but the server could not be reached: ${error.message}`,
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
