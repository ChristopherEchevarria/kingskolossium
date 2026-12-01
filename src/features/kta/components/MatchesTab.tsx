/***
 * Path: /kingskolossium/src/features/kta/components/MatchesTab.tsx
 * Created by: Christopher Echevarria
 * Date of creation: 01Dec2026
 * Purpose and Description: The team's match history, newest first, grouped under a heading per tournament.
 ***/

import type { KtaFilters, KtaMatch } from '../../../api/kta';
import { useKtaTeamMatches } from '../hooks/useKta';
import { MatchCard } from './MatchCard';
import { QueryState } from './QueryState';

interface MatchesTabProps {
  teamId:           number;
  filters:          KtaFilters;
  teamName:         string;
  nameByTournament: Record<number, string>;   // the name the team used in each tournament
  teamLogoUrl:      string | null;
}

export function MatchesTab({ teamId, filters, teamName, nameByTournament, teamLogoUrl }: MatchesTabProps) {
  const { data, isLoading, isError } = useKtaTeamMatches(teamId, filters);

  if (isLoading) return <QueryState messageKey="loading" />;
  if (isError || !data) return <QueryState messageKey="errorLoad" />;
  if (data.length === 0) return <QueryState messageKey="noData" />;

  // keep the API order (newest first) and start a new group whenever the tournament changes
  const groups: { tournamentId: number; name: string; matches: KtaMatch[] }[] = [];
  for (const m of data) {
    const last = groups[groups.length - 1];
    if (last && last.tournamentId === m.tournament_id) last.matches.push(m);
    else groups.push({ tournamentId: m.tournament_id, name: m.tournament_name, matches: [m] });
  }

  return (
    <div className="flex flex-col gap-5">
      {groups.map((g) => (
        <section key={`${g.tournamentId}-${g.matches[0].match_id}`}>
          <h3 className="kta-small kta-lilac uppercase font-bold mb-2">{g.name}</h3>
          {g.matches.map((m) => (
            <MatchCard
              key={m.match_id}
              match={m}
              teamName={nameByTournament[m.tournament_id] ?? teamName}
              teamLogoUrl={teamLogoUrl}
            />
          ))}
        </section>
      ))}
    </div>
  );
}

export default MatchesTab;
