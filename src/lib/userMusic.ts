import type { Track } from '../types/music';
import { deleteOfflineAudio, loadOfflineAudio, saveOfflineAudio } from './offlineAudio';
import { supabase } from './supabase';

const bucket = 'user-music';

function safeName(name: string) {
  return name.normalize('NFKD').replace(/[^a-zA-Z0-9._-]/g, '-').slice(-80) || 'track.audio';
}

export async function uploadUserAudio(userId: string, id: string, file: File) {
  const storagePath = `${userId}/${id}-${safeName(file.name)}`;
  const { error } = await supabase.storage.from(bucket).upload(storagePath, file, { contentType: file.type, upsert: false });
  if (error) throw error;
  try { await saveOfflineAudio(id, file); }
  catch (cacheError) { await supabase.storage.from(bucket).remove([storagePath]); throw cacheError; }
  return storagePath;
}

export async function getTrackAudioUrl(track: Pick<Track, 'offlineAudioId' | 'storagePath' | 'previewUrl'>) {
  if (!track.offlineAudioId) return track.previewUrl;
  let file: Blob | undefined;
  try { file = await loadOfflineAudio(track.offlineAudioId); }
  catch { file = undefined; }
  if (!file && track.storagePath) {
    const { data, error } = await supabase.storage.from(bucket).download(track.storagePath);
    if (error) throw error;
    file = data;
    await saveOfflineAudio(track.offlineAudioId, file).catch(() => undefined);
  }
  return file ? URL.createObjectURL(file) : undefined;
}

export async function deleteUserAudio(track: Track) {
  const tasks: Promise<unknown>[] = [];
  if (track.storagePath) tasks.push(supabase.storage.from(bucket).remove([track.storagePath]));
  if (track.offlineAudioId) tasks.push(deleteOfflineAudio(track.offlineAudioId));
  await Promise.allSettled(tasks);
}
