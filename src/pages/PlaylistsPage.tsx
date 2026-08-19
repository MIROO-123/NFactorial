import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'wouter';
import { SiteHeader } from '../components/SiteHeader';
import { useSession } from '../hooks/useSession';
import { createPlaylist, deletePlaylist, loadPlaylists, type Playlist } from '../lib/playlists';

export function PlaylistsPage() {
  const { user, loading } = useSession();
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (user) void loadPlaylists().then(setPlaylists).catch(() => setMessage('Не удалось загрузить плейлисты. Примените миграцию базы.'));
  }, [user]);

  const create = async (event: FormEvent) => {
    event.preventDefault();
    if (!user) return;
    try {
      const playlist = await createPlaylist(user, name);
      setPlaylists((items) => [playlist, ...items]);
      setName(''); setMessage('');
    } catch { setMessage('Не удалось создать плейлист.'); }
  };

  const remove = async (id: string) => {
    await deletePlaylist(id);
    setPlaylists((items) => items.filter((item) => item.id !== id));
  };

  if (loading) return <main className="page-shell"><div className="page-loading">Загружаем плейлисты…</div></main>;
  if (!user) return <main className="page-shell"><SiteHeader user={null} /><section className="empty-result not-found"><h1>Сначала войдите</h1><Link href="/login">Перейти ко входу</Link></section></main>;

  return <main className="page-shell"><SiteHeader user={user} /><div className="profile-shell">
    <section className="collection-heading"><span>ВАША МУЗЫКА</span><h1>Плейлисты</h1><p>Создавайте подборки для любого настроения.</p></section>
    <form className="playlist-create" onSubmit={create}><input value={name} maxLength={60} onChange={(event) => setName(event.target.value)} placeholder="Название нового плейлиста" /><button className="primary-button">Создать</button></form>
    {message && <p className="form-message">{message}</p>}
    <div className="playlist-grid">{playlists.map((playlist) => <article key={playlist.id} className="playlist-card"><Link href={`/playlists/${playlist.id}`}><span>♫</span><div><h2>{playlist.name}</h2><p>Открыть подборку →</p></div></Link><button className="danger-button" onClick={() => void remove(playlist.id)}>Удалить</button></article>)}</div>
    {!playlists.length && !message && <div className="collection-empty">Создайте первый плейлист и добавьте в него песни.</div>}
  </div></main>;
}
