import React from 'react';

interface SantaHatProps {
  className?: string;
}

/**
 * Festive Santa Hat decoration to crown logos during the Christmas holiday.
 */
export const SantaHat: React.FC<SantaHatProps> = ({ className = 'w-6 h-6' }) => {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Soft drop shadow */}
      <ellipse cx="32" cy="53" rx="18" ry="3" fill="rgba(0, 0, 0, 0.2)" />

      {/* Main Red Cap Body */}
      <path
        d="M15 47 C18 31, 28 15, 47 12 C52 11, 55 14, 53 19 C49 26, 45 35, 47 47 Z"
        fill="#DC2626"
      />

      {/* Inner shadow fold for 3D depth */}
      <path
        d="M19 45 C24 33, 33 21, 47 15 C44 23, 41 33, 43 45 Z"
        fill="#991B1B"
        opacity="0.35"
      />

      {/* Fold tail curving towards pompom */}
      <path
        d="M47 12 C54 13, 60 18, 58 26 C56 30, 52 33, 48 32"
        stroke="#DC2626"
        strokeWidth="6"
        strokeLinecap="round"
      />

      {/* White fluffy pompom at tip */}
      <circle cx="49" cy="32" r="5.5" fill="#F8FAFC" />
      <circle cx="49" cy="32" r="4" fill="#FFFFFF" />

      {/* Fluffy white bottom trim band */}
      <rect x="11" y="43" width="40" height="10" rx="5" fill="#FFFFFF" />
      <rect x="13" y="45" width="36" height="6" rx="3" fill="#F1F5F9" />
    </svg>
  );
};

export default SantaHat;
