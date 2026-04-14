import React, { createContext, useCallback, useContext, useState } from 'react';
import { SyncStatus } from '../types/enums';
import { UserProfile } from '../types/models';

interface AppContextValue {
  user: UserProfile | null;
  syncStatus: SyncStatus;
  setUser: (user: UserProfile | null) => void;
  setSyncStatus: (status: SyncStatus) => void;
}

const AppContext = createContext<AppContextValue>({
  user: null,
  syncStatus: SyncStatus.Offline,
  setUser: () => {},
  setSyncStatus: () => {},
});

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUserState] = useState<UserProfile | null>(null);
  const [syncStatus, setSyncStatusState] = useState<SyncStatus>(SyncStatus.Offline);

  const setUser = useCallback((u: UserProfile | null) => setUserState(u), []);
  const setSyncStatus = useCallback((s: SyncStatus) => setSyncStatusState(s), []);

  return (
    <AppContext.Provider value={{ user, syncStatus, setUser, setSyncStatus }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
