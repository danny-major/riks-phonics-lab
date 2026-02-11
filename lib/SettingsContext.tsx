"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";

export interface Settings {
  dyslexiaMode: boolean;
  audioEnabled: boolean;
}

interface SettingsContextValue extends Settings {
  updateSettings: (patch: Partial<Settings>) => void;
}

const defaults: Settings = {
  dyslexiaMode: false,
  audioEnabled: true,
};

const STORAGE_KEY = "rik-phonics-settings";

const SettingsContext = createContext<SettingsContextValue>({
  ...defaults,
  updateSettings: () => {},
});

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(defaults);

  // Hydrate from localStorage after mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setSettings({ ...defaults, ...JSON.parse(stored) });
      }
    } catch {
      // localStorage unavailable or corrupted — keep defaults
    }
  }, []);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // localStorage full or unavailable
      }
      return next;
    });
  }, []);

  return (
    <SettingsContext.Provider value={{ ...settings, updateSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  return useContext(SettingsContext);
}
