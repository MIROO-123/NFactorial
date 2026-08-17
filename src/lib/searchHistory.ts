import type { User } from '@supabase/supabase-js';
import { supabase } from './supabase';

export interface SearchHistoryItem {
  id: string;
  query: string;
  createdAt: string;
}

interface SearchHistoryRow { id: string; query: string; created_at: string; }

export async function loadSearchHistory(): Promise<SearchHistoryItem[]> {
  const { data, error } = await supabase.from('search_history').select('id, query, created_at').order('created_at', { ascending: false }).limit(8);
  if (error) throw error;
  return ((data ?? []) as SearchHistoryRow[]).map((item) => ({ id: item.id, query: item.query, createdAt: item.created_at }));
}

export async function saveSearchQuery(user: User, query: string) {
  const cleanQuery = query.trim().slice(0, 120);
  if (!cleanQuery) return;
  const { error } = await supabase.from('search_history').insert({ user_id: user.id, query: cleanQuery });
  if (error) throw error;
}

export async function clearSearchHistory() {
  const { error } = await supabase.from('search_history').delete().not('id', 'is', null);
  if (error) throw error;
}
