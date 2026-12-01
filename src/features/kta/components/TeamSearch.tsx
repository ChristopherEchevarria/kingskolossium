/***
 * Path: /kingskolossium/src/features/kta/components/TeamSearch.tsx
 * Created by: Christopher Echevarria
 * Date of creation: 01Dec2026
 * Purpose and Description: Team search box with a results dropdown (current and past team names).
 *   Waits 250 ms after typing stops before asking the API; picking a team calls onSelect(team_id).
 ***/

import { useEffect, useRef, useState } from 'react';
import { useKtaTeamSearch } from '../hooks/useKta';
import { useKtaT } from '../i18n';

interface TeamSearchProps {
  onSelect: (teamId: number) => void;
}

export function TeamSearch({ onSelect }: TeamSearchProps) {
  const t = useKtaT();
  const [text, setText]         = useState('');
  const [debounced, setDebounced] = useState('');
  const [open, setOpen]         = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(text), 250);
    return () => clearTimeout(id);
  }, [text]);

  // close the dropdown when clicking elsewhere
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  const { data: teams = [], isFetching } = useKtaTeamSearch(debounced);
  const showList = open && debounced.trim().length >= 2;

  const choose = (teamId: number) => {
    onSelect(teamId);
    setOpen(false);
    setText('');
  };

  return (
    <div ref={boxRef} className="relative flex-1 min-w-[220px]">
      <input
        className="kta-input w-full"
        value={text}
        placeholder={t('searchPlaceholder')}
        onChange={(e) => { setText(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => { if (e.key === 'Enter' && teams[0]) choose(teams[0].team_id); }}
      />
      {showList && (
        <div className="kta-dropdown">
          {isFetching && teams.length === 0 && <div className="px-3 py-2 kta-small kta-muted">{t('loading')}</div>}
          {!isFetching && teams.length === 0 && <div className="px-3 py-2 kta-small kta-muted">{t('noTeamFound')}</div>}
          {teams.map((team) => (
            <button key={team.team_id} type="button" onClick={() => choose(team.team_id)}>
              {team.logo_url
                ? <img src={team.logo_url} alt="" className="w-8 h-8 object-cover" loading="lazy" />
                : <span className="w-8 h-8 kta-match__logo--empty" />}
              <span className="flex-1 min-w-0">
                <span className="block truncate font-bold">{team.latest_name}</span>
                {team.names.filter((n) => n !== team.latest_name).length > 0 && (
                  <span className="block truncate kta-small kta-muted">
                    {team.names.filter((n) => n !== team.latest_name).join(', ')}
                  </span>
                )}
              </span>
              <span className="kta-small kta-lilac">{team.tournaments}× KTA</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default TeamSearch;
