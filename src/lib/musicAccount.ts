import type { User } from '@supabase/supabase-js';
import type { Track } from '../types/music';
import { supabase } from './supabase';
import { deleteUserAudio, uploadUserAudio } from './userMusic';

export interface SavedTrack {
  id: string;
  track: Track;
  createdAt: string;
}

interface SavedTrackRow { id: string; track: Track; created_at: string; }

const mapRows = (rows: SavedTrackRow[] | null): SavedTrack[] =>
  (rows ?? []).map((row) => ({ id: row.id, track: row.track, createdAt: row.created_at }));

export async function register(username: string, email: string, password: string) {
  return supabase.auth.signUp({ email, password, options: { data: { username } } });
}

export async function login(email: string, password: string) {
  return supabase.auth.signInWithPassword({ email, password });
}

export async function logout() { return supabase.auth.signOut(); }

export async function loadFavorites() {
  const { data, error } = await supabase.from('favorite_tracks').select('id, track, created_at').order('created_at', { ascending: false });
  if (error) throw error;
  return mapRows(data as SavedTrackRow[] | null);
}

export async function addFavorite(user: User, track: Track) {
  const { error } = await supabase.from('favorite_tracks').upsert({ user_id: user.id, track_id: track.id, track }, { onConflict: 'user_id,track_id' });
  if (error) throw error;
}

export async function addUploadedFavorite(user: User, file: File, title: string, artist: string) {
  const trackId = `upload-${crypto.randomUUID()}`;
  const storagePath = await uploadUserAudio(user.id, trackId, file);
  const track: Track = { id: trackId, title, artist, album: 'Личная музыка', genre: 'Не указан', language: 'Не указан', releaseDate: 'Не указана', artistInfo: 'Аудиофайл загружен вами.', cover: '', duration: '—', offlineAudioId: trackId, storagePath };
  try { await addFavorite(user, track); }
  catch (error) { await deleteUserAudio(track); throw error; }
}

export async function removeFavorite(id: string, track?: Track) {
  const { error } = await supabase.from('favorite_tracks').delete().eq('id', id);
  if (error) throw error;
  if (track?.offlineAudioId) await deleteUserAudio(track);
}

export function downloadTrackInfo(track: Track) {
  const file = new Blob([JSON.stringify(track, null, 2)], { type: 'application/json' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = `${track.artist} - ${track.title}.json`;
  link.click();
  URL.revokeObjectURL(link.href);
}
