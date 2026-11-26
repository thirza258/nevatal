import React, { useMemo } from 'react'
import { useTheme } from '../../context/ThemeContext'

interface SnowflakeProps {
  left: number
  size: number
  duration: number
  delay: number
  drift: number
  opacity: number
  symbol: string
}

const SNOWFLAKE_SYMBOLS = ['❄', '❅', '❆', '•', '✦']

/**
 * Ambient, GPU-accelerated falling snow background for Christmas theme on Nevatal.id.
 */
export const Snowfall: React.FC = () => {
  const { isChristmas } = useTheme()

  const snowflakes: SnowflakeProps[] = useMemo(() => {
    return Array.from({ length: 28 }, (_, i) => {
      const left = ((i * 17 + 7) % 96) + 2
      const size = 10 + ((i * 7) % 12)
      const duration = 8 + ((i * 3.7) % 8)
      const delay = (i * 0.55) % 8
      const drift = (i % 2 === 0 ? 1 : -1) * (15 + ((i * 5) % 30))
      const opacity = 0.35 + ((i * 13) % 45) / 100
      const symbol = SNOWFLAKE_SYMBOLS[i % SNOWFLAKE_SYMBOLS.length]

      return { left, size, duration, delay, drift, opacity, symbol }
    })
  }, [])

  if (!isChristmas) return null

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 select-none overflow-hidden"
    >
      {snowflakes.map((flake, idx) => (
        <span
          key={idx}
          className="animate-snowfall absolute -top-6 select-none font-sans text-cobalt/50 drop-shadow-xs"
          style={
            {
              left: `${flake.left}%`,
              fontSize: `${flake.size}px`,
              '--snow-duration': `${flake.duration}s`,
              '--snow-delay': `${flake.delay}s`,
              '--snow-drift': `${flake.drift}px`,
              '--snow-opacity': flake.opacity,
            } as React.CSSProperties
          }
        >
          {flake.symbol}
        </span>
      ))}
    </div>
  )
}

export default Snowfall
