import { useCallback, useState } from 'react';
import { AuthContext } from './useAuth';

const ACTIVE_USER_KEY = 'frontline_account_user';
const PROFILES_KEY = 'frontline_registered_profiles';

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => readJson(ACTIVE_USER_KEY, null));

  const persistActiveUser = useCallback((nextUser) => {
    setUser(nextUser);
    try {
      if (nextUser) {
        localStorage.setItem(ACTIVE_USER_KEY, JSON.stringify(nextUser));
      } else {
        localStorage.removeItem(ACTIVE_USER_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const signIn = useCallback(
    (email) => {
      const normalized = email.trim().toLowerCase();
      const profiles = readJson(PROFILES_KEY, {});
      const matched = profiles[normalized];
      const nextUser = matched || {
        email: normalized,
        firstName: '',
        lastName: '',
        accountType: 'Individual / Collector',
        organization: '',
        signedInAt: new Date().toISOString(),
      };
      persistActiveUser(nextUser);
      return nextUser;
    },
    [persistActiveUser]
  );

  const register = useCallback(
    (profile) => {
      const normalized = profile.email.trim().toLowerCase();
      const nextProfile = {
        ...profile,
        email: normalized,
        createdAt: profile.createdAt || new Date().toISOString(),
      };
      try {
        const profiles = readJson(PROFILES_KEY, {});
        profiles[normalized] = nextProfile;
        localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
      } catch {
        // ignore storage errors
      }
      persistActiveUser(nextProfile);
      return nextProfile;
    },
    [persistActiveUser]
  );

  const signOut = useCallback(() => {
    persistActiveUser(null);
  }, [persistActiveUser]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        signIn,
        register,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
