// Re-export from useInternetIdentity for a more familiar auth pattern
import { useInternetIdentity } from "./useInternetIdentity";

export function useAuthClient() {
  const { identity, login, clear, loginStatus, isInitializing } =
    useInternetIdentity();

  const isAuthenticated = !!identity && !identity.getPrincipal().isAnonymous();
  const principal = identity?.getPrincipal().toString() ?? null;

  return {
    isAuthenticated,
    login,
    logout: clear,
    principal,
    loginStatus,
    isInitializing,
  };
}
