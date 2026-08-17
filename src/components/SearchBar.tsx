import { FormEvent } from 'react';
import { Icon } from './Icons';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onSearch: () => void;
  onAskAi: () => void;
}

export function SearchBar({ value, onChange, onSearch, onAskAi }: SearchBarProps) {
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSearch();
  };

  return (
    <div className="search-area">
      <form className="search-box" onSubmit={submit}>
        <Icon name="search" size={22} />
        <input
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Песня, артист или альбом"
          aria-label="Поиск музыки"
        />
        {value && <button className="clear-button" type="button" onClick={() => onChange('')} aria-label="Очистить"><Icon name="close" size={17} /></button>}
      </form>
      <button className="ai-button" type="button" onClick={onAskAi}>
        <span className="ai-button__icon"><Icon name="sparkle" size={19} /></span>
        <span>Спросить у ИИ</span>
      </button>
    </div>
  );
}
