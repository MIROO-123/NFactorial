import { supabase } from './supabase';

export type ColorTheme = 'sunset' | 'ocean' | 'berry' | 'lime';

export interface ThemeOption {
  id: ColorTheme;
  name: string;
  colors: [string, string, string];
}

export const themeOptions: ThemeOption[] = [
  { id: 'sunset', name: 'Закат', colors: ['#ff6b7a', '#ffb347', '#8b5cf6'] },
  { id: 'ocean', name: 'Океан', colors: ['#00a8e8', '#00d4a8', '#5773ff'] },
  { id: 'berry', name: 'Ягоды', colors: ['#ec4899', '#a855f7', '#fb7185'] },
  { id: 'lime', name: 'Лайм', colors: ['#65c466', '#d4e533', '#00b8a9'] },
];

export const defaultTheme: ColorTheme = 'sunset';

export function isColorTheme(value: unknown): value is ColorTheme {
  return themeOptions.some((theme) => theme.id === value);
}

export function applyTheme(theme: ColorTheme) {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem('sona-theme', theme);
}

export async function loadTheme(userId: string): Promise<ColorTheme> {
  const { data, error } = await supabase.from('profiles').select('theme').eq('user_id', userId).single();
  if (error) throw error;
  return isColorTheme(data?.theme) ? data.theme : defaultTheme;
}

export async function saveTheme(userId: string, theme: ColorTheme) {
  const { error } = await supabase.from('profiles').update({ theme }).eq('user_id', userId);
  if (error) throw error;
  applyTheme(theme);
}
