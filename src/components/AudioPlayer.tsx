import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { getTrackAudioUrl } from '../lib/userMusic';
import { recordListening } from '../lib/listeningHistory';

export interface PlayableTrack {
  id: string;
  title: string;
  artist: string;
  cover?: string;
  previewUrl?: string;
  offlineAudioId?: string;
  storagePath?: string;
}

interface PlayerState {
  current: PlayableTrack | null;
  playing: boolean;
  toggle: (track: PlayableTrack) => void;
}

const PlayerContext = createContext<PlayerState | null>(null);

export function AudioPlayerProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement>(new Audio());
  const objectUrlRef = useRef('');
  const [current, setCurrent] = useState<PlayableTrack | null>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    const stop = () => setPlaying(false);
    const start = () => setPlaying(true);
    audio.addEventListener('ended', stop);
    audio.addEventListener('pause', stop);
    audio.addEventListener('play', start);
    return () => { audio.pause(); if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current); audio.removeEventListener('ended', stop); audio.removeEventListener('pause', stop); audio.removeEventListener('play', start); };
  }, []);

  const toggle = (track: PlayableTrack) => {
    if (!track.previewUrl && !track.offlineAudioId) return;
    const audio = audioRef.current;
    if (current?.id === track.id) {
      if (audio.paused) void audio.play().then(() => recordListening(track)).catch(() => setPlaying(false));
      else audio.pause();
      return;
    }
    void getTrackAudioUrl(track).then((url) => {
      if (!url) return;
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = url.startsWith('blob:') ? url : '';
      audio.src = url;
      setCurrent(track);
      void audio.play().then(() => recordListening(track)).catch(() => setPlaying(false));
    }).catch(() => setPlaying(false));
  };

  return (
    <PlayerContext.Provider value={{ current, playing, toggle }}>
      {children}
      {current && <div className="global-player"><div className="global-player__cover">{current.cover ? <img src={current.cover} alt="" /> : '♪'}</div><div><strong>{current.title}</strong><span>{current.artist}</span></div><button onClick={() => toggle(current)}>{playing ? '❚❚ Пауза' : '▶ Продолжить'}</button></div>}
    </PlayerContext.Provider>
  );
}

export function useAudioPlayer() {
  const player = useContext(PlayerContext);
  if (!player) throw new Error('useAudioPlayer must be used inside AudioPlayerProvider');
  return player;
}
