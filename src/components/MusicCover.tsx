import { Icon } from './Icons';

interface MusicCoverProps {
  variant: string;
  size?: 'small' | 'large';
}

export function MusicCover({ variant, size = 'small' }: MusicCoverProps) {
  return (
    <div className={`music-cover ${variant} music-cover--${size}`}>
      <div className="music-cover__sun" />
      <div className="music-cover__disc"><Icon name="music" size={size === 'large' ? 30 : 20} /></div>
      <span className="music-cover__grain" />
    </div>
  );
}

