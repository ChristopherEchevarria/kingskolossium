/***
 * Path: /kingskolossium/src/features/kta/components/FiltersBar.tsx
 * Created by: Christopher Echevarria
 * Date of creation: 01Dec2026
 * Purpose and Description: Team search, tournament picker (only the team's tournaments) and the event-tag
 *   chips. Every event type is included by default; a chip turned off leaves those tournaments out.
 ***/

import type { KtaTeamTournament } from '../../../api/kta';
import { useKtaStore } from '../stores/ktaStore';
import { tagLabel, useKtaT } from '../i18n';
import { TeamSearch } from './TeamSearch';

interface FiltersBarProps {
  availableTags:     string[];                 // every tag present in the database
  teamTournaments:   KtaTeamTournament[];      // tournaments of the shown team (empty when none)
  tournamentId:      number | null;
  onTournamentChange:(id: number | null) => void;
  onTeamSelect:      (teamId: number) => void;
}

export function FiltersBar({
  availableTags, teamTournaments, tournamentId, onTournamentChange, onTeamSelect,
}: FiltersBarProps) {
  const t = useKtaT();
  const { excludedTags, toggleTag } = useKtaStore();

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-3 items-center">
        <TeamSearch onSelect={onTeamSelect} />
        {teamTournaments.length > 0 && (
          <select
            className="kta-select min-w-[220px]"
            value={tournamentId ?? ''}
            onChange={(e) => onTournamentChange(e.target.value ? Number(e.target.value) : null)}
          >
            <option value="">{t('allTournaments')}</option>
            {teamTournaments.map((tt) => (
              <option key={tt.tournament_id} value={tt.tournament_id}>
                {tt.title ?? tt.name}
              </option>
            ))}
          </select>
        )}
      </div>

      {availableTags.length > 0 && (
        <div className="flex flex-wrap gap-2 items-center">
          <span className="kta-small kta-muted uppercase mr-1">{t('eventsIncluded')}</span>
          {availableTags.map((tag) => {
            const off = excludedTags.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                className={`kta-chip ${off ? 'kta-chip--off' : ''}`}
                onClick={() => toggleTag(tag)}
                aria-pressed={!off}
              >
                {tagLabel(t, tag)}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default FiltersBar;
