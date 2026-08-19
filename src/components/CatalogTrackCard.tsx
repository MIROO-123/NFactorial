import { useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { addFavorite, downloadTrackInfo } from '../lib/musicAccount';
import type { CatalogSong } from '../types/catalog';
import type { Track } from '../types/music';
import { AddToPlaylistButton } from './AddToPlaylistButton';
import { Artwork } from './Artwork';
import { PreviewButton } from './PreviewButton';

const asTrack = (song: CatalogSong): Track => ({
  id: song.id, title: song.title, artist: song.artist,
  language: 'Не указан', releaseDate: 'Не указана',
  album: song.album || 'Не указан', genre: 'Не указан', artistInfo: '',
  cover: song.cover, duration: song.duration,
  previewUrl: song.previewUrl, sourceUrl: song.sourceUrl,
});

export function CatalogTrackCard({ song, user }: { song: CatalogSong; user: User | null }) {
  const [message, setMessage] = useState('');
  const track = asTrack(song);

  const favorite = async () => {
    if (!user) { setMessage('Нужен вход'); return; }
    try { await addFavorite(user, track); setMessage('Сохранено ✓'); }
    catch { setMessage('Не удалось сохранить'); }
  };

  return <article className="catalog-track">
    <Artwork src={song.cover} alt="" />
    <div className="catalog-track__name"><h3>{song.title}</h3><p>{song.album || song.artist} · {song.duration}</p></div>
    <div className="catalog-track__actions">
      <PreviewButton id={song.id} url={song.previewUrl} title={song.title} artist={song.artist} cover={song.cover} />
      <button onClick={() => void favorite()}>♡ В избранное</button>
      <AddToPlaylistButton user={user} track={track} />
      <button onClick={() => downloadTrackInfo(track)}>↓ Скачать данные</button>
      {song.previewUrl && song.sourceUrl && <a href={song.sourceUrl} target="_blank" rel="noreferrer">Courtesy of iTunes</a>}
    </div>
    {message && <small className="catalog-track__message">{message}</small>}
  </article>;
}
