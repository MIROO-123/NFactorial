import type { User } from '@supabase/supabase-js';
import type { Track } from '../types/music';
import { supabase } from './supabase';

export interface Playlist {
  id: string;
  name: string;
  createdAt: string;
}

export interface PlaylistTrack {
  id: string;
  track: Track;
  createdAt: string;
}

interface PlaylistRow { id: string; name: string; created_at: string; }
interface PlaylistTrackRow { id: string; track: Track; created_at: string; }

const mapPlaylist = (row: PlaylistRow): Playlist => ({
  id: row.id,
  name: row.name,
  createdAt: row.created_at,
});

export async function loadPlaylists(): Promise<Playlist[]> {
  const { data, error } = await supabase
    .from('playlists').select('id, name, created_at').order('created_at', { ascending: false });
  if (error) throw error;
  return ((data ?? []) as PlaylistRow[]).map(mapPlaylist);
}

export async function loadPlaylist(id: string) {
  const [playlistResult, tracksResult] = await Promise.all([
    supabase.from('playlists').select('id, name, created_at').eq('id', id).single(),
    supabase.from('playlist_tracks').select('id, track, created_at').eq('playlist_id', id).order('created_at'),
  ]);
  if (playlistResult.error) throw playlistResult.error;
  if (tracksResult.error) throw tracksResult.error;
  const tracks = ((tracksResult.data ?? []) as PlaylistTrackRow[]).map((row) => ({
    id: row.id, track: row.track, createdAt: row.created_at,
  }));
  return { playlist: mapPlaylist(playlistResult.data as PlaylistRow), tracks };
}

export async function createPlaylist(user: User, name: string) {
  const cleanName = name.trim().slice(0, 60);
  if (!cleanName) throw new Error('Введите название плейлиста.');
  const { data, error } = await supabase.from('playlists')
    .insert({ user_id: user.id, name: cleanName }).select('id, name, created_at').single();
  if (error) throw error;
  return mapPlaylist(data as PlaylistRow);
}

export async function deletePlaylist(id: string) {
  const { error } = await supabase.from('playlists').delete().eq('id', id);
  if (error) throw error;
}

export async function addTrackToPlaylist(user: User, playlistId: string, track: Track) {
  const { error } = await supabase.from('playlist_tracks').upsert({
    user_id: user.id, playlist_id: playlistId, track_id: track.id, track,
  }, { onConflict: 'playlist_id,track_id' });
  if (error) throw error;
}

export async function removeTrackFromPlaylist(id: string) {
  const { error } = await supabase.from('playlist_tracks').delete().eq('id', id);
  if (error) throw error;
}
