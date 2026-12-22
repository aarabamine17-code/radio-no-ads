import { useCallback, useEffect, useRef, useState } from 'react';
import {
  PlaybackStatus,
  RadioStation,
  SleepTimerOption,
} from '../types/radio';

const STORAGE_KEYS = {
  volume: 'onde-pure:volume',
  favorites: 'onde-pure:favorites',
  lastStation: 'onde-pure:last-station',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function useRadioPlayer(stations: RadioStation[]) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playRequestIdRef = useRef(0);
  const streamIndexRef = useRef(0);

  const [currentStation, setCurrentStation] = useState<RadioStation>(() => {
    const savedId = readStorage<string>(STORAGE_KEYS.lastStation, '');
    return stations.find((s) => s.id === savedId) ?? stations[0];
  });
  const [status, setStatus] = useState<PlaybackStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [volume, setVolumeState] = useState<number>(() => {
    const saved = readStorage<number>(STORAGE_KEYS.volume, 0.8);
    return typeof saved === 'number' && saved >= 0 && saved <= 1 ? saved : 0.8;
  });
  const [isMuted, setIsMuted] = useState(false);
  const [favorites, setFavorites] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.favorites, [
      'radio-classique',
      'france-inter',
    ]),
  );
  const [sleepOption, setSleepOptionState] = useState<SleepTimerOption>(0);
  const [sleepRemainingSec, setSleepRemainingSec] = useState<number>(0);

  // Refs to read freshest values inside event callbacks without rebinding audio element
  const volumeRef = useRef(volume);
  const isMutedRef = useRef(isMuted);
  const currentStationRef = useRef(currentStation);

  volumeRef.current = volume;
  isMutedRef.current = isMuted;
  currentStationRef.current = currentStation;

  const stopPlayback = useCallback(() => {
    playRequestIdRef.current += 1;
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    }
    setStatus('paused');
    setErrorMessage(null);
  }, []);

  const attemptStream = useCallback(
    async (station: RadioStation, urlIndex: number, requestId: number) => {
      const audio = audioRef.current;
      if (!audio) return;

      const streamUrl = station.streamUrls[urlIndex];
      if (!streamUrl) {
        if (requestId === playRequestIdRef.current) {
          setStatus('error');
          setErrorMessage(
            `Impossible de lire « ${station.name} ». Vérifiez votre connexion ou réessayez.`,
          );
        }
        return;
      }

      streamIndexRef.current = urlIndex;
      setStatus('loading');
      setErrorMessage(null);

      try {
        audio.src = streamUrl;
        audio.volume = isMutedRef.current ? 0 : volumeRef.current;
        audio.load();
        await audio.play();
        if (requestId === playRequestIdRef.current) {
          setStatus('playing');
          setErrorMessage(null);
        }
      } catch (err) {
        if (requestId !== playRequestIdRef.current) return;

        // AbortError happens naturally when switching stations rapidly
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }

        if (err instanceof DOMException && err.name === 'NotAllowedError') {
          setStatus('paused');
          setErrorMessage(
            'Appuyez sur Lecture pour autoriser le démarrage audio.',
          );
          return;
        }

        if (urlIndex + 1 < station.streamUrls.length) {
          await attemptStream(station, urlIndex + 1, requestId);
        } else {
          setStatus('error');
          setErrorMessage(
            `Flux temporairement indisponible pour « ${station.name} ».`,
          );
        }
      }
    },
    [],
  );

  // Create persistent audio element once
  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'none';
    audio.setAttribute('playsinline', '');
    audioRef.current = audio;

    const handlePlaying = () => {
      setStatus('playing');
      setErrorMessage(null);
    };
    const handleWaiting = () => {
      if (!audio.paused) {
        setStatus('loading');
      }
    };
    const handlePause = () => {
      setStatus((prev) => (prev === 'error' ? 'error' : 'paused'));
    };
    const handleError = () => {
      const station = currentStationRef.current;
      const nextIndex = streamIndexRef.current + 1;
      if (nextIndex < station.streamUrls.length) {
        void attemptStream(station, nextIndex, playRequestIdRef.current);
      } else {
        setStatus('error');
        setErrorMessage(
          `Flux temporairement indisponible pour « ${station.name} ».`,
        );
      }
    };

    audio.addEventListener('playing', handlePlaying);
    audio.addEventListener('waiting', handleWaiting);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('error', handleError);

    return () => {
      audio.removeEventListener('playing', handlePlaying);
      audio.removeEventListener('waiting', handleWaiting);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('error', handleError);
      audio.pause();
      audio.removeAttribute('src');
    };
  }, [attemptStream]);

  const playStation = useCallback(
    (station: RadioStation) => {
      const isSame = currentStationRef.current.id === station.id;
      if (isSame && (status === 'playing' || status === 'loading')) {
        stopPlayback();
        return;
      }

      setCurrentStation(station);
      writeStorage(STORAGE_KEYS.lastStation, station.id);
      playRequestIdRef.current += 1;
      const requestId = playRequestIdRef.current;
      void attemptStream(station, 0, requestId);
    },
    [attemptStream, status, stopPlayback],
  );

  const togglePlayPause = useCallback(() => {
    if (status === 'playing' || status === 'loading') {
      stopPlayback();
    } else {
      playRequestIdRef.current += 1;
      void attemptStream(currentStationRef.current, 0, playRequestIdRef.current);
    }
  }, [attemptStream, status, stopPlayback]);

  const playPrevious = useCallback(() => {
    const idx = stations.findIndex(
      (s) => s.id === currentStationRef.current.id,
    );
    const prevIdx = (idx - 1 + stations.length) % stations.length;
    const prevStation = stations[prevIdx];
    setCurrentStation(prevStation);
    writeStorage(STORAGE_KEYS.lastStation, prevStation.id);
    playRequestIdRef.current += 1;
    void attemptStream(prevStation, 0, playRequestIdRef.current);
  }, [attemptStream, stations]);

  const playNext = useCallback(() => {
    const idx = stations.findIndex(
      (s) => s.id === currentStationRef.current.id,
    );
    const nextIdx = (idx + 1) % stations.length;
    const nextStation = stations[nextIdx];
    setCurrentStation(nextStation);
    writeStorage(STORAGE_KEYS.lastStation, nextStation.id);
    playRequestIdRef.current += 1;
    void attemptStream(nextStation, 0, playRequestIdRef.current);
  }, [attemptStream, stations]);

  const retry = useCallback(() => {
    playRequestIdRef.current += 1;
    void attemptStream(currentStationRef.current, 0, playRequestIdRef.current);
  }, [attemptStream]);

  const setVolume = useCallback((nextVolume: number) => {
    const clamped = Math.min(1, Math.max(0, nextVolume));
    setVolumeState(clamped);
    writeStorage(STORAGE_KEYS.volume, clamped);
    if (clamped > 0 && isMutedRef.current) {
      setIsMuted(false);
    }
    if (audioRef.current) {
      audioRef.current.volume = clamped;
    }
  }, []);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      if (audioRef.current) {
        audioRef.current.volume = next ? 0 : volumeRef.current;
      }
      return next;
    });
  }, []);

  const toggleFavorite = useCallback((stationId: string) => {
    setFavorites((prev) => {
      const next = prev.includes(stationId)
        ? prev.filter((id) => id !== stationId)
        : [...prev, stationId];
      writeStorage(STORAGE_KEYS.favorites, next);
      return next;
    });
  }, []);

  const setSleepTimer = useCallback((minutes: SleepTimerOption) => {
    setSleepOptionState(minutes);
    setSleepRemainingSec(minutes * 60);
  }, []);

  // Sleep timer countdown with smooth 3s fade-out before pausing
  useEffect(() => {
    if (sleepOption === 0 || sleepRemainingSec <= 0) return;

    const timer = window.setInterval(() => {
      setSleepRemainingSec((prev) => {
        if (prev <= 1) {
          stopPlayback();
          setSleepOptionState(0);
          if (audioRef.current) {
            audioRef.current.volume = isMutedRef.current
              ? 0
              : volumeRef.current;
          }
          return 0;
        }
        if (prev <= 4 && audioRef.current && !isMutedRef.current) {
          audioRef.current.volume = volumeRef.current * ((prev - 1) / 3);
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [sleepOption, sleepRemainingSec > 0, stopPlayback]);

  // Media Session API for Android background playback & lock-screen controls
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) {
      return;
    }

    const artwork = currentStation.artwork
      ? [
          {
            src: currentStation.artwork,
            sizes: '512x512',
            type: 'image/jpeg',
          },
        ]
      : [
          {
            src: '/pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
          },
        ];

    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: currentStation.name,
        artist: `${currentStation.category} · ${currentStation.frequency}`,
        album: 'Onde Pure — Sans publicité',
        artwork,
      });

      navigator.mediaSession.playbackState =
        status === 'playing' || status === 'loading' ? 'playing' : 'paused';

      navigator.mediaSession.setActionHandler('play', () => {
        playRequestIdRef.current += 1;
        void attemptStream(
          currentStationRef.current,
          0,
          playRequestIdRef.current,
        );
      });
      navigator.mediaSession.setActionHandler('pause', stopPlayback);
      navigator.mediaSession.setActionHandler('stop', stopPlayback);
      navigator.mediaSession.setActionHandler('previoustrack', playPrevious);
      navigator.mediaSession.setActionHandler('nexttrack', playNext);
    } catch {
      // Some embedded browsers restrict MediaSession handlers
    }
  }, [
    attemptStream,
    currentStation,
    playNext,
    playPrevious,
    status,
    stopPlayback,
  ]);

  return {
    currentStation,
    status,
    errorMessage,
    volume,
    isMuted,
    favorites,
    sleepOption,
    sleepRemainingSec,
    playStation,
    togglePlayPause,
    playPrevious,
    playNext,
    retry,
    setVolume,
    toggleMute,
    toggleFavorite,
    setSleepTimer,
  };
}
