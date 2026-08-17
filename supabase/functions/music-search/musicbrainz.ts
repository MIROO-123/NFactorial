import type { MbArtist, MbRecording, MbRelease, MbReleaseGroup, SearchResponse } from './types.ts';

const base = 'https://musicbrainz.org/ws/2';
const headers = { Accept: 'application/json', 'User-Agent': 'Sona/1.0 (educational music discovery app)' };
const pause = () => new Promise((resolve) => setTimeout(resolve, 1050));

async function get<T>(path: string): Promise<T> {
  const response = await fetch(`${base}${path}`, { headers });
  if (!response.ok) throw new Error(`MusicBrainz ${response.status}`);
  return response.json() as Promise<T>;
}

export const cover = (id: string) => `https://coverartarchive.org/release-group/${id}/front-500`;
export const credits = (items?: Array<{ name: string }>) => items?.map((item) => item.name).join('') || 'Неизвестный артист';
export const genres = (item: { genres?: Array<{ name: string }>; tags?: Array<{ name: string; count?: number }> }) =>
  (item.genres?.length ? item.genres : item.tags?.filter((tag) => (tag.count ?? 0) > 0) ?? []).slice(0, 4).map((tag) => tag.name);

export async function searchAll(query: string) {
  const encoded = encodeURIComponent(query);
  const artists = await get<SearchResponse>(`/artist/?query=${encoded}&fmt=json&limit=6`); await pause();
  const recordings = await get<SearchResponse>(`/recording/?query=${encoded}&fmt=json&limit=8`); await pause();
  const albums = await get<SearchResponse>(`/release-group/?query=${encoded}&fmt=json&limit=8`);
  return { artists: artists.artists ?? [], recordings: recordings.recordings ?? [], albums: albums['release-groups'] ?? [] };
}

export async function getArtist(id: string) {
  const artist = await get<MbArtist>(`/artist/${id}?inc=genres+tags&fmt=json`); await pause();
  const songs = await get<SearchResponse>(`/recording/?query=arid:${id}&fmt=json&limit=12`); await pause();
  const albums = await get<SearchResponse>(`/release-group/?artist=${id}&type=album|ep&fmt=json&limit=20`);
  return { artist, songs: songs.recordings ?? [], albums: albums['release-groups'] ?? [] };
}

export async function getAlbum(id: string) {
  const group = await get<MbReleaseGroup>(`/release-group/${id}?inc=releases+genres+tags+artist-credits&fmt=json`);
  const release = group.releases?.find((item) => item.status === 'Official') ?? group.releases?.[0];
  if (!release) return { group, release: null };
  await pause();
  return { group, release: await get<MbRelease>(`/release/${release.id}?inc=recordings+artist-credits+release-groups&fmt=json`) };
}

export const getTrack = (id: string) => get<MbRecording>(`/recording/${id}?inc=artist-credits+releases+release-groups+genres+tags+work-rels&fmt=json`);

export async function wikiSummary(name: string) {
  const url = `https://ru.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(name.replaceAll(' ', '_'))}`;
  const response = await fetch(url, { headers: { Accept: 'application/json', 'Api-User-Agent': headers['User-Agent'] } });
  if (!response.ok) return null;
  const data = await response.json() as { extract?: string; thumbnail?: { source?: string } };
  return { biography: data.extract ?? '', image: data.thumbnail?.source ?? '' };
}
