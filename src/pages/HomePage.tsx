import { useState } from 'react';
import { AiMusicDialog } from '../components/AiMusicDialog';
import { AiRecommendationResults } from '../components/AiRecommendationResults';
import { HomeCollections } from '../components/HomeCollections';
import { SearchBar } from '../components/SearchBar';
import { SearchResults } from '../components/SearchResults';
import { SiteHeader } from '../components/SiteHeader';
import { useSession } from '../hooks/useSession';
import { saveSearchQuery } from '../lib/searchHistory';
import type { CatalogSong } from '../types/catalog';
import type { SearchKind } from '../types/music';

export function HomePage() {
  const { user } = useSession();
  const [query, setQuery] = useState('');
  const [submittedQuery, setSubmittedQuery] = useState('');
  const [kind, setKind] = useState<SearchKind>('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [aiDescription, setAiDescription] = useState('');
  const [aiSongs, setAiSongs] = useState<CatalogSong[]>([]);
  const [refreshKey, setRefreshKey] = useState(0);

  const runSearch = (nextQuery: string) => {
    const cleanQuery = nextQuery.trim();
    if (!cleanQuery) return;
    setQuery(cleanQuery); setSubmittedQuery(cleanQuery); setKind('all'); setAiSongs([]);
    if (user) void saveSearchQuery(user, cleanQuery).then(() => setRefreshKey((key) => key + 1)).catch(() => undefined);
  };
  const completeAiSearch = (description: string, songs: CatalogSong[]) => {
    setDialogOpen(false); setSubmittedQuery(''); setAiDescription(description); setAiSongs(songs);
  };

  return (
    <main className="page-shell">
      <SiteHeader user={user} />
      <section className="hero" id="top">
        <div className="hero__glow hero__glow--one" /><div className="hero__glow hero__glow--two" />
        <h1>Найдите музыку <em>для себя</em></h1>
        <SearchBar value={query} onChange={setQuery} onSearch={() => runSearch(query)} onAskAi={() => setDialogOpen(true)} />
      </section>
      <div className="content-shell">
        {submittedQuery && <SearchResults query={submittedQuery} kind={kind} onKindChange={setKind} />}
        {aiSongs.length > 0 && <AiRecommendationResults description={aiDescription} songs={aiSongs} />}
        {!submittedQuery && !aiSongs.length && <HomeCollections user={user} refreshKey={refreshKey} onSearch={runSearch} />}
      </div>
      <footer><span>Sona · 2026</span><p>Музыка ближе, чем кажется</p></footer>
      {dialogOpen && <AiMusicDialog onClose={() => setDialogOpen(false)} onComplete={completeAiSearch} />}
    </main>
  );
}
