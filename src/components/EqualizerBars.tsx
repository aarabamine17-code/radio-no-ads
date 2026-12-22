import React from 'react';

interface EqualizerBarsProps {
  active: boolean;
  colorClass?: string;
}

export const EqualizerBars: React.FC<EqualizerBarsProps> = ({
  active,
  colorClass = 'bg-[#E85A3C]',
}) => {
  return (
    <span
      className="inline-flex items-end gap-[2px] h-3.5 w-4 shrink-0"
      aria-hidden="true"
    >
      {[0, 1, 2, 3].map((i) => (
        <span
          key={i}
          className={`w-[2.5px] h-full rounded-full ${colorClass} ${
            active ? 'eq-bar' : 'scale-y-[0.28]'
          }`}
          style={
            active
              ? {
                  animationDelay: `${i * 0.17}s`,
                  animationDuration: `${0.85 + (i % 2) * 0.25}s`,
                }
              : undefined
          }
        />
      ))}
    </span>
  );
};
