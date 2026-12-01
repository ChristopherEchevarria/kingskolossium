/***
 * Path: /kingskolossium/src/features/kta/components/FiltersBar.tsx
 * Created by: Christopher Echevarria
 * Date of creation: 01Dec2026
 * Purpose and Description: Team search, tournament picker (only the team's tournaments) and the event-tag
 *   chips. Every event type is included by default; a chip turned off leaves those tournaments out.
 * Updated: 01Dec2026 - tournament picker on the landing page too (every tournament); search can be hidden.
 ***/

// a tournament option: the team's tournaments on a team page, every tournament on the landing page
export interface KtaTournamentOption {
  tournament_id: number;
  name:          string;
  title:         string | null;
}
import { useKtaStore } from '../stores/ktaStore';
import { tagLabel, useKtaT } from '../i18n';
import { TeamSearch } from './TeamSearch';

interface FiltersBarProps {
  availableTags:     string[];                 // every tag present in the database
  tournaments:       KtaTournamentOption[];    // choices of the tournament picker
  tournamentId:      number | null;
  onTournamentChange:(id: number | null) => void;
  onTeamSelect:      (teamId: number) => void;
  showSearch?:       boolean;                  // the landing page has its own team lookup under the meta
}

export function FiltersBar({
  availableTags, tournaments, tournamentId, onTournamentChange, onTeamSelect, showSearch = true,
}: FiltersBarProps) {
  const t = useKtaT();
  const { excludedTags, toggleTag } = useKtaStore();

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-3 items-center">
        {showSearch && <TeamSearch onSelect={onTeamSelect} />}
        {tournaments.length > 0 && (
          <select
            className="kta-select min-w-[220px]"
            value={tournamentId ?? ''}
            onChange={(e) => onTournamentChange(e.target.value ? Number(e.target.value) : null)}
          >
            <option value="">{t('allTournaments')}</option>
            {tournaments.map((tt) => (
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
