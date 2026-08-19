import { useEffect, useState } from 'react';
import { Link, useRoute } from 'wouter';
import { AddToPlaylistButton } from '../components/AddToPlaylistButton';
import { Artwork } from '../components/Artwork';
import { BackButton } from '../components/BackButton';
import { PreviewButton } from '../components/PreviewButton';
import { SimilarTracks } from '../components/SimilarTracks';
import { SiteHeader } from '../components/SiteHeader';
import { useSession } from '../hooks/useSession';
import { addFavorite, downloadTrackInfo } from '../lib/musicAccount';
import { loadTrack } from '../lib/musicCatalog';
import type { TrackResponse } from '../types/catalog';
import type { Track } from '../types/music';

const languageNames: Record<string, string> = {
  eng: 'Английский', jpn: 'Японский', rus: 'Русский', spa: 'Испанский',
  fra: 'Французский', deu: 'Немецкий', kor: 'Корейский',
};

function toTrack(data: TrackResponse): Track {
  return {
    ...data.track,
    language: languageNames[data.track.language] ?? data.track.language ?? 'Не указан',
    artistInfo: 'Информация получена из открытого музыкального каталога MusicBrainz.',
  };
}

export function TrackPage() {
  const { user } = useSession();
  const [, params] = useRoute('/track/:id');
  const [data, setData] = useState<TrackResponse | null>(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!params?.id) return;
    setData(null); setMessage('');
    void loadTrack(params.id).then(setData).catch(() => setMessage('Не удалось загрузить песню.'));
  }, [params?.id]);

  const favorite = async (track: Track) => {
    if (!user) { setMessage('Войдите, чтобы сохранить песню.'); return; }
    try { await addFavorite(user, track); setMessage('Добавлено в понравившиеся ✓'); }
    catch { setMessage('Не удалось сохранить песню.'); }
  };

  const track = data ? toTrack(data) : null;
  const artistId = data?.track.artistId;

  return <main className="page-shell"><SiteHeader user={user} /><div className="catalog-page"><BackButton />
    {!track ? <div className="page-loading">{message || 'Загружаем информацию о песне…'}</div> : <>
      <article className="track-page-card result-enter">
        <Artwork src={track.cover} alt={`Обложка ${track.title}`} large />
        <div><span>ПЕСНЯ</span><h1>{track.title}</h1>
          <h2>{artistId ? <Link href={`/artist/${artistId}`}>{track.artist}</Link> : track.artist}</h2>
          <dl><div><dt>Альбом</dt><dd>{track.album}</dd></div><div><dt>Дата выпуска</dt><dd>{track.releaseDate}</dd></div><div><dt>Язык</dt><dd>{track.language}</dd></div><div><dt>Жанр</dt><dd>{track.genre}</dd></div><div><dt>Длительность</dt><dd>{track.duration}</dd></div></dl>
          <div className="track-page-actions"><PreviewButton id={track.id} url={track.previewUrl} title={track.title} artist={track.artist} cover={track.cover} /><button onClick={() => void favorite(track)}>♡ В избранное</button><AddToPlaylistButton user={user} track={track} /><button onClick={() => downloadTrackInfo(track)}>↓ Скачать данные</button></div>
          {track.previewUrl && track.sourceUrl && <a className="itunes-credit" href={track.sourceUrl} target="_blank" rel="noreferrer">Preview provided courtesy of iTunes</a>}
          {message && <p>{message}</p>}
        </div>
      </article>
      <SimilarTracks track={track} user={user} />
    </>}
  </div></main>;
}
