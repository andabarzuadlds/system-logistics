import { useState, useEffect } from 'react';

export interface AppSettings {
  autoRefresh: boolean;
  refreshInterval: number; // en segundos
  soundEnabled: boolean;
  notificationsEnabled: boolean;
  resultsPerPage: number;
}

const DEFAULT_SETTINGS: AppSettings = {
  autoRefresh: true,
  refreshInterval: 30,
  soundEnabled: true,
  notificationsEnabled: true,
  resultsPerPage: 50,
};

const STORAGE_KEY = 'appSettings';

export const useAppSettings = () => {
  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
      } catch {
        return DEFAULT_SETTINGS;
      }
    }
    return DEFAULT_SETTINGS;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  }, [settings]);

  const updateSetting = <K extends keyof AppSettings>(
    key: K,
    value: AppSettings[K]
  ) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const resetSettings = () => {
    setSettings(DEFAULT_SETTINGS);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_SETTINGS));
  };

  return {
    settings,
    updateSetting,
    resetSettings,
  };
};

