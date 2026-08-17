import { FormEvent, useState } from 'react';
import { Link, useLocation } from 'wouter';
import { SiteHeader } from '../components/SiteHeader';
import { useSession } from '../hooks/useSession';
import { login } from '../lib/musicAccount';

export function LoginPage() {
  const { user } = useSession();
  const [, navigate] = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault(); setBusy(true); setMessage('');
    const { error } = await login(email, password);
    setBusy(false);
    if (error) setMessage('Не получилось войти. Проверьте email и пароль.');
    else navigate('/profile');
  };

  return (
    <main className="page-shell auth-shell">
      <SiteHeader user={user} />
      <section className="auth-card result-enter">
        <span className="auth-kicker">С возвращением</span><h1>Войти в Sona</h1><p>Ваши любимые треки уже ждут вас.</p>
        <form onSubmit={submit} className="auth-form">
          <label>Email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="name@example.com" required autoComplete="email" /></label>
          <label>Пароль<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Не меньше 6 символов" minLength={6} required autoComplete="current-password" /></label>
          {message && <p className="form-message">{message}</p>}
          <button className="primary-button" disabled={busy}>{busy ? 'Входим…' : 'Войти'}</button>
        </form>
        <p className="auth-switch">Нет аккаунта? <Link href="/register">Создать аккаунт</Link></p>
      </section>
    </main>
  );
}

