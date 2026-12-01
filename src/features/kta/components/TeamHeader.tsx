/***
 * Path: /kingskolossium/src/features/kta/components/TeamHeader.tsx
 * Created by: Christopher Echevarria
 * Date of creation: 01Dec2026
 * Purpose and Description: Team header laid out like a KTA team page: logo on the left, then a dark panel
 *   with the team name, the players (/w nickname) and the record with forfeits and byes labelled.
 *   Players and record follow the chosen tournament, or every tournament shown when none is chosen.
 ***/

import type { KtaRecord, KtaRosterEntry, KtaTeamProfile } from '../../../api/kta';
import { RecordLine } from './RecordLine';

interface TeamHeaderProps {
  team:    KtaTeamProfile;
  name:    string;              // name used in the chosen tournament, or the latest name
  roster:  KtaRosterEntry[];
  record:  KtaRecord;
}

export function TeamHeader({ team, name, roster, record }: TeamHeaderProps) {
  return (
    <div className="kta-header">
      {team.logo_url
        ? <img className="kta-header__logo" src={team.logo_url} alt={name} />
        : <div className="kta-header__logo" />}
      <div className="kta-header__team">
        <h2 className="kta-title">{name}</h2>
        {roster.length > 0 && (
          <div className="kta-header__players">
            {roster.map((p) => (
              <span key={p.character_name} title={p.account_tag ?? undefined}>/w {p.character_name}</span>
            ))}
          </div>
        )}
        <RecordLine record={record} />
      </div>
    </div>
  );
}

export default TeamHeader;
