import { usePathname, useRouter } from 'expo-router';
import { useAuth } from '../context/AuthContext';

export function useRequireAuth() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  function requireAuth(action: () => void) {
    if (loading) return;
    if (user) {
      action();
    } else {
      router.push({
        pathname: '/login',
        params: { redirect: pathname },
      });
    }
  }

  function goToLogin(redirect?: string) {
    router.push({
      pathname: '/login',
      params: { redirect: redirect ?? pathname },
    });
  }

  return { requireAuth, goToLogin, user, loading };
}
