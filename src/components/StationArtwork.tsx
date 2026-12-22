import React, { useState } from 'react';
import { RadioStation } from '../types/radio';

interface StationArtworkProps {
  station: RadioStation;
  size?: 'sm' | 'lg';
  className?: string;
}

export const StationArtwork: React.FC<StationArtworkProps> = ({
  station,
  size = 'sm',
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const showImage = Boolean(station.artwork) && !imgFailed;
  const roundedClass = size === 'lg' ? 'rounded-2xl' : 'rounded-xl';

  if (showImage) {
    return (
      <div
        className={`relative overflow-hidden bg-[#1D2026] shrink-0 ${roundedClass} ${className}`}
      >
        <img
          src={station.artwork}
          alt={`Visuel de ${station.name}`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
          loading={size === 'lg' ? 'eager' : 'lazy'}
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden shrink-0 select-none ${roundedClass} ${className}`}
      style={{
        background: `radial-gradient(circle at 28% 22%, ${station.accentTint}2B 0%, #1C1F25 72%)`,
        border: '1px solid rgba(255, 255, 255, 0.06)',
      }}
      aria-hidden="true"
    >
      <div
        className="w-full h-full flex flex-col items-center justify-center"
        style={{ color: '#F3F2EF' }}
      >
        <span
          className={`font-display font-bold tracking-tight ${
            size === 'lg' ? 'text-5xl sm:text-6xl' : 'text-base'
          }`}
        >
          {station.monogram}
        </span>
        {size === 'lg' && (
          <span className="mt-2 font-mono text-xs tracking-wider text-[#9B9FA8] tabular-nums">
            {station.frequency}
          </span>
        )}
      </div>
      <span
        className="absolute bottom-0 left-0 right-0 h-[3px]"
        style={{ backgroundColor: station.accentTint, opacity: 0.7 }}
      />
    </div>
  );
};
