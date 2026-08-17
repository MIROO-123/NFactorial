import { useLocation } from 'wouter';
import type { CatalogAlbum } from '../types/catalog';
import { Artwork } from './Artwork';

export function AlbumGrid({ albums }: { albums: CatalogAlbum[] }) {
  const [, navigate] = useLocation();
  return <div className="album-grid">{albums.map((album) => <button className="album-card result-enter" key={album.id} onClick={() => navigate(`/album/${album.id}`)}><Artwork src={album.cover} alt={`Обложка ${album.title}`} large /><span>{album.year || album.type}</span><h3>{album.title}</h3><p>{album.artist}</p></button>)}</div>;
}

