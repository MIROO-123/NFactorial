import { useEffect, useState } from 'react';
import { Link } from 'wouter';
import { ListeningTrackCard } from '../components/ListeningTrackCard';
import { SiteHeader } from '../components/SiteHeader';
import { useSession } from '../hooks/useSession';
import { clearListeningHistory, loadListeningHistory, type ListeningHistoryItem } from '../lib/listeningHistory';

export function HistoryPage() {
  const { user, loading } = useSession();
  const [items, setItems] = useState<ListeningHistoryItem[]>([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (user) void loadListeningHistory().then(setItems).catch(() => setMessage('Не удалось загрузить историю. Примените миграцию базы.'));
  }, [user]);

  const clear = async () => {
    await clearListeningHistory();
    setItems([]);
  };

  if (loading) return <main className="page-shell"><div className="page-loading">Загружаем историю…</div></main>;
  if (!user) return <main className="page-shell"><SiteHeader user={null} /><section className="empty-result not-found"><h1>Сначала войдите</h1><Link href="/login">Перейти ко входу</Link></section></main>;

  return <main className="page-shell"><SiteHeader user={user} /><div className="profile-shell">
    <section className="collection-heading collection-heading--actions"><div><span>НЕДАВНО</span><h1>История прослушиваний</h1><p>Треки появляются здесь после запуска аудио.</p></div>{items.length > 0 && <button className="danger-button" onClick={() => void clear()}>Очистить</button>}</section>
    {message && <p className="form-message">{message}</p>}
    {items.length ? <div className="saved-grid">{items.map((item) => <ListeningTrackCard key={item.id} item={item} />)}</div> : !message && <div className="collection-empty">Послушайте песню — она появится здесь.</div>}
  </div></main>;
}
