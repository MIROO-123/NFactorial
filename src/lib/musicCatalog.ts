import type { AlbumResponse, ArtistResponse, CatalogSearch, CatalogSong, SongSuggestion, TrackResponse } from '../types/catalog';
import { supabase } from './supabase';

type Action = 'search' | 'artist' | 'album' | 'track';

async function request<T>(action: Action, value: string): Promise<T> {
  const body = action === 'search' ? { action, query: value } : { action, id: value };
  const { data, error } = await supabase.functions.invoke('music-search', { body });
  if (error) throw new Error(error.message);
  if (data?.error) throw new Error(String(data.error));
  return data as T;
}

export const searchCatalog = (query: string) => request<CatalogSearch>('search', query);
export async function findRecommendedSongs(items: SongSuggestion[]) {
  const { data, error } = await supabase.functions.invoke<{ songs?: CatalogSong[]; error?: string }>('music-search', {
    body: { action: 'recommend', items },
  });
  if (error) throw new Error(error.message);
  if (data?.error) throw new Error(data.error);
  return data?.songs ?? [];
}
export const loadArtist = (id: string) => request<ArtistResponse>('artist', id);
export const loadAlbum = (id: string) => request<AlbumResponse>('album', id);
export const loadTrack = (id: string) => request<TrackResponse>('track', id);
