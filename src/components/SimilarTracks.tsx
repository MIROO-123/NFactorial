import { useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { searchCatalog } from '../lib/musicCatalog';
import type { CatalogSong } from '../types/catalog';
import type { Track } from '../types/music';
import { CatalogTrackCard } from './CatalogTrackCard';

export function SimilarTracks({ track, user }: { track: Track; user: User | null }) {
  const [songs, setSongs] = useState<CatalogSong[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const genre = track.genre === 'Не указан' ? '' : track.genre;
    void searchCatalog(`${track.artist} ${genre}`.trim())
      .then((result) => setSongs(result.songs.filter((song) => song.id !== track.id && song.title !== track.title).slice(0, 6)))
      .catch(() => setSongs([]))
      .finally(() => setLoading(false));
  }, [track.artist, track.genre, track.id, track.title]);

  return (
    <section className="catalog-section similar-section">
      <span className="section-kicker">РЕКОМЕНДАЦИИ</span>
      <h2>Похожая музыка</h2>
      {loading && <div className="collection-empty">Подбираем похожие песни…</div>}
      {!loading && songs.length > 0 && <div className="catalog-track-list">
        {songs.map((song) => <CatalogTrackCard key={song.id} song={song} user={user} />)}
      </div>}
      {!loading && !songs.length && <div className="collection-empty">Пока не нашли похожие песни.</div>}
    </section>
  );
}
