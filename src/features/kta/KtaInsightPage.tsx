/***
 * Path: /kingskolossium/src/features/kta/KtaInsightPage.tsx
 * Created by: Christopher Echevarria
 * Date of creation: 01Dec2026
 * Purpose and Description: KTA Insight page (kingskolossium.com/kta-insight), Team Scouting.
 *   Routes: /kta-insight (search) and /kta-insight/team/:teamId (shareable team page).
 *   URL keeps the view: ?t=<tournament_id>&tab=<overview|report|classes|comps|matches|h2h>&vs=<opponent team_id>.
 *   Event tags left out and hidden tabs are remembered per browser (ktaStore).
 *   Project doc: claude/kta_insight_plan.md.
 * Updated: 01Dec2026 - Head-to-head tab (?vs=).
 * Updated: 01Dec2026 - Scouting report tab.
 ***/

import { useEffect, useMemo } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ModeToggle } from '../arena/components/ModeToggle';
import type { KtaFilters } from '../../api/kta';
import { useKtaTeam, useKtaTournaments } from './hooks/useKta';
import { KTA_TABS, useKtaStore, type KtaTab } from './stores/ktaStore';
import { useKtaT } from './i18n';
import { FiltersBar } from './components/FiltersBar';
import { TeamHeader } from './components/TeamHeader';
import { TabBar } from './components/TabBar';
import { OverviewTab } from './components/OverviewTab';
import { ReportTab } from './components/ReportTab';
import { ClassesTab } from './components/ClassesTab';
import { CompsTab } from './components/CompsTab';
import { MatchesTab } from './components/MatchesTab';
import { HeadToHeadTab } from './components/HeadToHeadTab';
import { QueryState } from './components/QueryState';
import './kta.css';

export function KtaInsightPage() {
  const t = useKtaT();
  const navigate = useNavigate();
  const { teamId: teamParam } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { excludedTags, hiddenTabs } = useKtaStore();

  const teamId = teamParam && /^\d+$/.test(teamParam) ? Number(teamParam) : null;
  const tournamentParam = searchParams.get('t');
  const tournamentId = tournamentParam && /^\d+$/.test(tournamentParam) ? Number(tournamentParam) : null;
  const vsParam = searchParams.get('vs');
  const opponentId = vsParam && /^\d+$/.test(vsParam) ? Number(vsParam) : null;

  // tabs: the one in the URL if it is visible, otherwise the first visible tab
  const visibleTabs = KTA_TABS.filter((tab) => !hiddenTabs.includes(tab));
  const tabParam = searchParams.get('tab') as KtaTab | null;
  const activeTab: KtaTab = tabParam && visibleTabs.includes(tabParam) ? tabParam : visibleTabs[0];

  const { data: tournaments = [] } = useKtaTournaments();
  const availableTags = useMemo(
    () => [...new Set(tournaments.flatMap((tr) => tr.tags))].sort(),
    [tournaments],
  );

  const team = useKtaTeam(teamId, excludedTags);
  const profile = team.data;

  // a tournament left out by the tag filter cannot stay selected
  useEffect(() => {
    if (profile && tournamentId !== null && !profile.tournaments.some((tt) => tt.tournament_id === tournamentId)) {
      const next = new URLSearchParams(searchParams);
      next.delete('t');
      setSearchParams(next, { replace: true });
    }
  }, [profile, tournamentId, searchParams, setSearchParams]);

  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(searchParams);
    if (value === null) next.delete(key); else next.set(key, value);
    setSearchParams(next, { replace: true });
  };

  const filters: KtaFilters = useMemo(
    () => ({ tournamentId, excludeTags: excludedTags }),
    [tournamentId, excludedTags],
  );

  // header values follow the chosen tournament, or everything shown when none is chosen
  const chosen = profile?.tournaments.find((tt) => tt.tournament_id === tournamentId) ?? null;
  const headerName   = chosen?.team_name ?? profile?.latest_name ?? '';
  const headerRoster = chosen?.roster ?? profile?.tournaments[0]?.roster ?? [];
  const headerRecord = chosen?.record ?? profile?.record;
  const nameByTournament = useMemo(
    () => Object.fromEntries((profile?.tournaments ?? []).map((tt) => [tt.tournament_id, tt.team_name])),
    [profile],
  );
  const shownTournaments = chosen ? [chosen] : profile?.tournaments ?? [];

  const isNotFound = team.isError &&
    (team.error as { response?: { status?: number } } | null)?.response?.status === 404;

  return (
    <div className="min-h-screen flex flex-col items-center py-6 px-4">
      <div className="w-full flex flex-col gap-3" style={{ maxWidth: '90%' }}>
        <ModeToggle />

        <div className="kta-page flex flex-col gap-4 mt-2">
          <div className="text-center">
            <h1 className="kta-title">{t('title')}</h1>
            <p className="kta-small kta-muted">{t('subtitle')}</p>
          </div>

          <FiltersBar
            availableTags={availableTags}
            teamTournaments={profile?.tournaments ?? []}
            tournamentId={tournamentId}
            onTournamentChange={(id) => setParam('t', id === null ? null : String(id))}
            onTeamSelect={(id) => navigate(`/kta-insight/team/${id}`)}
          />

          {teamId === null && <QueryState messageKey="pickTeam" />}
          {teamId !== null && team.isLoading && <QueryState messageKey="loading" />}
          {teamId !== null && team.isError && <QueryState messageKey={isNotFound ? 'teamNotFound' : 'errorLoad'} />}

          {profile && headerRecord && (
            <>
              <TeamHeader team={profile} name={headerName} roster={headerRoster} record={headerRecord} />
              <TabBar active={activeTab} onChange={(tab) => setParam('tab', tab)} />

              {activeTab === 'overview' && <OverviewTab tournaments={shownTournaments} />}
              {activeTab === 'report'   && <ReportTab teamId={profile.team_id} filters={filters} />}
              {activeTab === 'classes'  && <ClassesTab teamId={profile.team_id} filters={filters} />}
              {activeTab === 'comps'    && <CompsTab teamId={profile.team_id} filters={filters} />}
              {activeTab === 'matches'  && (
                <MatchesTab
                  teamId={profile.team_id}
                  filters={filters}
                  teamName={profile.latest_name}
                  nameByTournament={nameByTournament}
                  teamLogoUrl={profile.logo_url}
                />
              )}
              {activeTab === 'h2h' && (
                <HeadToHeadTab
                  teamId={profile.team_id}
                  teamName={headerName}
                  teamLogoUrl={profile.logo_url}
                  nameByTournament={nameByTournament}
                  filters={filters}
                  opponentId={opponentId}
                  onOpponentChange={(id) => setParam('vs', id === null ? null : String(id))}
                />
              )}
            </>
          )}

          <p className="kta-small kta-muted text-center mt-4">{t('dataSource')}</p>
        </div>
      </div>
    </div>
  );
}

export default KtaInsightPage;
