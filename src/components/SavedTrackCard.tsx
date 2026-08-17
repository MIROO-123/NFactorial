import type { SavedTrack } from '../lib/musicAccount';
import { downloadTrackInfo } from '../lib/musicAccount';
import { MusicCover } from './MusicCover';
import { useAudioPlayer } from './AudioPlayer';

interface Props { item: SavedTrack; onRemove?: (item: SavedTrack) => void; }

export function SavedTrackCard({ item, onRemove }: Props) {
  const { current, playing, toggle } = useAudioPlayer();
  const playable = Boolean(item.track.previewUrl || item.track.offlineAudioId);
  const isPlaying = current?.id === item.track.id && playing;
  return (
    <article className="saved-track result-enter">
      <button className="saved-track__play" disabled={!playable} onClick={() => toggle(item.track)} aria-label={`Слушать ${item.track.title}`}>
        <MusicCover variant={item.track.cover} />
        <div><h3>{item.track.title}</h3><p>{playable ? item.track.artist : `${item.track.artist} · превью недоступно`}</p></div>
        {playable && <span>{isPlaying ? '❚❚' : '▶'}</span>}
      </button>
      <div className="saved-track__actions">
        <button onClick={() => downloadTrackInfo(item.track)}>Скачать</button>
        {onRemove && <button className="danger-button" onClick={() => onRemove(item)}>Удалить</button>}
      </div>
    </article>
  );
}
