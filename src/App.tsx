import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronUp,
  Download,
  Loader2,
  Pause,
  Play,
  Search,
  Volume2,
  VolumeX,
  WifiOff,
  X,
} from 'lucide-react';
import { AndroidGuideModal } from './components/AndroidGuideModal';
import { EqualizerBars } from './components/EqualizerBars';
import { PlayerPanel } from './components/PlayerPanel';
import { StationArtwork } from './components/StationArtwork';
import { StationRow } from './components/StationRow';
import { RADIO_CATEGORIES, RADIO_STATIONS } from './data/stations';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { usePWAInstall } from './hooks/usePWAInstall';
import { useRadioPlayer } from './hooks/useRadioPlayer';
import { RadioCategory } from './types/radio';

const NAV_ITEMS: { label: string; category: RadioCategory }[] = [
  { label: 'Stations', category: 'Toutes' },
  { label: 'Maroc', category: 'Maroc' },
  { label: 'Favoris', category: 'Favoris' },
  { label: 'Info', category: 'Info' },
  { label: 'Classique', category: 'Classique' },
];

export default function App() {
  const player = useRadioPlayer(RADIO_STATIONS);
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const isOnline = useOnlineStatus();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] =
    useState<RadioCategory>('Toutes');
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const filteredStations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return RADIO_STATIONS.filter((station) => {
      if (
        selectedCategory === 'Favoris' &&
        !player.favorites.includes(station.id)
      ) {
        return false;
      }
      if (
        selectedCategory !== 'Toutes' &&
        selectedCategory !== 'Favoris' &&
        station.category !== selectedCategory
      ) {
        return false;
      }
      if (!q) return true;
      return (
        station.name.toLowerCase().includes(q) ||
        station.category.toLowerCase().includes(q) ||
        station.tagline.toLowerCase().includes(q) ||
        station.frequency.toLowerCase().includes(q)
      );
    });
  }, [player.favorites, searchQuery, selectedCategory]);

  // Global keyboard shortcuts for fast listening control
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        return;
      }

      if (e.key === 'Escape') {
        setMobileSheetOpen(false);
        setGuideOpen(false);
        return;
      }

      if (isTyping) return;

      if (e.key === '/') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.code === 'Space' && target?.tagName !== 'BUTTON') {
        e.preventDefault();
        player.togglePlayPause();
      } else if (e.key.toLowerCase() === 'm') {
        player.toggleMute();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        player.setVolume(player.volume + 0.05);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        player.setVolume(player.volume - 0.05);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [player]);

  const handleInstallAction = async () => {
    if (isInstallable) {
      await install();
    } else {
      setGuideOpen(true);
    }
  };

  const isPlaying = player.status === 'playing';
  const isLoading = player.status === 'loading';
  const currentIsFavorite = player.favorites.includes(player.currentStation.id);

  return (
    <div className="min-h-screen bg-[#111214] text-[#F3F2EF] flex flex-col">
      {/* Top Bar Contract: 3 clean zones separated by gap-8 */}
      <header className="sticky top-0 z-30 h-[56px] bg-[#111214]/92 backdrop-blur-md border-b border-[#22252C]">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
          {/* Zone 1: Single wordmark */}
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('Toutes');
              setSearchQuery('');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-display text-lg font-bold tracking-tight text-[#F3F2EF] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85A3C] rounded"
          >
            Onde Pure
          </button>

          {/* Zone 2: Clean single-line nav links */}
          <nav
            aria-label="Navigation principale"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {NAV_ITEMS.map((item) => {
              const active = selectedCategory === item.category;
              return (
                <button
                  key={item.category}
                  type="button"
                  onClick={() => setSelectedCategory(item.category)}
                  className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85A3C] ${
                    active
                      ? 'text-[#F3F2EF] border-[#E85A3C]'
                      : 'text-[#9B9FA8] border-transparent hover:text-[#F3F2EF]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setGuideOpen(true)}
              className="py-1 text-[#9B9FA8] border-b-2 border-transparent hover:text-[#F3F2EF] whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85A3C]"
            >
              Android
            </button>
          </nav>

          {/* Zone 3: Single primary action */}
          <button
            type="button"
            onClick={() => void handleInstallAction()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#E85A3C] text-white text-xs font-semibold hover:bg-[#F06A4E] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F3F2EF]"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            {isInstalled ? 'Android' : 'Installer'}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 lg:pt-10 pb-28 lg:pb-14">
        <div className="lg:grid lg:grid-cols-[360px_1fr] lg:gap-10 items-start">
          {/* Left Column: Persistent Player Panel on Desktop */}
          <aside className="hidden lg:block sticky top-[88px]">
            <PlayerPanel
              station={player.currentStation}
              status={player.status}
              errorMessage={player.errorMessage}
              volume={player.volume}
              isMuted={player.isMuted}
              isFavorite={currentIsFavorite}
              sleepOption={player.sleepOption}
              sleepRemainingSec={player.sleepRemainingSec}
              onTogglePlay={player.togglePlayPause}
              onPrevious={player.playPrevious}
              onNext={player.playNext}
              onRetry={player.retry}
              onVolumeChange={player.setVolume}
              onToggleMute={player.toggleMute}
              onToggleFavorite={() =>
                player.toggleFavorite(player.currentStation.id)
              }
              onSelectSleepTimer={player.setSleepTimer}
            />
          </aside>

          {/* Right Column: Search, Filter Tabs & Station List */}
          <div className="min-w-0">
            <div className="flex items-end justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F3F2EF] text-balance">
                  Radio en direct
                </h1>
                <p className="mt-1.5 text-sm text-[#9B9FA8]">
                  Sélectionnez une station pour écouter immédiatement, y compris
                  en arrière-plan.
                </p>
              </div>
              <span className="hidden sm:inline font-mono text-xs text-[#6D727C] whitespace-nowrap shrink-0 tabular-nums pb-1">
                {filteredStations.length}{' '}
                {filteredStations.length > 1 ? 'stations' : 'station'}
              </span>
            </div>

            {/* Search bar */}
            <div className="mt-6 relative">
              <Search
                className="w-4 h-4 text-[#6D727C] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher une station (Medi1, Hit Radio, MFM, RFI…)"
                aria-label="Rechercher une station de radio"
                className="w-full h-12 pl-11 pr-11 rounded-xl bg-[#181A1E] border border-[#272A31] text-sm text-[#F3F2EF] placeholder:text-[#6D727C] focus:outline-none focus:border-[#E85A3C] focus:ring-1 focus:ring-[#E85A3C] transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Effacer la recherche"
                  className="absolute right-2 top-1/2 -translate-y-1/2 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#9B9FA8] hover:text-[#F3F2EF] hover:bg-[#24272E] transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Interactive category filter bar */}
            <div
              className="mt-4 flex items-center gap-1.5 overflow-x-auto pb-1 -mx-1 px-1"
              role="tablist"
              aria-label="Filtrer par catégorie"
            >
              {RADIO_CATEGORIES.map((category) => {
                const active = selectedCategory === category;
                const label =
                  category === 'Favoris'
                    ? `Favoris (${player.favorites.length})`
                    : category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(category)}
                    className={`min-h-[38px] px-3.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85A3C] ${
                      active
                        ? 'bg-[#F3F2EF] text-[#111214]'
                        : 'bg-[#181A1E] text-[#9B9FA8] hover:text-[#F3F2EF] hover:bg-[#22252C]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {/* Station list */}
            <section
              aria-label="Liste des stations de radio"
              className="mt-4 rounded-2xl border border-[#22252C] bg-[#14161A] overflow-hidden"
            >
              {filteredStations.length > 0 ? (
                filteredStations.map((station) => (
                  <StationRow
                    key={station.id}
                    station={station}
                    isCurrent={player.currentStation.id === station.id}
                    status={player.status}
                    isFavorite={player.favorites.includes(station.id)}
                    onSelect={() => player.playStation(station)}
                    onToggleFavorite={() => player.toggleFavorite(station.id)}
                  />
                ))
              ) : (
                <div className="px-6 py-14 text-center">
                  <p className="text-sm font-medium text-[#E7E5E0]">
                    Aucune station ne correspond à votre recherche.
                  </p>
                  <p className="mt-1 text-xs text-[#9B9FA8]">
                    Essayez un autre nom ou réinitialisez les filtres.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('Toutes');
                    }}
                    className="mt-4 px-4 py-2 rounded-lg bg-[#23262D] text-xs font-medium text-[#F3F2EF] hover:bg-[#2D313A] transition-colors cursor-pointer"
                  >
                    Afficher toutes les stations
                  </button>
                </div>
              )}
            </section>

            {/* Quiet footer */}
            <footer className="mt-8 flex flex-wrap items-center justify-between gap-4 text-xs text-[#6D727C]">
              <span>Onde Pure · Écoute continue sans publicité</span>
              <button
                type="button"
                onClick={() => setGuideOpen(true)}
                className="text-[#9B9FA8] hover:text-[#F3F2EF] underline-offset-4 hover:underline transition-colors cursor-pointer"
              >
                Guide Android & code Media3
              </button>
            </footer>
          </div>
        </div>
      </main>

      {/* Mobile Docked Mini-Player (64px height; top bar 56px + mini 64px = 120px < 15% of 844px) */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#181A1E]/95 backdrop-blur-md border-t border-[#272A31] pb-safe">
        <div className="h-[64px] px-3 flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileSheetOpen(true)}
            aria-label="Ouvrir le lecteur complet et le volume"
            className="flex items-center gap-3 flex-1 min-w-0 text-left cursor-pointer"
          >
            <StationArtwork
              station={player.currentStation}
              size="sm"
              className="w-11 h-11"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-display text-sm font-semibold text-[#F3F2EF] truncate">
                  {player.currentStation.name}
                </span>
                {isPlaying && <EqualizerBars active={true} />}
              </div>
              <p className="text-xs text-[#9B9FA8] truncate">
                {isLoading
                  ? 'Connexion…'
                  : player.status === 'error'
                    ? 'Flux indisponible — toucher pour réessayer'
                    : `${player.currentStation.category} · ${player.currentStation.frequency}`}
              </p>
            </div>
            <ChevronUp
              className="w-4 h-4 text-[#9B9FA8] shrink-0"
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            onClick={player.toggleMute}
            aria-label={
              player.isMuted || player.volume === 0
                ? 'Réactiver le son'
                : 'Couper le son'
            }
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-[#9B9FA8] hover:text-[#F3F2EF] cursor-pointer shrink-0"
          >
            {player.isMuted || player.volume === 0 ? (
              <VolumeX className="w-5 h-5 text-[#E85A3C]" />
            ) : (
              <Volume2 className="w-5 h-5" />
            )}
          </button>

          <button
            type="button"
            onClick={player.togglePlayPause}
            aria-label={
              isPlaying || isLoading ? 'Mettre en pause' : 'Lire la station'
            }
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full bg-[#E85A3C] text-white active:scale-[0.95] transition-transform cursor-pointer shrink-0"
          >
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : isPlaying ? (
              <Pause className="w-5 h-5 fill-current" />
            ) : (
              <Play className="w-5 h-5 fill-current ml-0.5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Expanded Player Bottom Sheet */}
      {mobileSheetOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 flex items-end bg-black/75 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Lecteur radio complet"
          onClick={() => setMobileSheetOpen(false)}
        >
          <div
            className="w-full max-h-[92vh] overflow-y-auto bg-[#181A1E] rounded-t-3xl border-t border-[#272A31] pb-safe"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 pt-3 pb-1">
              <div
                className="w-10 h-1 bg-[#383C46] rounded-full mx-auto"
                aria-hidden="true"
              />
              <button
                type="button"
                onClick={() => setMobileSheetOpen(false)}
                aria-label="Fermer le lecteur"
                className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-full text-[#9B9FA8] hover:text-[#F3F2EF] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="px-2 pb-4 [&>section]:border-0 [&>section]:bg-transparent [&>section]:pt-2">
              <PlayerPanel
                station={player.currentStation}
                status={player.status}
                errorMessage={player.errorMessage}
                volume={player.volume}
                isMuted={player.isMuted}
                isFavorite={currentIsFavorite}
                sleepOption={player.sleepOption}
                sleepRemainingSec={player.sleepRemainingSec}
                onTogglePlay={player.togglePlayPause}
                onPrevious={player.playPrevious}
                onNext={player.playNext}
                onRetry={player.retry}
                onVolumeChange={player.setVolume}
                onToggleMute={player.toggleMute}
                onToggleFavorite={() =>
                  player.toggleFavorite(player.currentStation.id)
                }
                onSelectSleepTimer={player.setSleepTimer}
              />
            </div>
          </div>
        </div>
      )}

      {/* Offline Banner (only rendered when actually offline) */}
      {!isOnline && (
        <div
          role="status"
          className="fixed bottom-20 lg:bottom-6 left-4 right-4 sm:right-auto z-40 inline-flex items-center gap-2 rounded-xl bg-[#2A2218] border border-[#6E532E] px-4 py-2.5 text-xs font-medium text-[#F5DDB5] shadow-xl"
        >
          <WifiOff className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Hors ligne — une connexion est requise pour le streaming audio.</span>
        </div>
      )}

      {/* Android Install & Kotlin Media3 Guide Modal */}
      <AndroidGuideModal
        isOpen={guideOpen}
        isInstallable={isInstallable}
        isInstalled={isInstalled}
        isIOS={isIOS}
        onInstall={install}
        onClose={() => setGuideOpen(false)}
      />
    </div>
  );
}
