import type { Track } from '../types/music';
import { Icon } from './Icons';
import { MusicCover } from './MusicCover';

interface TrackDetailsProps {
  track: Track;
  recognized?: boolean;
  onFavorite?: () => void;
  favoriteMessage?: string;
}

export function TrackDetails({ track, recognized = false, onFavorite, favoriteMessage }: TrackDetailsProps) {
  return (
    <article className="track-details result-enter">
      <div className="track-details__visual">
        <MusicCover variant={track.cover} size="large" />
        <div className="match-badge"><span /> {recognized ? 'Совпадение 96%' : 'Популярный результат'}</div>
      </div>
      <div className="track-details__content">
        <div className="eyebrow"><Icon name="sparkle" size={15} /> {recognized ? 'Мы нашли этот трек' : 'Возможно, вы искали'}</div>
        <h2>{track.title}</h2>
        <p className="track-artist">{track.artist}</p>
        {recognized && <div className="track-actions"><button className="primary-button" onClick={onFavorite}>♡ Добавить в понравившиеся</button>{favoriteMessage && <span>{favoriteMessage}</span>}</div>}
        <div className="track-meta">
          <span><Icon name="globe" size={17} /><small>Язык</small>{track.language}</span>
          <span><Icon name="calendar" size={17} /><small>Релиз</small>{track.releaseDate}</span>
          <span><Icon name="disc" size={17} /><small>Альбом</small>{track.album}</span>
          <span><Icon name="music" size={17} /><small>Жанр</small>{track.genre}</span>
        </div>
        <div className="artist-note">
          <div className="artist-note__avatar">N</div>
          <div><strong>Об артисте</strong><p>{track.artistInfo}</p></div>
        </div>
      </div>
    </article>
  );
}
