import type { User } from '@supabase/supabase-js';
import { Link, useLocation } from 'wouter';
import { logout } from '../lib/musicAccount';
import { Icon } from './Icons';

export function SiteHeader({ user }: { user: User | null }) {
  const [, navigate] = useLocation();
  const signOut = async () => { await logout(); navigate('/'); };

  return <header className="site-header">
    <Link className="brand" href="/"><span><Icon name="wave" size={21} /></span>Sona</Link>
    <nav className="header-nav">
      {user ? <>
        <Link href="/favorites">Мой альбом</Link><Link href="/playlists">Плейлисты</Link>
        <Link href="/history">История</Link><Link href="/settings">Настройки</Link>
        <Link href="/profile">Профиль</Link><button onClick={() => void signOut()}>Выйти</button>
      </> : <><Link href="/login">Войти</Link><Link className="nav-accent" href="/register">Создать аккаунт</Link></>}
    </nav>
  </header>;
}
