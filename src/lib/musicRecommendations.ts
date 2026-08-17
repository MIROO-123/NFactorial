import type { CatalogSong, SongSuggestion } from '../types/catalog';
import { supabase } from './supabase';
import { findRecommendedSongs } from './musicCatalog';

interface AiResponse {
  text?: string;
  error?: string;
}

const systemPrompt = `Ты музыкальный рекомендатель. По описанию пользователя предложи 6 реально существующих песен, которые лучше всего подходят под настроение, ситуацию или жанр. Учитывай язык запроса. Не придумывай песни. Ответь только JSON-массивом без Markdown: [{"title":"Название","artist":"Исполнитель"}].`;

function isSuggestion(value: unknown): value is SongSuggestion {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  return typeof item.title === 'string' && typeof item.artist === 'string';
}

function parseSuggestions(text: string) {
  const json = text.match(/\[[\s\S]*\]/)?.[0];
  if (!json) throw new Error('Gemini не предложил песни. Попробуйте описать настроение подробнее.');
  let value: unknown;
  try { value = JSON.parse(json) as unknown; }
  catch { throw new Error('Не удалось прочитать ответ Gemini. Попробуйте ещё раз.'); }
  if (!Array.isArray(value)) throw new Error('Не удалось прочитать ответ Gemini.');
  return value.filter(isSuggestion).slice(0, 6);
}

export async function recommendSongs(description: string): Promise<CatalogSong[]> {
  const { data, error } = await supabase.functions.invoke<AiResponse>('ai', {
    body: { prompt: description.trim(), system: systemPrompt },
  });
  if (error) throw new Error(error.message);
  if (data?.error) throw new Error(data.error);
  if (!data?.text) throw new Error('Gemini не ответил. Попробуйте ещё раз.');

  const suggestions = parseSuggestions(data.text);
  if (!suggestions.length) throw new Error('Gemini не нашёл подходящих песен.');
  const found = await findRecommendedSongs(suggestions);
  const songs = [...new Map(found.map((song) => [song.id, song])).values()];
  if (!songs.length) throw new Error('Предложенные песни не найдены в музыкальном каталоге.');
  return songs;
}
