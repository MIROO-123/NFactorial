import { useEffect, useState } from 'react';
import { Link } from 'wouter';
import { SavedTrackCard } from '../components/SavedTrackCard';
import { SiteHeader } from '../components/SiteHeader';
import { UserMusicUploader } from '../components/UserMusicUploader';
import { useSession } from '../hooks/useSession';
import { loadFavorites, removeFavorite, type SavedTrack } from '../lib/musicAccount';

export function FavoritesPage() {
  const { user, loading } = useSession();
  const [favorites, setFavorites] = useState<SavedTrack[]>([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!user) return;
    void loadFavorites()
      .then(setFavorites)
      .catch(() => setMessage('Не удалось загрузить личный альбом. Примените миграцию базы.'));
  }, [user]);

  const refresh = () => { void loadFavorites().then(setFavorites); };
  const remove = async (item: SavedTrack) => {
    await removeFavorite(item.id, item.track);
    setFavorites((items) => items.filter((saved) => saved.id !== item.id));
  };

  if (loading) return <main className="page-shell"><div className="page-loading">Загружаем альбом…</div></main>;
  if (!user) return <main className="page-shell"><SiteHeader user={null} /><section className="empty-result not-found"><h1>Это личный альбом</h1><p><Link href="/login">Войдите, чтобы увидеть свои песни</Link></p></section></main>;

  return (
    <main className="page-shell">
      <SiteHeader user={user} />
      <div className="profile-shell">
        <section className="favorites-cover result-enter">
          <div className="favorites-cover__art">♡</div>
          <div><span>ЛИЧНЫЙ АЛЬБОМ</span><h1>Понравившиеся песни</h1><p>Эту коллекцию видите только вы · {favorites.length} сохранено</p></div>
        </section>
        <UserMusicUploader user={user} onUploaded={refresh} />
        {message && <p className="form-message">{message}</p>}
        {favorites.length ? <div className="saved-grid">{favorites.map((item) => <SavedTrackCard key={item.id} item={item} onRemove={remove} />)}</div> : <div className="empty-result"><h2>Альбом пока пуст</h2><p>Загрузите свой аудиофайл или попросите Gemini подобрать музыку.</p><Link className="inline-link" href="/">Найти музыку</Link></div>}
      </div>
    </main>
  );
}
