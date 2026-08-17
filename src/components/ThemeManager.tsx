import { useEffect } from 'react';
import { applyTheme, defaultTheme, isColorTheme, loadTheme } from '../lib/profileSettings';
import { supabase } from '../lib/supabase';

export function ThemeManager() {
  useEffect(() => {
    const saved = localStorage.getItem('sona-theme');
    applyTheme(isColorTheme(saved) ? saved : defaultTheme);

    const setUserTheme = (userId?: string) => {
      if (!userId) return;
      void loadTheme(userId).then(applyTheme).catch(() => undefined);
    };

    void supabase.auth.getUser().then(({ data }) => setUserTheme(data.user?.id));
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setUserTheme(session?.user.id));
    return () => data.subscription.unsubscribe();
  }, []);

  return null;
}
