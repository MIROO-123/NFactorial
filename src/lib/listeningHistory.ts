import { supabase } from './supabase';

export interface ListeningTrack {
  id: string;
  title: string;
  artist: string;
  cover?: string;
  previewUrl?: string;
  offlineAudioId?: string;
  storagePath?: string;
}

export interface ListeningHistoryItem {
  id: string;
  track: ListeningTrack;
  playedAt: string;
}

interface HistoryRow { id: string; track: ListeningTrack; played_at: string; }

export async function recordListening(track: ListeningTrack) {
  const { data } = await supabase.auth.getUser();
  if (!data.user) return;
  const { error } = await supabase.from('listening_history').upsert({
    user_id: data.user.id,
    track_id: track.id,
    track,
    played_at: new Date().toISOString(),
  }, { onConflict: 'user_id,track_id' });
  if (error) throw error;
}

export async function loadListeningHistory(): Promise<ListeningHistoryItem[]> {
  const { data, error } = await supabase.from('listening_history')
    .select('id, track, played_at').order('played_at', { ascending: false }).limit(50);
  if (error) throw error;
  return ((data ?? []) as HistoryRow[]).map((row) => ({
    id: row.id, track: row.track, playedAt: row.played_at,
  }));
}

export async function clearListeningHistory() {
  const { error } = await supabase.from('listening_history').delete().not('id', 'is', null);
  if (error) throw error;
}
