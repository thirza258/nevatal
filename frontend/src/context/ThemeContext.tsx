import React, { createContext, useContext, useEffect, useState } from 'react';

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
  const [theme, setThemeState] = useState<ThemeMode>('christmas');

  const setTheme = (newTheme: ThemeMode) => {
    setThemeState(newTheme);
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
  }, [theme]);

  const value: ThemeContextValue = {
    theme,
    isChristmas: theme === 'christmas',
    toggleTheme,
    setTheme,
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useTheme = (): ThemeContextValue => useContext(ThemeContext);
