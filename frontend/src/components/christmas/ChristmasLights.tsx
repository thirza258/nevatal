import React from 'react';
import { useTheme } from '../../context/ThemeContext';

interface BulbConfig {
  color: string;
  glow: string;
  delay: string;
}

const BULB_PALETTE: BulbConfig[] = [
  { color: 'text-red-500', glow: '#ef4444', delay: '0s' },
  { color: 'text-amber-400', glow: '#f59e0b', delay: '0.4s' },
  { color: 'text-emerald-400', glow: '#10b981', delay: '0.8s' },
  { color: 'text-sky-400', glow: '#38bdf8', delay: '1.2s' },
  { color: 'text-pink-500', glow: '#ec4899', delay: '1.6s' },
  { color: 'text-emerald-300', glow: '#34d399', delay: '0.5s' },
  { color: 'text-red-400', glow: '#f87171', delay: '1.3s' },
  { color: 'text-amber-300', glow: '#fcd34d', delay: '0.2s' },
];

/**
 * Decorative string of twinkling holiday lights.
 */
export const ChristmasLights: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { isChristmas } = useTheme();

  if (!isChristmas) return null;

  const bulbs = Array.from({ length: 18 }, (_, i) => BULB_PALETTE[i % BULB_PALETTE.length]);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute left-0 right-0 z-20 flex justify-between items-start px-2 sm:px-6 overflow-hidden select-none ${className}`}
      style={{ height: '14px' }}
    >
      {/* Decorative dark evergreen wire */}
      <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-emerald-950/70 shadow-xs" />

      {bulbs.map((bulb, index) => (
        <div
          key={index}
          className="relative flex flex-col items-center flex-shrink-0"
          style={{ width: `${100 / bulbs.length}%` }}
        >
          {/* Light socket */}
          <div className="w-1.5 h-1 bg-emerald-950 rounded-t-xs -mt-0.5" />
          {/* Twinkling holiday bulb */}
          <span
            className={`w-2 h-2.5 rounded-full ${bulb.color} animate-twinkle shadow-sm`}
            style={{
              backgroundColor: 'currentColor',
              boxShadow: `0 0 6px ${bulb.glow}, 0 0 10px ${bulb.glow}`,
              animationDelay: bulb.delay,
            }}
          />
        </div>
      ))}
    </div>
  );
};

export default ChristmasLights;
