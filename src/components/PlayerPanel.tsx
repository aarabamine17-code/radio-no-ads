import React from 'react';
import {
  Heart,
  Loader2,
  Pause,
  Play,
  RotateCw,
  SkipBack,
  SkipForward,
  Timer,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  PlaybackStatus,
  RadioStation,
  SleepTimerOption,
} from '../types/radio';
import { EqualizerBars } from './EqualizerBars';
import { StationArtwork } from './StationArtwork';

interface PlayerPanelProps {
  station: RadioStation;
  status: PlaybackStatus;
  errorMessage: string | null;
  volume: number;
  isMuted: boolean;
  isFavorite: boolean;
  sleepOption: SleepTimerOption;
  sleepRemainingSec: number;
  onTogglePlay: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onRetry: () => void;
  onVolumeChange: (volume: number) => void;
  onToggleMute: () => void;
  onToggleFavorite: () => void;
  onSelectSleepTimer: (minutes: SleepTimerOption) => void;
}

const SLEEP_OPTIONS: { value: SleepTimerOption; label: string }[] = [
  { value: 0, label: 'Arrêt' },
  { value: 15, label: '15 min' },
  { value: 30, label: '30 min' },
  { value: 60, label: '60 min' },
];

function formatCountdown(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const PlayerPanel: React.FC<PlayerPanelProps> = ({
  station,
  status,
  errorMessage,
  volume,
  isMuted,
  isFavorite,
  sleepOption,
  sleepRemainingSec,
  onTogglePlay,
  onPrevious,
  onNext,
  onRetry,
  onVolumeChange,
  onToggleMute,
  onToggleFavorite,
  onSelectSleepTimer,
}) => {
  const effectiveVolume = isMuted ? 0 : volume;
  const volumePercent = Math.round(effectiveVolume * 100);
  const isPlaying = status === 'playing';
  const isLoading = status === 'loading';
  const isError = status === 'error';

  return (
    <section
      aria-label="Lecteur radio actif"
      className="bg-[#181A1E] rounded-2xl border border-[#272A31] p-6 flex flex-col gap-6"
    >
      {/* Artwork */}
      <div className="relative aspect-square w-full overflow-hidden rounded-2xl">
        <StationArtwork
          station={station}
          size="lg"
          className="w-full h-full"
        />
      </div>

      {/* Station title & unboxed metadata */}
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="font-display text-2xl font-bold tracking-tight text-[#F3F2EF] truncate">
            {station.name}
          </h2>
          <p className="mt-1 text-sm text-[#9B9FA8] leading-snug">
            {station.tagline}
          </p>
          <div className="mt-2.5 flex items-center gap-2 text-xs text-[#9B9FA8]">
            {isPlaying ? (
              <span className="inline-flex items-center gap-1.5 text-[#F3F2EF] font-medium">
                <EqualizerBars active={true} />
                En direct
              </span>
            ) : isLoading ? (
              <span className="inline-flex items-center gap-1.5 text-[#F3F2EF]">
                Connexion…
              </span>
            ) : (
              <span>Prêt à écouter</span>
            )}
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{station.frequency}</span>
            <span aria-hidden="true">·</span>
            <span>Sans pub</span>
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleFavorite}
          aria-label={
            isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'
          }
          aria-pressed={isFavorite}
          className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85A3C] ${
            isFavorite
              ? 'text-[#E85A3C] bg-[#E85A3C]/12 hover:bg-[#E85A3C]/20'
              : 'text-[#9B9FA8] hover:text-[#F3F2EF] hover:bg-[#22252B]'
          }`}
        >
          <Heart className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Inline error notice if stream fails */}
      {isError && errorMessage && (
        <div
          role="alert"
          className="rounded-xl bg-[#261B1A] border border-[#5B2D28] px-4 py-3 flex items-center justify-between gap-3"
        >
          <p className="text-xs text-[#F3C9C3] leading-relaxed">
            {errorMessage}
          </p>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E85A3C] text-white text-xs font-medium whitespace-nowrap shrink-0 hover:bg-[#F06A4E] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <RotateCw className="w-3.5 h-3.5" />
            Réessayer
          </button>
        </div>
      )}

      {/* Primary transport controls */}
      <div className="flex items-center justify-center gap-5 pt-1">
        <button
          type="button"
          onClick={onPrevious}
          aria-label="Station précédente"
          className="min-h-[48px] min-w-[48px] flex items-center justify-center rounded-full text-[#C9CDD4] hover:text-[#F3F2EF] hover:bg-[#23262D] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85A3C]"
        >
          <SkipBack className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={isPlaying || isLoading ? 'Mettre en pause' : 'Lire la station'}
          className="h-16 w-16 flex items-center justify-center rounded-full bg-[#E85A3C] text-white hover:bg-[#F06A4E] active:scale-[0.96] transition-all shadow-lg shadow-black/30 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F3F2EF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#181A1E]"
        >
          {isLoading ? (
            <Loader2 className="w-7 h-7 animate-spin" />
          ) : isPlaying ? (
            <Pause className="w-7 h-7 fill-current" />
          ) : (
            <Play className="w-7 h-7 fill-current ml-0.5" />
          )}
        </button>

        <button
          type="button"
          onClick={onNext}
          aria-label="Station suivante"
          className="min-h-[48px] min-w-[48px] flex items-center justify-center rounded-full text-[#C9CDD4] hover:text-[#F3F2EF] hover:bg-[#23262D] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85A3C]"
        >
          <SkipForward className="w-5 h-5" />
        </button>
      </div>

      {/* Volume control */}
      <div className="pt-4 border-t border-[#272A31] flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={isMuted || volume === 0 ? 'Réactiver le son' : 'Couper le son'}
            className="min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-full text-[#9B9FA8] hover:text-[#F3F2EF] hover:bg-[#23262D] transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85A3C]"
          >
            {isMuted || volume === 0 ? (
              <VolumeX className="w-5 h-5 text-[#E85A3C]" />
            ) : (
              <Volume2 className="w-5 h-5" />
            )}
          </button>

          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={volumePercent}
            aria-label="Volume"
            onChange={(e) => onVolumeChange(Number(e.target.value) / 100)}
            className="volume-slider flex-1"
            style={{
              background: `linear-gradient(to right, #E85A3C 0%, #E85A3C ${volumePercent}%, #2E323A ${volumePercent}%, #2E323A 100%)`,
            }}
          />

          <span className="font-mono text-xs text-[#9B9FA8] w-10 text-right tabular-nums shrink-0">
            {volumePercent}%
          </span>
        </div>

        {/* Sleep timer */}
        <div className="flex items-center justify-between gap-3 pt-2">
          <div className="flex items-center gap-1.5 text-xs text-[#9B9FA8] whitespace-nowrap shrink-0">
            <Timer className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {sleepOption > 0 && sleepRemainingSec > 0
                ? `Veille ${formatCountdown(sleepRemainingSec)}`
                : 'Minuterie'}
            </span>
          </div>

          <div
            className="flex items-center gap-1 p-1 bg-[#111214] rounded-lg"
            role="group"
            aria-label="Minuterie d'arrêt automatique"
          >
            {SLEEP_OPTIONS.map((opt) => {
              const active = sleepOption === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onSelectSleepTimer(opt.value)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85A3C] ${
                    active
                      ? 'bg-[#262930] text-[#F3F2EF]'
                      : 'text-[#9B9FA8] hover:text-[#F3F2EF]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
