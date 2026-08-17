import { FormEvent, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { addUploadedFavorite } from '../lib/musicAccount';

export function UserMusicUploader({ user, onUploaded }: { user: User; onUploaded: () => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const chooseFile = (nextFile: File | null) => {
    setFile(nextFile);
    if (nextFile && !title) setTitle(nextFile.name.replace(/\.[^.]+$/, ''));
  };
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!file || !title.trim() || !artist.trim()) return;
    setLoading(true); setMessage('');
    try { await addUploadedFavorite(user, file, title.trim(), artist.trim()); setFile(null); setTitle(''); setArtist(''); setMessage('Песня сохранена офлайн ✓'); onUploaded(); }
    catch { setMessage('Не удалось загрузить песню. Проверьте размер и формат файла.'); }
    finally { setLoading(false); }
  };
  return <section className="music-uploader"><div><span>СВОЯ МУЗЫКА</span><h2>Добавить аудиофайл</h2><p>Файл будет доступен только вам и сохранится на этом устройстве.</p></div><form onSubmit={submit}><input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Название песни" maxLength={100} /><input value={artist} onChange={(event) => setArtist(event.target.value)} placeholder="Исполнитель" maxLength={100} /><label className="file-picker">{file ? file.name : 'Выбрать аудиофайл до 20 МБ'}<input type="file" accept="audio/*" onChange={(event) => chooseFile(event.target.files?.[0] ?? null)} /></label><button className="primary-button" disabled={!file || !title.trim() || !artist.trim() || loading}>{loading ? 'Загружаем…' : 'Добавить в альбом'}</button>{message && <small>{message}</small>}</form></section>;
}
