import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { searchCatalog } from '../lib/musicCatalog';
import type { CatalogSearch } from '../types/catalog';
import type { SearchKind } from '../types/music';
import { Artwork } from './Artwork';
import { Icon } from './Icons';
import { PreviewButton } from './PreviewButton';

interface Props { query: string; kind: SearchKind; onKindChange: (kind: SearchKind) => void; }
const labels: Array<{ kind: SearchKind; label: string }> = [{ kind: 'all', label: 'Всё' }, { kind: 'song', label: 'Песня' }, { kind: 'artist', label: 'Артист' }, { kind: 'album', label: 'Альбом' }];

export function SearchResults({ query, kind, onKindChange }: Props) {
  const [, navigate] = useLocation();
  const [results, setResults] = useState<CatalogSearch | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true; setResults(null); setError('');
    void searchCatalog(query).then((data) => active && setResults(data)).catch(() => active && setError('Поиск временно недоступен. Попробуйте ещё раз.'));
    return () => { active = false; };
  }, [query]);
  if (error) return <div className="empty-result"><h2>Не удалось выполнить поиск</h2><p>{error}</p></div>;
  if (!results) return <SearchLoading />;
  const count = results.songs.length + results.artists.length + results.albums.length;
  const matchingKinds = [results.songs.length, results.artists.length, results.albums.length].filter(Boolean).length;
  return <section className="search-results result-enter" aria-live="polite">
    {matchingKinds > 1 && <div className="filter-row"><span>Искать как:</span>{labels.map((item) => <button key={item.kind} className={kind === item.kind ? 'active' : ''} onClick={() => onKindChange(item.kind)}>{item.label}</button>)}</div>}
    {!count ? <EmptyResult query={query} /> : <><div className="results-heading"><h2>Результаты для «{query}»</h2><span>{count} найдено</span></div><div className="result-grid">
      {(kind === 'all' || kind === 'song') && results.songs.map((song) => <ResultCard key={song.id} id={song.id} image={song.cover} label={`Песня · ${song.duration}`} title={song.title} subtitle={song.artist} previewUrl={song.previewUrl} sourceUrl={song.sourceUrl} onOpen={() => navigate(`/track/${song.id}`)} />)}
      {(kind === 'all' || kind === 'artist') && results.artists.map((artist) => <ResultCard key={artist.id} label="Артист" title={artist.name} subtitle={[artist.country, ...artist.genres].filter(Boolean).join(' · ')} onOpen={() => navigate(`/artist/${artist.id}`)} />)}
      {(kind === 'all' || kind === 'album') && results.albums.map((album) => <ResultCard key={album.id} image={album.cover} label={`Альбом · ${album.year}`} title={album.title} subtitle={album.artist} onOpen={() => navigate(`/album/${album.id}`)} />)}
    </div></>}
  </section>;
}

function ResultCard({ id, image, label, title, subtitle, previewUrl, sourceUrl, onOpen }: { id?: string; image?: string; label: string; title: string; subtitle: string; previewUrl?: string; sourceUrl?: string; onOpen?: () => void }) {
  return <article className="mini-card"><Artwork src={image} alt="" /><div><small>{label}</small><h3>{title}</h3><p>{subtitle}</p>{previewUrl && <div className="result-preview"><PreviewButton id={id ?? title} url={previewUrl} title={title} artist={subtitle} cover={image} />{sourceUrl && <a href={sourceUrl} target="_blank" rel="noreferrer">Courtesy of iTunes</a>}</div>}</div>{onOpen && <button onClick={onOpen} aria-label={`Открыть ${title}`}><Icon name="arrow" size={18} /></button>}</article>;
}
function SearchLoading() { return <div className="search-loading"><span /><span /><span /><p>Ищем в музыкальном каталоге…</p></div>; }
function EmptyResult({ query }: { query: string }) { return <div className="empty-result"><div><Icon name="search" size={26} /></div><h2>Ничего не нашли</h2><p>По запросу «{query}» совпадений нет. Проверьте написание или попробуйте другое название.</p></div>; }
