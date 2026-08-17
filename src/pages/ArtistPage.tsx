import { useEffect, useState } from 'react';
import { useRoute } from 'wouter';
import { AlbumGrid } from '../components/AlbumGrid';
import { Artwork } from '../components/Artwork';
import { BackButton } from '../components/BackButton';
import { CatalogTrackCard } from '../components/CatalogTrackCard';
import { SiteHeader } from '../components/SiteHeader';
import { useSession } from '../hooks/useSession';
import { loadArtist } from '../lib/musicCatalog';
import type { ArtistResponse } from '../types/catalog';

export function ArtistPage() {
  const { user } = useSession();
  const [, params] = useRoute('/artist/:id');
  const [data, setData] = useState<ArtistResponse | null>(null);
  const [error, setError] = useState('');
  useEffect(() => { if (params?.id) void loadArtist(params.id).then(setData).catch(() => setError('Не удалось загрузить страницу артиста.')); }, [params?.id]);
  return <main className="page-shell"><SiteHeader user={user} /><div className="catalog-page">
    <BackButton />
    {error ? <div className="empty-result"><h2>{error}</h2></div> : !data ? <div className="page-loading">Собираем информацию об артисте…</div> : <>
      <section className="artist-hero result-enter"><div className="artist-photo"><Artwork src={data.artist.image} alt={data.artist.name} large /></div><div><span>АРТИСТ</span><h1>{data.artist.name}</h1><div className="artist-facts"><b>{data.artist.country}</b><b>{data.artist.years}</b>{data.artist.genres.map((genre) => <b key={genre}>{genre}</b>)}</div><p>{data.artist.biography}</p>{data.artist.image && <small>Биография и фото: Wikimedia</small>}</div></section>
      <section className="catalog-section"><div className="section-title"><div><span>ПЕСНИ АРТИСТА</span><h2>Треки</h2></div><p>{data.songs.length} найдено</p></div><div className="catalog-track-list">{data.songs.map((song) => <CatalogTrackCard key={song.id} song={song} user={user} />)}</div></section>
      <section className="catalog-section"><div className="section-title"><div><span>ДИСКОГРАФИЯ</span><h2>Альбомы</h2></div></div><AlbumGrid albums={data.albums} /></section>
    </>}
  </div></main>;
}
