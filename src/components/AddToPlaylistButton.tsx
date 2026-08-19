import { useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { Link } from 'wouter';
import { addTrackToPlaylist, loadPlaylists, type Playlist } from '../lib/playlists';
import type { Track } from '../types/music';

interface Props {
  user: User | null;
  track: Track;
}

export function AddToPlaylistButton({ user, track }: Props) {
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const show = async () => {
    if (!user) { setMessage('Войдите, чтобы использовать плейлисты.'); return; }
    if (open) { setOpen(false); return; }
    setLoading(true);
    try { setPlaylists(await loadPlaylists()); setOpen(true); setMessage(''); }
    catch { setMessage('Не удалось загрузить плейлисты. Примените миграцию базы.'); }
    finally { setLoading(false); }
  };

  const add = async (playlist: Playlist) => {
    if (!user) return;
    try {
      await addTrackToPlaylist(user, playlist.id, track);
      setMessage(`Добавлено в «${playlist.name}» ✓`);
      setOpen(false);
    } catch { setMessage('Не удалось добавить песню.'); }
  };

  return (
    <div className="playlist-picker">
      <button onClick={show} disabled={loading}>＋ В плейлист</button>
      {open && <div className="playlist-picker__menu">
        {playlists.length ? playlists.map((playlist) => (
          <button key={playlist.id} onClick={() => void add(playlist)}>{playlist.name}</button>
        )) : <Link href="/playlists">Сначала создайте плейлист →</Link>}
      </div>}
      {message && <small>{message}</small>}
    </div>
  );
}
