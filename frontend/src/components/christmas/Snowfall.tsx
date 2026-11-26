import React, { useMemo } from 'react';
import { useTheme } from '../../context/ThemeContext';

interface SnowflakeProps {
  left: number;
  size: number;
  duration: number;
  delay: number;
  drift: number;
  opacity: number;
  symbol: string;
}

const SNOWFLAKE_SYMBOLS = ['❄', '❅', '❆', '•', '✦'];

/**
 * Ambient, GPU-accelerated falling snow background for Christmas theme.
 * Respects prefers-reduced-motion and does not capture pointer events.
 */
export const Snowfall: React.FC = () => {
  const { isChristmas } = useTheme();

  const snowflakes: SnowflakeProps[] = useMemo(() => {
    // Generate deterministic pseudo-random snowflakes across viewport
    return Array.from({ length: 26 }, (_, i) => {
      const left = ((i * 17 + 7) % 96) + 2;
      const size = 9 + ((i * 7) % 11); // 9px to 20px
      const duration = 8 + ((i * 3.7) % 8); // 8s to 16s
      const delay = (i * 0.55) % 8; // 0s to 8s
      const drift = (i % 2 === 0 ? 1 : -1) * (15 + ((i * 5) % 30));
      const opacity = 0.3 + ((i * 13) % 45) / 100; // 0.3 to 0.75
      const symbol = SNOWFLAKE_SYMBOLS[i % SNOWFLAKE_SYMBOLS.length];

      return { left, size, duration, delay, drift, opacity, symbol };
    });
  }, []);

  if (!isChristmas) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden z-20 select-none"
    >
      {snowflakes.map((flake, idx) => (
        <span
          key={idx}
          className="absolute -top-6 text-white/80 animate-snowfall select-none drop-shadow-sm font-sans"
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
  );
};

export default Snowfall;
