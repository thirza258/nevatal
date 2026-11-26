import React from 'react';
import { useTheme } from '../../context/ThemeContext';

interface ChristmasThemeToggleProps {
  className?: string;
  variant?: 'navbar' | 'landing';
}

/**
 * Toggle button allowing users to switch between the festive Christmas theme and standard theme.
 */
export const ChristmasThemeToggle: React.FC<ChristmasThemeToggleProps> = ({
  className = '',
  variant = 'navbar',
}) => {
  const { isChristmas, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isChristmas ? 'Switch to default theme' : 'Switch to Christmas theme'}
      title={
        isChristmas
          ? 'Christmas theme is active (click to switch to default)'
          : 'Switch to Christmas theme'
      }
      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 cursor-pointer ${
        isChristmas
          ? variant === 'landing'
            ? 'bg-emerald-950/80 border border-emerald-500/50 text-emerald-200 hover:bg-emerald-900 shadow-sm shadow-emerald-500/20'
            : 'bg-emerald-950/90 border border-emerald-500/40 text-emerald-200 hover:bg-emerald-900 shadow-sm shadow-emerald-500/20'
          : variant === 'landing'
          ? 'bg-gray-800/80 border border-gray-700 text-gray-300 hover:text-white hover:bg-gray-700/80'
          : 'bg-gray-800 border border-gray-700 text-gray-300 hover:text-white hover:bg-gray-700'
      } ${className}`}
    >
      {isChristmas ? (
        <>
          <span className="text-sm leading-none" role="img" aria-label="Christmas tree">
            🎄
          </span>
          <span className="font-semibold tracking-wide">Holiday</span>
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400"></span>
          </span>
        </>
      ) : (
        <>
          <span className="text-sm leading-none opacity-80" role="img" aria-label="Snowflake">
            ❄️
          </span>
          <span>Theme</span>
        </>
      )}
    </button>
  );
};

export default ChristmasThemeToggle;
