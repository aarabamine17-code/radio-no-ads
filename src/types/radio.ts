export type RadioCategory =
  | 'Toutes'
  | 'Favoris'
  | 'Info'
  | 'Classique'
  | 'Culture'
  | 'Musique'
  | 'Jazz';

export interface RadioStation {
  id: string;
  name: string;
  category: Exclude<RadioCategory, 'Toutes' | 'Favoris'>;
  frequency: string;
  bitrate: string;
  tagline: string;
  streamUrls: string[];
  monogram: string;
  artwork?: string;
  accentTint: string;
  region: string;
}

export type PlaybackStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'error';

export type SleepTimerOption = 0 | 15 | 30 | 60;
