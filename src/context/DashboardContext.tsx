import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { MODULE_REGISTRY } from '../config/registry';
import { fetchSheetTab, hasSheetConfig } from '../services/sheets';
import { MONSOON_TARGET_DATE, getDaysRemaining } from '../config/constants';

interface ModuleDataState {
  live: Record<string, any>[];
  history: Record<string, any>[];
  isLoading: boolean;
  error?: string;
}

interface DashboardContextType {
  modulesData: Record<string, ModuleDataState>;
  isLoadingAll: boolean;
  isRefreshing: boolean;
  lastUpdated: string | null;
  isMockFallback: boolean;
  targetDate: string;
  daysRemaining: number;
  setTargetDate: (date: string) => void;
  refreshAllData: () => Promise<void>;
}

const DashboardContext = createContext<DashboardContextType | undefined>(undefined);

export const DashboardProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [modulesData, setModulesData] = useState<Record<string, ModuleDataState>>({});
  const [isLoadingAll, setIsLoadingAll] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [isMockFallback, setIsMockFallback] = useState(!hasSheetConfig());
  const [targetDate, setTargetDateState] = useState(MONSOON_TARGET_DATE);

  const daysRemaining = getDaysRemaining(targetDate);

  const setTargetDate = (date: string) => {
    // Basic date regex validation yyyy-MM-dd
    if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      setTargetDateState(date);
    }
  };

  const loadDataForModule = useCallback(async (moduleId: string) => {
    const config = MODULE_REGISTRY.find((m) => m.id === moduleId);
    if (!config) return;

    try {
      // 1. Fetch Live Tab
      const rawLive = await fetchSheetTab(config.liveTab);
      const liveHeaderIdx = config.liveHeaderRowIndex ?? 0;
      if (rawLive.length <= liveHeaderIdx) throw new Error('Live tab is empty or invalid');
      const liveHeaders = rawLive[liveHeaderIdx];
      const parsedLive = rawLive
        .slice(liveHeaderIdx + 1)
        .filter((row) => row && row.length > 0 && row[0] !== undefined && row[0].trim() !== '')
        .map((row) => {
          const parsed = config.parseRow(row, liveHeaders);
          const status = config.statusLogic(parsed);
          return { ...parsed, status };
        });

      // 2. Fetch History Tab
      let parsedHistory: Record<string, any>[] = [];
      try {
        const rawHistory = await fetchSheetTab(config.historyTab);
        const historyHeaderIdx = config.historyHeaderRowIndex ?? 0;
        if (rawHistory.length > historyHeaderIdx) {
          const historyHeaders = rawHistory[historyHeaderIdx]; // e.g. ['Date', 'Sr. No.', 'Line', ...]
          const innerHeaders = historyHeaders.slice(1);
          parsedHistory = rawHistory
            .slice(historyHeaderIdx + 1)
            .filter((row) => row && row.length > 0 && row[0] !== undefined && row[0].trim() !== '')
            .map((row) => {
              const date = row[0];
              const innerRow = row.slice(1);
              const parsed = config.parseRow(innerRow, innerHeaders);
              return { Date: date, ...parsed };
            });
        }
      } catch (histError) {
        console.warn(`Could not parse history for ${moduleId}, setting empty history:`, histError);
      }

      // Update state for this module
      setModulesData((prev) => ({
        ...prev,
        [moduleId]: {
          live: parsedLive,
          history: parsedHistory,
          isLoading: false,
        },
      }));
    } catch (err: any) {
      console.error(`Error loading data for module ${moduleId}:`, err);
      setModulesData((prev) => ({
        ...prev,
        [moduleId]: {
          live: [],
          history: [],
          isLoading: false,
          error: err?.message || 'Failed to load data',
        },
      }));
    }
  }, []);

  const loadAllData = useCallback(async (isSilentRefresh = false) => {
    if (!isSilentRefresh) {
      setIsLoadingAll(true);
    } else {
      setIsRefreshing(true);
    }

    // Check if configuration exists
    const hasConfig = hasSheetConfig();
    setIsMockFallback(!hasConfig);

    // Initial state setup: set loading for all modules
    setModulesData((prev) => {
      const next = { ...prev };
      MODULE_REGISTRY.forEach((m) => {
        next[m.id] = {
          live: prev[m.id]?.live || [],
          history: prev[m.id]?.history || [],
          isLoading: true,
          error: undefined,
        };
      });
      return next;
    });

    // Fetch all in parallel
    await Promise.all(MODULE_REGISTRY.map((m) => loadDataForModule(m.id)));

    setLastUpdated(new Date().toLocaleTimeString());
    setIsLoadingAll(false);
    setIsRefreshing(false);
  }, [loadDataForModule]);

  // Initial load
  useEffect(() => {
    loadAllData();

    // Set up auto-refresh every 5 minutes (300000 ms)
    const intervalId = setInterval(() => {
      console.log('Performing auto-refresh of sheet data...');
      loadAllData(true);
    }, 300000);

    return () => clearInterval(intervalId);
  }, [loadAllData]);

  const refreshAllData = async () => {
    await loadAllData(true);
  };

  return (
    <DashboardContext.Provider
      value={{
        modulesData,
        isLoadingAll,
        isRefreshing,
        lastUpdated,
        isMockFallback,
        targetDate,
        daysRemaining,
        setTargetDate,
        refreshAllData,
      }}
    >
      {children}
    </DashboardContext.Provider>
  );
};

export const useDashboard = () => {
  const context = useContext(DashboardContext);
  if (context === undefined) {
    throw new Error('useDashboard must be used within a DashboardProvider');
  }
  return context;
};
