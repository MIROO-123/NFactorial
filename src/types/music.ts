export type SearchKind = 'all' | 'song' | 'artist' | 'album';

export interface Track {
  id: string;
  title: string;
  artist: string;
  language: string;
  releaseDate: string;
  album: string;
  genre: string;
  artistInfo: string;
  cover: string;
  duration: string;
  previewUrl?: string;
  sourceUrl?: string;
  offlineAudioId?: string;
  storagePath?: string;
}

export interface Artist {
  id: string;
  name: string;
  description: string;
  genre: string;
  image: string;
}

export interface Album {
  id: string;
  title: string;
  artist: string;
  year: string;
  cover: string;
}
