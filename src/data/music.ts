import type { Album, Artist, Track } from '../types/music';

export const tracks: Track[] = [
  {
    id: 'midnight-blossom',
    title: 'Midnight Blossom',
    artist: 'Nanamori',
    language: 'Японский',
    releaseDate: '18 апреля 2024',
    album: 'Petals After Dark',
    genre: 'Dream pop',
    artistInfo: 'Nanamori — независимый электронный артист из Токио. В музыке он соединяет воздушный вокал, синтезаторы и спокойные городские ритмы.',
    cover: 'cover-lavender',
    duration: '3:42',
  },
  {
    id: 'soft-static',
    title: 'Soft Static',
    artist: 'Nanamori',
    language: 'Английский',
    releaseDate: '2 февраля 2024',
    album: 'Petals After Dark',
    genre: 'Indie electronic',
    artistInfo: 'Nanamori — независимый электронный артист из Токио. Его музыка звучит как тёплые ночные прогулки и старые кассеты.',
    cover: 'cover-mint',
    duration: '4:08',
  },
  {
    id: 'apricot-sky',
    title: 'Apricot Sky',
    artist: 'Mira Sol',
    language: 'Испанский',
    releaseDate: '12 июля 2023',
    album: 'Slow Summer',
    genre: 'Bedroom pop',
    artistInfo: 'Mira Sol — певица и автор песен из Валенсии. Её камерный поп вдохновлён морем, летними вечерами и аналоговыми инструментами.',
    cover: 'cover-peach',
    duration: '3:18',
  },
];

export const artists: Artist[] = [
  { id: 'nanamori', name: 'Nanamori', description: 'Воздушная электроника из Токио', genre: 'Dream pop', image: 'cover-lavender' },
  { id: 'mira-sol', name: 'Mira Sol', description: 'Тёплый камерный поп из Валенсии', genre: 'Bedroom pop', image: 'cover-peach' },
];

export const albums: Album[] = [
  { id: 'petals-after-dark', title: 'Petals After Dark', artist: 'Nanamori', year: '2024', cover: 'cover-mint' },
  { id: 'slow-summer', title: 'Slow Summer', artist: 'Mira Sol', year: '2023', cover: 'cover-peach' },
];

const contains = (value: string, query: string) => value.toLocaleLowerCase().includes(query.toLocaleLowerCase());

export function findMusic(query: string) {
  const cleanQuery = query.trim();
  return {
    songs: tracks.filter((track) => contains(`${track.title} ${track.artist} ${track.album}`, cleanQuery)),
    artists: artists.filter((artist) => contains(`${artist.name} ${artist.genre}`, cleanQuery)),
    albums: albums.filter((album) => contains(`${album.title} ${album.artist}`, cleanQuery)),
  };
}

