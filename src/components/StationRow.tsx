import React from 'react';
import { Heart, Loader2, Pause, Play } from 'lucide-react';
import { PlaybackStatus, RadioStation } from '../types/radio';
import { EqualizerBars } from './EqualizerBars';
import { StationArtwork } from './StationArtwork';

interface StationRowProps {
  station: RadioStation;
  isCurrent: boolean;
  status: PlaybackStatus;
  isFavorite: boolean;
  onSelect: () => void;
  onToggleFavorite: () => void;
}

export const StationRow: React.FC<StationRowProps> = ({
  station,
  isCurrent,
  status,
  isFavorite,
  onSelect,
  onToggleFavorite,
}) => {
  const isPlaying = isCurrent && status === 'playing';
  const isLoading = isCurrent && status === 'loading';

  return (
    <div
      className={`group flex items-center gap-4 px-4 py-3 min-h-[76px] border-b border-[#22252C] transition-colors ${
        isCurrent ? 'bg-[#1D2026]' : 'hover:bg-[#17191E]'
      }`}
    >
      <button
        type="button"
        onClick={onSelect}
        className="flex items-center gap-4 flex-1 min-w-0 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85A3C] rounded-lg"
      >
        <div className="relative shrink-0">
          <StationArtwork station={station} size="sm" className="w-12 h-12" />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className={`font-display text-[15px] font-semibold truncate ${
                isCurrent ? 'text-[#F3F2EF]' : 'text-[#E7E5E0]'
              }`}
            >
              {station.name}
            </span>
            {isPlaying && <EqualizerBars active={true} />}
          </div>
          <div className="mt-0.5 flex items-center gap-2 text-xs text-[#9B9FA8] truncate">
            <span>{station.category}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{station.frequency}</span>
            <span aria-hidden="true" className="hidden sm:inline">
              ·
            </span>
            <span className="hidden sm:inline font-mono tabular-nums">
              {station.bitrate}
            </span>
          </div>
        </div>
      </button>

      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={onToggleFavorite}
          aria-label={
            isFavorite
              ? `Retirer ${station.name} des favoris`
              : `Ajouter ${station.name} aux favoris`
          }
          aria-pressed={isFavorite}
          className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85A3C] ${
            isFavorite
              ? 'text-[#E85A3C] hover:bg-[#E85A3C]/12'
              : 'text-[#6D727C] hover:text-[#F3F2EF] hover:bg-[#23262D]'
          }`}
        >
          <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
        </button>

        <button
          type="button"
          onClick={onSelect}
          aria-label={
            isPlaying || isLoading
              ? `Mettre ${station.name} en pause`
              : `Écouter ${station.name}`
          }
          className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85A3C] ${
            isCurrent
              ? 'bg-[#E85A3C] text-white hover:bg-[#F06A4E]'
              : 'bg-[#23262D] text-[#F3F2EF] hover:bg-[#E85A3C] hover:text-white'
          }`}
        >
          {isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : isPlaying ? (
            <Pause className="w-4 h-4 fill-current" />
          ) : (
            <Play className="w-4 h-4 fill-current ml-0.5" />
          )}
        </button>
      </div>
    </div>
  );
};
