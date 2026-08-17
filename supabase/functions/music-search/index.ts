import { cover, credits, genres, getAlbum, getArtist, getTrack, searchAll, wikiSummary } from './musicbrainz.ts';
import { appleArtwork, lookupApple, lookupAppleArtist, searchApple, type AppleTrack } from './apple.ts';

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' };
const json = (body: object, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=300' } });
const duration = (milliseconds?: number) => milliseconds ? `${Math.floor(milliseconds / 60000)}:${String(Math.round((milliseconds % 60000) / 1000)).padStart(2, '0')}` : '—';
const appleSong = (item: AppleTrack) => ({ id: `apple-${item.trackId}`, title: item.trackName, artist: item.artistName, artistId: `apple-${item.artistId}`, duration: duration(item.trackTimeMillis), album: item.collectionName ?? '', cover: appleArtwork(item.artworkUrl100), previewUrl: item.previewUrl ?? '', sourceUrl: item.trackViewUrl ?? '', releaseDate: item.releaseDate?.slice(0, 10) ?? 'Не указана', genre: item.primaryGenreName ?? 'Не указан', language: '' });
const key = (title: string, artist: string) => `${title} ${artist}`.toLocaleLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
interface Recommendation { title: string; artist: string; }
const isRecommendation = (item: unknown): item is Recommendation => {
  if (!item || typeof item !== 'object') return false;
  const value = item as Record<string, unknown>;
  return typeof value.title === 'string' && typeof value.artist === 'string';
};

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (request.method !== 'POST') return json({ error: 'Используйте POST-запрос.' }, 405);
  try {
    const body = await request.json() as { action?: string; query?: string; id?: string; items?: unknown };
    if (body.action === 'recommend') {
      const items = Array.isArray(body.items) ? body.items.filter(isRecommendation).slice(0, 6) : [];
      if (!items.length) return json({ error: 'Gemini не предложил песни.' }, 400);
      const found = await Promise.all(items.map(async (suggestion) => {
        const tracks = await searchApple(`${suggestion.artist} ${suggestion.title}`);
        return tracks.find((item) => key(item.trackName, item.artistName) === key(suggestion.title, suggestion.artist)) ?? tracks[0];
      }));
      return json({ songs: found.filter((item): item is AppleTrack => Boolean(item)).map(appleSong) });
    }
    if (body.action === 'search' && body.query?.trim()) {
      const query = body.query.trim().slice(0, 100);
      const [found, appleTracks] = await Promise.all([searchAll(query), searchApple(query)]);
      const songs = new Map<string, ReturnType<typeof appleSong>>();
      appleTracks.forEach((item) => songs.set(key(item.trackName, item.artistName), appleSong(item)));
      found.recordings.forEach((item) => {
        const artist = credits(item['artist-credit']); const songKey = key(item.title, artist);
        if (!songs.has(songKey)) songs.set(songKey, { id: item.id, title: item.title, artist, artistId: item['artist-credit']?.[0]?.artist?.id ?? '', duration: duration(item.length), album: item.releases?.[0]?.title ?? '', cover: item.releases?.[0]?.['release-group']?.id ? cover(item.releases[0]['release-group']!.id) : '', previewUrl: '', sourceUrl: '', releaseDate: item.releases?.[0]?.date ?? 'Не указана', genre: 'Не указан', language: '' });
      });
      return json({
        songs: [...songs.values()].slice(0, 24),
        artists: found.artists.map((item) => ({ id: item.id, name: item.name, country: item.area?.name ?? item.country ?? '', description: item.disambiguation ?? '', genres: genres(item) })),
        albums: found.albums.map((item) => ({ id: item.id, title: item.title, artist: credits(item['artist-credit']), year: item['first-release-date']?.slice(0, 4) ?? '', type: item['primary-type'] ?? '', cover: cover(item.id) })),
      });
    }
    if (body.action === 'artist' && body.id) {
      if (body.id.startsWith('apple-')) {
        const appleId = body.id.slice(6); const found = await lookupAppleArtist(appleId); const seed = found.seed;
        if (!seed) return json({ error: 'Артист не найден.' }, 404);
        return json({ artist: { id: body.id, name: seed.artistName, country: seed.country ?? 'Не указана', genres: [seed.primaryGenreName].filter(Boolean), years: 'Не указаны', biography: 'Информация об артисте из международного музыкального каталога.', image: '' }, songs: found.songs.map(appleSong), albums: [] });
      }
      const found = await getArtist(body.id); const wiki = await wikiSummary(found.artist.name);
      const previews = await searchApple(found.artist.name);
      const previewMap = new Map(previews.map((item) => [key(item.trackName, item.artistName), appleSong(item)]));
      return json({ artist: { id: found.artist.id, name: found.artist.name, country: found.artist.area?.name ?? found.artist.country ?? 'Не указана', genres: genres(found.artist), years: [found.artist['life-span']?.begin, found.artist['life-span']?.end ?? (found.artist['life-span']?.ended ? '' : 'сейчас')].filter(Boolean).join(' — ') || 'Не указаны', biography: wiki?.biography || found.artist.disambiguation || 'Биография пока не добавлена.', image: wiki?.image || '' }, songs: found.songs.map((item) => { const preview = previewMap.get(key(item.title, found.artist.name)); return { id: item.id, title: item.title, artist: found.artist.name, duration: duration(item.length), album: item.releases?.[0]?.title ?? '', cover: preview?.cover || (item.releases?.[0]?.['release-group']?.id ? cover(item.releases[0]['release-group']!.id) : ''), previewUrl: preview?.previewUrl ?? '', sourceUrl: preview?.sourceUrl ?? '' }; }), albums: found.albums.map((item) => ({ id: item.id, title: item.title, artist: found.artist.name, year: item['first-release-date']?.slice(0, 4) ?? '', type: item['primary-type'] ?? '', cover: cover(item.id) })) });
    }
    if (body.action === 'album' && body.id) {
      const found = await getAlbum(body.id); const tracks = found.release?.media?.flatMap((medium) => medium.tracks ?? []) ?? [];
      return json({ album: { id: found.group.id, title: found.group.title, artist: credits(found.group['artist-credit']), year: found.group['first-release-date']?.slice(0, 4) ?? '', genre: genres(found.group).join(', ') || 'Не указан', type: found.group['primary-type'] ?? '', cover: cover(found.group.id), duration: duration(tracks.reduce((sum, item) => sum + (item.length ?? 0), 0)) }, tracks: tracks.map((item) => ({ id: item.recording?.id ?? item.id, position: item.position, title: item.title, duration: duration(item.length) })) });
    }
    if (body.action === 'track' && body.id) {
      if (body.id.startsWith('apple-')) {
        const track = await lookupApple(body.id.slice(6));
        if (!track) return json({ error: 'Песня не найдена.' }, 404);
        return json({ track: appleSong(track) });
      }
      const track = await getTrack(body.id); const release = track.releases?.[0]; const group = release?.['release-group'];
      const language = track.relations?.flatMap((relation) => relation.work?.languages ?? [])[0] ?? '';
      return json({ track: { id: track.id, title: track.title, artist: credits(track['artist-credit']), artistId: track['artist-credit']?.[0]?.artist?.id ?? '', language, releaseDate: release?.date ?? group?.['first-release-date'] ?? 'Не указана', album: release?.title ?? group?.title ?? 'Не указан', genre: genres(track).join(', ') || genres(group ?? {}).join(', ') || 'Не указан', cover: group?.id ? cover(group.id) : '', duration: duration(track.length) } });
    }
    return json({ error: 'Некорректный запрос.' }, 400);
  } catch (error) { console.error(error); return json({ error: 'Музыкальный каталог временно недоступен. Попробуйте чуть позже.' }, 502); }
});
