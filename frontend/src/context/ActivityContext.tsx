import React, { createContext, useCallback, useContext, useState } from 'react';
import { EquipmentStatus } from '../types';

export interface LiveActivityEntry {
  id: string;
  equipmentId: string;
  equipmentName: string;
  action: 'CREATED' | 'UPDATED' | 'STATUS_CHANGED' | 'DELETED';
  newStatus?: EquipmentStatus;
  timestamp: string;
}

interface ActivityContextValue {
  activities: LiveActivityEntry[];
  recentlyUpdatedIds: Set<string>;
  recordActivity: (entry: Omit<LiveActivityEntry, 'id' | 'timestamp'>) => void;
}

const ActivityContext = createContext<ActivityContextValue | undefined>(undefined);

export function ActivityProvider({ children }: { children: React.ReactNode }) {
  const [activities, setActivities] = useState<LiveActivityEntry[]>([]);
  const [recentlyUpdatedIds, setRecentlyUpdatedIds] = useState<Set<string>>(new Set());

  const recordActivity = useCallback(
    (entry: Omit<LiveActivityEntry, 'id' | 'timestamp'>) => {
      const now = new Date().toISOString();
      const id = `${entry.equipmentId}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

      setActivities((prev) => [{ ...entry, id, timestamp: now }, ...prev].slice(0, 25));

      if (entry.action !== 'DELETED') {
        setRecentlyUpdatedIds((prev) => {
          const next = new Set(prev);
          next.add(entry.equipmentId);
          return next;
        });

        setTimeout(() => {
          setRecentlyUpdatedIds((prev) => {
            if (!prev.has(entry.equipmentId)) return prev;
            const next = new Set(prev);
            next.delete(entry.equipmentId);
            return next;
          });
        }, 2400);
      }
    },
    []
  );

  return (
    <ActivityContext.Provider value={{ activities, recentlyUpdatedIds, recordActivity }}>
      {children}
    </ActivityContext.Provider>
  );
}

export function useActivity(): ActivityContextValue {
  const ctx = useContext(ActivityContext);
  if (!ctx) {
    return {
      activities: [],
      recentlyUpdatedIds: new Set(),
      recordActivity: () => {},
    };
  }
  return ctx;
}
