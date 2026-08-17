import { useEffect, useState } from 'react';
import { Link } from 'wouter';
import { SiteHeader } from '../components/SiteHeader';
import { useSession } from '../hooks/useSession';
import { loadFavorites } from '../lib/musicAccount';

export function ProfilePage() {
  const { user, loading } = useSession();
  const [favoritesCount, setFavoritesCount] = useState(0);
  const [message, setMessage] = useState('');
  useEffect(() => { if (user) void loadFavorites().then((items) => setFavoritesCount(items.length)).catch(() => setMessage('Не удалось загрузить избранное. Примените миграцию базы.')); }, [user]);
  if (loading) return <main className="page-shell"><div className="page-loading">Загружаем профиль…</div></main>;
  if (!user) return <main className="page-shell"><SiteHeader user={null} /><section className="empty-result not-found"><h1>Сначала войдите</h1><p><Link href="/login">Перейти на страницу входа</Link></p></section></main>;
  const username = String(user.user_metadata.username ?? user.email?.split('@')[0] ?? 'Слушатель');
  return (
    <main className="page-shell">
      <SiteHeader user={user} />
      <div className="profile-shell">
        <section className="profile-heading result-enter"><div className="profile-avatar">{username[0].toUpperCase()}</div><div><span>Личный кабинет</span><h1>{username}</h1><p>{user.email}</p></div></section>
        {message && <p className="form-message">{message}</p>}
        <Link className="personal-album-card" href="/favorites"><div className="personal-album-card__art">♡</div><div><span>ЛИЧНАЯ КОЛЛЕКЦИЯ</span><h2>Понравившиеся песни</h2><p>{favoritesCount} сохранено · видно только вам</p></div><strong>Открыть →</strong></Link>
      </div>
    </main>
  );
}
