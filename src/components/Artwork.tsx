import { useState } from 'react';
import { Icon } from './Icons';

export function Artwork({ src, alt, large = false }: { src?: string; alt: string; large?: boolean }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className={`artwork ${large ? 'artwork--large' : ''}`}>
      {src && !failed ? <img src={src} alt={alt} onError={() => setFailed(true)} /> : <Icon name="music" size={large ? 38 : 22} />}
    </div>
  );
}

