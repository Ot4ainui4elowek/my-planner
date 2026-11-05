import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getCurrentUser, LoginInput, signInRequest, User } from '../api/auth';
import { isUnauthorized } from '../api/client';
import { queryClient, setUnauthorizedHandler } from '../api/queryClient';
import { readToken, removeToken, saveToken } from './authStorage';

interface AuthContextShape {
  user: User | null;
  accessToken: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  signIn: (credentials: LoginInput) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextShape | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setLoading] = useState(true);

  const signOut = useCallback(async () => {
    setUser(null);
    setAccessToken(null);
    queryClient.clear();
    try {
      await removeToken();
    } catch {}
  }, []);

  useEffect(() => {
    let isAborted = false;
    (async () => {
      try {
        const storedToken = await readToken();
        if (!storedToken) return;
        const currentUser = await getCurrentUser(storedToken);
        if (isAborted) return;
        setAccessToken(storedToken);
        setUser(currentUser);
      } catch (error) {
        if (isUnauthorized(error)) await removeToken().catch(() => undefined);
      } finally {
        if (!isAborted) setLoading(false);
      }
    })();
    return () => {
      isAborted = true;
    };
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => void signOut());
    return () => setUnauthorizedHandler(null);
  }, [signOut]);

  const signIn = useCallback(async (credentials: LoginInput) => {
    const result = await signInRequest(credentials);
    await saveToken(result.accessToken);
    queryClient.clear();
    setAccessToken(result.accessToken);
    setUser(result.user);
  }, []);

  const value = useMemo(
    () => ({ user, accessToken, isLoading, isAuthenticated: !!user && !!accessToken, signIn, signOut }),
    [user, accessToken, isLoading, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextShape {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth должен вызываться внутри AuthProvider');
  return context;
}
