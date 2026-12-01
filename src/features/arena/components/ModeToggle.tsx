/***
Path:/kingskolossium/src/features/arena/components/ModeToggle.tsx
Created by: Christopher Echevarria
Date of creation: 07Apr2026
Purpose and Description: Toggle buttons (Combat/Build mode, plus KTA Insight which is its own page)
Updated: 01Dec2026 - third option "KTA Insight" goes to /kta-insight; Combat/Build bring you back to "/".
***/

import { useLocation, useNavigate } from 'react-router-dom';
import { useArenaStore, type ArenaMode } from '../stores/arenaStore';

type ToggleKey = ArenaMode | 'kta';

const MODES: { key: ToggleKey; label: string }[] = [
  { key: 'combat', label: 'Combat' },
  { key: 'build',  label: 'Build'  },
  { key: 'kta',    label: 'KTA Insight' },
];

export function ModeToggle() {
  const { mode, setMode } = useArenaStore();
  const navigate     = useNavigate();
  const { pathname } = useLocation();
  const onKtaPage    = pathname.startsWith('/kta-insight');

  const isActive = (key: ToggleKey) => (key === 'kta' ? onKtaPage : !onKtaPage && mode === key);

  const choose = (key: ToggleKey) => {
    if (key === 'kta') {
      if (!onKtaPage) navigate('/kta-insight');
      return;
    }
    setMode(key);
    if (onKtaPage) navigate('/');
  };

  return (
    <div className="flex items-center justify-center gap-2">
      {MODES.map((m) => (
        <button
          key={m.key}
          onClick={() => choose(m.key)}
          className={`
            liquid-glass-btn min-w-[5rem] h-9 px-4 rounded-lg
            text-xs font-mono font-bold transition-all duration-150
            ${isActive(m.key)
              ? 'liquid-glass-btn--active'
              : 'liquid-glass-btn--idle'}
          `}
        >
          {m.label}
        </button>
      ))}
    </div>
  );
}

export default ModeToggle;
