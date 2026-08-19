import type { ListeningHistoryItem } from '../lib/listeningHistory';
import { MusicCover } from './MusicCover';
import { useAudioPlayer } from './AudioPlayer';

export function ListeningTrackCard({ item }: { item: ListeningHistoryItem }) {
  const { current, playing, toggle } = useAudioPlayer();
  const playable = Boolean(item.track.previewUrl || item.track.offlineAudioId);
  const isPlaying = current?.id === item.track.id && playing;
  const date = new Intl.DateTimeFormat('ru', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(item.playedAt));

  return (
    <article className="saved-track result-enter">
      <button className="saved-track__play" disabled={!playable} onClick={() => toggle(item.track)}>
        <MusicCover variant={item.track.cover ?? ''} />
        <div><h3>{item.track.title}</h3><p>{item.track.artist} · {date}</p></div>
        {playable && <span>{isPlaying ? '❚❚' : '▶'}</span>}
      </button>
    </article>
  );
}
