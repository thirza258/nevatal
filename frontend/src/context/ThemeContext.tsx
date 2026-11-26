import React, { createContext, useContext, useEffect, useState } from 'react';
import { THEME_STORAGE_KEY } from '../constant';

export type ThemeMode = 'christmas' | 'default';

export interface ThemeContextValue {
  theme: ThemeMode;
  isChristmas: boolean;
  toggleTheme: () => void;
  setTheme: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: 'christmas',
  isChristmas: true,
  toggleTheme: () => undefined,
  setTheme: () => undefined,
});

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    if (typeof window === 'undefined') return 'christmas';
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'christmas' || saved === 'default') {
        return saved;
      }
    } catch {
      // Fallback if localStorage is inaccessible
    }
    // Default to 'christmas' festive theme so users enjoy the holiday decorations
    return 'christmas';
  });

  const setTheme = (newTheme: ThemeMode) => {
    setThemeState(newTheme);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(THEME_STORAGE_KEY, newTheme);
      } catch {
        // Ignore write failures in private windows
      }
    }
  };

  const toggleTheme = () => {
    setTheme(theme === 'christmas' ? 'default' : 'christmas');
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const root = document.documentElement;
    if (theme === 'christmas') {
      root.classList.add('theme-christmas');
    } else {
      root.classList.remove('theme-christmas');
    }

    const handleStorage = (event: StorageEvent) => {
      if (
        event.key === THEME_STORAGE_KEY &&
        (event.newValue === 'christmas' || event.newValue === 'default')
      ) {
        setThemeState(event.newValue);
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [theme]);

  const value: ThemeContextValue = {
    theme,
    isChristmas: theme === 'christmas',
    toggleTheme,
    setTheme,
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = (): ThemeContextValue => useContext(ThemeContext);
