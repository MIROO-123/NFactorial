import { useEffect, useState } from 'react';
import { Link } from 'wouter';
import { SiteHeader } from '../components/SiteHeader';
import { useSession } from '../hooks/useSession';
import { applyTheme, defaultTheme, loadTheme, saveTheme, themeOptions, type ColorTheme } from '../lib/profileSettings';

export function SettingsPage() {
  const { user, loading } = useSession();
  const [theme, setTheme] = useState<ColorTheme>(defaultTheme);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!user) return;
    void loadTheme(user.id).then((savedTheme) => { setTheme(savedTheme); applyTheme(savedTheme); }).catch(() => setMessage('Сначала примените миграцию базы.'));
  }, [user]);

  const chooseTheme = async (nextTheme: ColorTheme) => {
    if (!user) return;
    setTheme(nextTheme);
    applyTheme(nextTheme);
    setMessage('Сохраняем…');
    try { await saveTheme(user.id, nextTheme); setMessage('Цвет оформления сохранён ✓'); }
    catch { setMessage('Не удалось сохранить. Примените миграцию базы.'); }
  };

  if (loading) return <main className="page-shell"><div className="page-loading">Загружаем настройки…</div></main>;
  if (!user) return <main className="page-shell"><SiteHeader user={null} /><section className="empty-result not-found"><h1>Сначала войдите</h1><p><Link href="/login">Перейти ко входу</Link></p></section></main>;

  return <main className="page-shell"><SiteHeader user={user} /><section className="settings-card result-enter"><span className="auth-kicker">НАСТРОЙКИ</span><h1>Цвет экрана</h1><p>Выберите настроение Sona. Настройка сохранится в вашем аккаунте.</p><div className="theme-grid">{themeOptions.map((option) => <button key={option.id} className={theme === option.id ? 'theme-option theme-option--active' : 'theme-option'} onClick={() => void chooseTheme(option.id)}><span className="theme-swatches">{option.colors.map((color) => <i key={color} style={{ background: color }} />)}</span><strong>{option.name}</strong><small>{theme === option.id ? 'Выбрано ✓' : 'Выбрать'}</small></button>)}</div>{message && <p className="settings-message">{message}</p>}</section></main>;
}
