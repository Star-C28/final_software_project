import React from 'react';
import { Award } from 'lucide-react';

interface UniversityLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function UniversityLogo({ size = 'md', className = '' }: UniversityLogoProps) {
  const boxSize =
    size === 'sm'
      ? 'w-11 h-11 rounded-xl'
      : size === 'lg'
      ? 'w-16 h-16 rounded-2xl'
      : 'w-13 h-13 rounded-2xl';

  const iconSize =
    size === 'sm'
      ? 'w-7 h-7'
      : size === 'lg'
      ? 'w-11 h-11'
      : 'w-9 h-9';

  return (
    <div
      className={`${boxSize} bg-gradient-to-br from-emerald-700 via-emerald-800 to-emerald-950 border-2 border-amber-400/80 shadow-md shadow-emerald-900/20 flex items-center justify-center shrink-0 ${className}`}
      aria-label="PUST ResultTrack Award Badge"
    >
      <Award className={`${iconSize} text-amber-300 drop-shadow-sm`} strokeWidth={2.2} />
    </div>
  );
}
