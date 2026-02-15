import { PropsWithChildren, createContext, useContext } from 'react';
import { Database } from '@nozbe/watermelondb';
import { database } from '@/database';

const DatabaseContext = createContext<Database | null>(null);

export function DatabaseProvider({ children }: PropsWithChildren) {
  return (
    <DatabaseContext.Provider value={database}>
      {children}
    </DatabaseContext.Provider>
  );
}

export function useDatabase() {
  const db = useContext(DatabaseContext);
  if (!db) {
    throw new Error('useDatabase must be used within DatabaseProvider');
  }
  return db;
}
