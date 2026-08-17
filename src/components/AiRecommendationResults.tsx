import { useLocation } from 'wouter';
import type { CatalogSong } from '../types/catalog';
import { Artwork } from './Artwork';
import { Icon } from './Icons';
import { PreviewButton } from './PreviewButton';

interface Props {
  description: string;
  songs: CatalogSong[];
}

export function AiRecommendationResults({ description, songs }: Props) {
  const [, navigate] = useLocation();
  return (
    <section className="search-results result-enter" aria-live="polite">
      <div className="results-heading ai-results-heading">
        <div><span>ПОДБОРКА GEMINI</span><h2>Музыка для «{description}»</h2></div>
        <strong>{songs.length} песен</strong>
      </div>
      <div className="result-grid">
        {songs.map((song) => (
          <article className="mini-card" key={song.id}>
            <Artwork src={song.cover} alt="" />
            <div><small>Песня · {song.duration}</small><h3>{song.title}</h3><p>{song.artist}</p>
              {song.previewUrl && <div className="result-preview"><PreviewButton id={song.id} url={song.previewUrl} title={song.title} artist={song.artist} cover={song.cover} />{song.sourceUrl && <a href={song.sourceUrl} target="_blank" rel="noreferrer">Courtesy of iTunes</a>}</div>}
            </div>
            <button onClick={() => navigate(`/track/${song.id}`)} aria-label={`Открыть ${song.title}`}><Icon name="arrow" size={18} /></button>
          </article>
        ))}
      </div>
    </section>
  );
}
