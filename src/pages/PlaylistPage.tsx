import { useEffect, useState } from 'react';
import { Link, useRoute } from 'wouter';
import { SavedTrackCard } from '../components/SavedTrackCard';
import { SiteHeader } from '../components/SiteHeader';
import { useSession } from '../hooks/useSession';
import { loadPlaylist, removeTrackFromPlaylist, type Playlist, type PlaylistTrack } from '../lib/playlists';

export function PlaylistPage() {
  const { user, loading } = useSession();
  const [, params] = useRoute('/playlists/:id');
  const [playlist, setPlaylist] = useState<Playlist | null>(null);
  const [tracks, setTracks] = useState<PlaylistTrack[]>([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!user || !params?.id) return;
    void loadPlaylist(params.id).then((result) => { setPlaylist(result.playlist); setTracks(result.tracks); })
      .catch(() => setMessage('Плейлист не найден или миграция базы ещё не применена.'));
  }, [params?.id, user]);

  const remove = async (item: PlaylistTrack) => {
    await removeTrackFromPlaylist(item.id);
    setTracks((items) => items.filter((track) => track.id !== item.id));
  };

  if (loading) return <main className="page-shell"><div className="page-loading">Загружаем плейлист…</div></main>;
  if (!user) return <main className="page-shell"><SiteHeader user={null} /><section className="empty-result not-found"><h1>Сначала войдите</h1><Link href="/login">Перейти ко входу</Link></section></main>;

  return <main className="page-shell"><SiteHeader user={user} /><div className="profile-shell">
    <Link className="back-link" href="/playlists">← Все плейлисты</Link>
    {playlist && <section className="favorites-cover"><div className="favorites-cover__art">♫</div><div><span>ПЛЕЙЛИСТ</span><h1>{playlist.name}</h1><p>{tracks.length} песен · видно только вам</p></div></section>}
    {message && <p className="form-message">{message}</p>}
    {tracks.length ? <div className="saved-grid">{tracks.map((item) => <SavedTrackCard key={item.id} item={item} onRemove={() => void remove(item)} />)}</div> : playlist && <div className="collection-empty">Добавьте песни кнопкой «В плейлист».</div>}
  </div></main>;
}
