import { useAudioPlayer } from './AudioPlayer';

interface Props { id: string; url?: string; title?: string; artist?: string; cover?: string; }

export function PreviewButton({ id, url, title = 'Аудиопревью', artist = '', cover }: Props) {
  const { current, playing, toggle } = useAudioPlayer();
  const isPlaying = current?.id === id && playing;
  return <button className="preview-button" disabled={!url} onClick={() => toggle({ id, title, artist, cover, previewUrl: url })}>{isPlaying ? '❚❚ Пауза' : '▶ Слушать'}</button>;
}
