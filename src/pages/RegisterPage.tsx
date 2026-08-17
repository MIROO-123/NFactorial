import { FormEvent, useState } from 'react';
import { Link, useLocation } from 'wouter';
import { SiteHeader } from '../components/SiteHeader';
import { useSession } from '../hooks/useSession';
import { register } from '../lib/musicAccount';

export function RegisterPage() {
  const { user } = useSession();
  const [, navigate] = useLocation();
  const [form, setForm] = useState({ username: '', email: '', password: '', confirm: '' });
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const setField = (field: keyof typeof form, value: string) => setForm((current) => ({ ...current, [field]: value }));

  const submit = async (event: FormEvent) => {
    event.preventDefault(); setMessage('');
    if (form.password !== form.confirm) { setMessage('Пароли не совпадают.'); return; }
    setBusy(true);
    const { data, error } = await register(form.username.trim(), form.email.trim(), form.password);
    setBusy(false);
    if (error) setMessage(error.message.includes('unique') ? 'Это имя уже занято.' : 'Не получилось создать аккаунт. Проверьте данные.');
    else if (data.session) navigate('/settings');
    else setMessage('Аккаунт создан. Подтвердите email по ссылке в письме, затем войдите.');
  };

  return (
    <main className="page-shell auth-shell">
      <SiteHeader user={user} />
      <section className="auth-card result-enter">
        <span className="auth-kicker">Добро пожаловать</span><h1>Создать аккаунт</h1><p>Сохраняйте музыку и возвращайтесь к ней в любое время.</p>
        <form onSubmit={submit} className="auth-form">
          <label>Имя пользователя<input value={form.username} onChange={(event) => setField('username', event.target.value)} minLength={2} maxLength={32} placeholder="Например, sonya" required autoComplete="username" /></label>
          <label>Email<input type="email" value={form.email} onChange={(event) => setField('email', event.target.value)} placeholder="name@example.com" required autoComplete="email" /></label>
          <div className="form-columns"><label>Пароль<input type="password" value={form.password} onChange={(event) => setField('password', event.target.value)} minLength={6} required autoComplete="new-password" /></label><label>Повторите пароль<input type="password" value={form.confirm} onChange={(event) => setField('confirm', event.target.value)} minLength={6} required autoComplete="new-password" /></label></div>
          {message && <p className="form-message">{message}</p>}
          <button className="primary-button" disabled={busy}>{busy ? 'Создаём…' : 'Создать аккаунт'}</button>
        </form>
        <p className="auth-switch">Уже есть аккаунт? <Link href="/login">Войти</Link></p>
      </section>
    </main>
  );
}
