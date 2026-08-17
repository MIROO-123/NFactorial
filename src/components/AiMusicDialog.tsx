import { FormEvent, useEffect, useRef, useState } from 'react';
import { recommendSongs } from '../lib/musicRecommendations';
import type { CatalogSong } from '../types/catalog';
import { Icon } from './Icons';

interface Props {
  onClose: () => void;
  onComplete: (description: string, songs: CatalogSong[]) => void;
}

export function AiMusicDialog({ onClose, onComplete }: Props) {
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const activeRef = useRef(true);
  useEffect(() => () => { activeRef.current = false; }, []);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const prompt = description.trim();
    if (!prompt || loading) return;
    setLoading(true);
    setError('');
    try {
      const songs = await recommendSongs(prompt);
      if (activeRef.current) onComplete(prompt, songs);
    } catch (reason) {
      if (!activeRef.current) return;
      setError(reason instanceof Error ? reason.message : 'Не удалось спросить Gemini.');
      setLoading(false);
    }
  };

  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="ai-dialog result-enter" role="dialog" aria-modal="true" aria-labelledby="ai-dialog-title">
        <button className="dialog-close" onClick={onClose} aria-label="Закрыть"><Icon name="close" size={20} /></button>
        <div className="ai-dialog__icon"><Icon name="sparkle" size={34} /></div>
        <h2 id="ai-dialog-title">Какую музыку найти?</h2>
        <p>Опишите настроение, ситуацию или жанр — Gemini соберёт подборку.</p>
        <form onSubmit={submit}>
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Например: спокойная музыка для вечерней прогулки под дождём"
            maxLength={500}
            autoFocus
          />
          <button className="primary-button" disabled={!description.trim() || loading}>
            {loading ? 'Gemini подбирает песни…' : 'Подобрать песни'}
          </button>
        </form>
        {error && <p className="dialog-error">{error}</p>}
      </section>
    </div>
  );
}
