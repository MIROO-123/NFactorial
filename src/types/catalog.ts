export interface CatalogSong { id: string; title: string; artist: string; duration: string; album: string; cover: string; previewUrl?: string; sourceUrl?: string; }
export interface SongSuggestion { title: string; artist: string; }
export interface CatalogArtist { id: string; name: string; country: string; description: string; genres: string[]; }
export interface CatalogAlbum { id: string; title: string; artist: string; year: string; type: string; cover: string; }
export interface CatalogSearch { songs: CatalogSong[]; artists: CatalogArtist[]; albums: CatalogAlbum[]; }
export interface ArtistDetails extends CatalogArtist { years: string; biography: string; image: string; }
export interface ArtistResponse { artist: ArtistDetails; songs: CatalogSong[]; albums: CatalogAlbum[]; }
export interface AlbumTrack { id: string; position: number; title: string; duration: string; }
export interface AlbumDetails extends CatalogAlbum { genre: string; duration: string; }
export interface AlbumResponse { album: AlbumDetails; tracks: AlbumTrack[]; }
export interface TrackResponse { track: CatalogSong & { artistId: string; language: string; releaseDate: string; genre: string }; }
