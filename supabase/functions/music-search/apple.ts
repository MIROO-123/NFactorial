export interface AppleTrack {
  trackId: number;
  trackName: string;
  artistName: string;
  artistId: number;
  collectionName?: string;
  collectionId?: number;
  releaseDate?: string;
  primaryGenreName?: string;
  trackTimeMillis?: number;
  artworkUrl100?: string;
  previewUrl?: string;
  trackViewUrl?: string;
  country?: string;
}

interface AppleResponse { results?: AppleTrack[]; }

const storefronts = ['US', 'JP', 'KZ'];

async function searchStore(query: string, country: string, limit = 15) {
  const parameters = new URLSearchParams({
    term: query,
    country,
    media: 'music',
    entity: 'song',
    limit: String(limit),
    explicit: 'No',
  });
  const response = await fetch(`https://itunes.apple.com/search?${parameters}`);
  if (!response.ok) return [];
  const data = await response.json() as AppleResponse;
  return data.results ?? [];
}

export async function searchApple(query: string) {
  const results = await Promise.all(storefronts.map((country) => searchStore(query, country)));
  const unique = new Map<number, AppleTrack>();
  results.flat().forEach((track) => unique.set(track.trackId, track));
  return [...unique.values()];
}

export async function lookupApple(id: string) {
  const response = await fetch(`https://itunes.apple.com/lookup?id=${encodeURIComponent(id)}&entity=song`);
  if (!response.ok) throw new Error(`Apple catalog ${response.status}`);
  const data = await response.json() as AppleResponse;
  return data.results?.find((item) => String(item.trackId) === id) ?? null;
}

export async function lookupAppleArtist(id: string) {
  const response = await fetch(`https://itunes.apple.com/lookup?id=${encodeURIComponent(id)}&entity=song&limit=25`);
  if (!response.ok) throw new Error(`Apple catalog ${response.status}`);
  const data = await response.json() as AppleResponse;
  const songs = (data.results ?? []).filter((item) => item.trackId);
  return { seed: songs[0] ?? null, songs };
}

export const appleArtwork = (url?: string) => url?.replace('100x100', '600x600') ?? '';
