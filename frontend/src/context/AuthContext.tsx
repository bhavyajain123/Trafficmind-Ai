
import {
  createContext,
  useContext,
  useEffect,
  type ReactNode,
} from 'react';

import {useAuthStore} from '../store/authStore';
import {authService} from '../services/authService';

const AuthContext = createContext<ReturnType<typeof useAuthStore> | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const setUser = useAuthStore((state) => state.setUser);
  const setInitialized = useAuthStore((state) => state.setInitialized);

  useEffect(() => {
    let isMounted = true;

    const verifySession = async () => {
      try {
        const user = await authService.me();

        if (isMounted) {
          setUser(user);
        }
      } catch (error) {
        if (isMounted) {
          setUser(null);
        }
      } finally {
        if (isMounted) {
          setInitialized(true);
        }
      }
    };

    verifySession();

    return () => {
      isMounted = false;
    };
  }, [setUser, setInitialized]);

  return (
    <AuthContext.Provider value={useAuthStore()}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext) ?? useAuthStore();
