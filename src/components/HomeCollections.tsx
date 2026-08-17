import type { User } from '@supabase/supabase-js';
import { useEffect, useState } from 'react';
import { Link } from 'wouter';
import { loadFavorites, removeFavorite, type SavedTrack } from '../lib/musicAccount';
import { SavedTrackCard } from './SavedTrackCard';
import { SearchHistory } from './SearchHistory';

export function HomeCollections({ user, refreshKey, onSearch }: { user: User | null; refreshKey: number; onSearch: (query: string) => void }) {
  const [favorites, setFavorites] = useState<SavedTrack[]>([]);
  useEffect(() => {
    if (!user) { setFavorites([]); return; }
    void loadFavorites().then(setFavorites).catch(() => undefined);
  }, [user, refreshKey]);
  const remove = async (item: SavedTrack) => { await removeFavorite(item.id, item.track); setFavorites((items) => items.filter((saved) => saved.id !== item.id)); };
  return <div className="home-collections">
    <SearchHistory user={user} refreshKey={refreshKey} onSearch={onSearch} />
    {user ? <Collection title="Личный альбом" kicker="ВАША МУЗЫКА" items={favorites.slice(0, 4)} empty="Добавляйте найденные песни в избранное." onRemove={remove} albumLink /> : <section className="signin-prompt"><div><span>ВАША МУЗЫКА</span><h2>Сохраните любимые треки</h2><p>Войдите, чтобы собрать личную коллекцию и открыть её на любом устройстве.</p></div><Link href="/login">Войти в аккаунт</Link></section>}
  </div>;
}

function Collection({ title, kicker, items, empty, onRemove, albumLink = false }: { title: string; kicker: string; items: SavedTrack[]; empty: string; onRemove?: (item: SavedTrack) => void; albumLink?: boolean }) {
  return <section><div className="section-title"><div><span>{kicker}</span><h2>{title}</h2></div>{albumLink ? <Link className="inline-link" href="/favorites">Открыть альбом →</Link> : <p>{items.length ? `${items.length} трека` : ''}</p>}</div>{items.length ? <div className="saved-grid">{items.map((item) => <SavedTrackCard key={item.id} item={item} onRemove={onRemove} />)}</div> : <div className="collection-empty">{empty}</div>}</section>;
}
