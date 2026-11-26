import React from 'react'
import { useTheme } from '../../context/ThemeContext'

export const ChristmasThemeToggle: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { isChristmas, toggleTheme } = useTheme()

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
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all duration-200 cursor-pointer ${
        isChristmas
          ? 'bg-emerald-950/90 text-emerald-200 border border-emerald-500/40 shadow-xs hover:bg-emerald-900'
          : 'bg-paper text-ink/75 border border-ink/10 hover:border-ink/20 hover:text-ink'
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
  )
}

export default ChristmasThemeToggle
