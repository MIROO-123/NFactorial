import type { User } from '@supabase/supabase-js';
import { useEffect, useState } from 'react';
import { clearSearchHistory, loadSearchHistory, type SearchHistoryItem } from '../lib/searchHistory';

interface Props {
  user: User | null;
  refreshKey: number;
  onSearch: (query: string) => void;
}

export function SearchHistory({ user, refreshKey, onSearch }: Props) {
  const [items, setItems] = useState<SearchHistoryItem[]>([]);

  useEffect(() => {
    if (!user) { setItems([]); return; }
    void loadSearchHistory().then(setItems).catch(() => undefined);
  }, [user, refreshKey]);

  const clear = async () => {
    await clearSearchHistory();
    setItems([]);
  };

  if (!user || !items.length) return null;
  return <section className="search-history"><div className="section-title"><div><span>НЕДАВНЕЕ</span><h2>История поиска</h2></div><button onClick={() => void clear()}>Очистить</button></div><div className="search-history__items">{items.map((item) => <button key={item.id} onClick={() => onSearch(item.query)}><span>↗</span>{item.query}</button>)}</div></section>;
}
