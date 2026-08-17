import { useEffect, useState } from 'react';
import { useRoute } from 'wouter';
import { Artwork } from '../components/Artwork';
import { BackButton } from '../components/BackButton';
import { SiteHeader } from '../components/SiteHeader';
import { useSession } from '../hooks/useSession';
import { loadAlbum } from '../lib/musicCatalog';
import type { AlbumResponse } from '../types/catalog';

export function AlbumPage() {
  const { user } = useSession();
  const [, params] = useRoute('/album/:id');
  const [data, setData] = useState<AlbumResponse | null>(null);
  const [error, setError] = useState('');
  useEffect(() => { if (params?.id) void loadAlbum(params.id).then(setData).catch(() => setError('Не удалось загрузить альбом.')); }, [params?.id]);
  return <main className="page-shell"><SiteHeader user={user} /><div className="catalog-page">
    <BackButton />
    {error ? <div className="empty-result"><h2>{error}</h2></div> : !data ? <div className="page-loading">Загружаем альбом и список песен…</div> : <>
      <section className="album-hero result-enter"><Artwork src={data.album.cover} alt={`Обложка ${data.album.title}`} large /><div><span>{data.album.type || 'АЛЬБОМ'}</span><h1>{data.album.title}</h1><h2>{data.album.artist}</h2><div className="artist-facts"><b>{data.album.year || 'Год не указан'}</b><b>{data.album.genre}</b><b>{data.album.duration}</b></div></div></section>
      <section className="catalog-section"><div className="section-title"><div><span>ТРЕКЛИСТ</span><h2>Все песни</h2></div><p>{data.tracks.length} треков</p></div><ol className="album-tracks">{data.tracks.map((track) => <li key={`${track.id}-${track.position}`}><span>{track.position}</span><strong>{track.title}</strong><time>{track.duration}</time></li>)}</ol></section>
    </>}
  </div></main>;
}
