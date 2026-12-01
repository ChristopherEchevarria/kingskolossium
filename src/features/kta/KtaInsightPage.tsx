/***
 * Path: /kingskolossium/src/features/kta/KtaInsightPage.tsx
 * Created by: Christopher Echevarria
 * Date of creation: 01Dec2026
 * Purpose and Description: KTA Insight page (kingskolossium.com/kta-insight).
 *   Routes: /kta-insight (landing) and /kta-insight/team/:teamId (shareable Team Scouting page).
 *   The tournament selection (?t=252,262 - none = all) sits on top of every view and drives every number.
 *   Landing views (?view=): meta (Class & Meta, ?class=<breed_id>), tournaments (Tournament Hub,
 *   ?open=<tournament_id>) and teams (team lookup + Top 10).
 *   Team page: ?tab=<overview|report|classes|comps|matches|h2h>&vs=<opponent team_id>.
 *   Hidden team tabs are remembered per browser (ktaStore). Project doc: claude/kta_insight_plan.md.
 * Updated: 01Dec2026 - Head-to-head tab (?vs=).
 * Updated: 01Dec2026 - Scouting report tab.
 * Updated: 01Dec2026 - Landing page: Class & Meta section, team lookup and top 10; tournament picker for all.
 * Updated: 01Dec2026 - multi-tournament selection everywhere; landing band Meta | Tournaments | Teams (Hub).
 ***/

import { useMemo } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ModeToggle } from '../arena/components/ModeToggle';
import { useKtaTeam } from './hooks/useKta';
import { useSelection } from './hooks/useSelection';
import { KTA_TABS, useKtaStore, type KtaTab } from './stores/ktaStore';
import { useKtaT, type KtaKey } from './i18n';
import { FiltersBar } from './components/FiltersBar';
import { TeamSearch } from './components/TeamSearch';
import { MetaSection } from './components/meta/MetaSection';
import { TopTeams } from './components/meta/TopTeams';
import { TournamentList } from './components/hub/TournamentList';
import { TournamentDetail } from './components/hub/TournamentDetail';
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

type LandingView = 'meta' | 'tournaments' | 'teams';
const LANDING_VIEWS: { key: LandingView; label: KtaKey }[] = [
  { key: 'meta',        label: 'metaTitle' },
  { key: 'tournaments', label: 'tabTournaments' },
  { key: 'teams',       label: 'teamsTitle' },
];

function numberParam(value: string | null): number | null {
  return value && /^\d+$/.test(value) ? Number(value) : null;
}

export function KtaInsightPage() {
  const t = useKtaT();
  const navigate = useNavigate();
  const { teamId: teamParam } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { hiddenTabs } = useKtaStore();
  const sel = useSelection();
  const filters = sel.filters;

  const teamId = numberParam(teamParam ?? null);
  const opponentId = numberParam(searchParams.get('vs'));
  const selectedClass = numberParam(searchParams.get('class'));
  const openTournament = numberParam(searchParams.get('open'));
  const viewParam = searchParams.get('view') as LandingView | null;
  const view: LandingView = viewParam && LANDING_VIEWS.some((v) => v.key === viewParam) ? viewParam : 'meta';

  // team tabs: the one in the URL if it is visible, otherwise the first visible tab
  const visibleTabs = KTA_TABS.filter((tab) => !hiddenTabs.includes(tab));
  const tabParam = searchParams.get('tab') as KtaTab | null;
  const activeTab: KtaTab = tabParam && visibleTabs.includes(tabParam) ? tabParam : visibleTabs[0];

  // the team within the selection, and the team over every tournament (404 check, "played" marks)
  const team = useKtaTeam(teamId, filters);
  const teamAll = useKtaTeam(teamId, {});
  const profile = team.data;

  const setParams = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams);
    for (const [key, value] of Object.entries(changes)) {
      if (value === null) next.delete(key); else next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  };

  // header: the one selected tournament the team played, else its latest one in the selection
  const only = profile && profile.tournaments.length === 1 ? profile.tournaments[0] : null;
  const latestAll = teamAll.data?.tournaments[0] ?? null;
  const headerName   = only?.team_name ?? profile?.latest_name ?? '';
  const headerRoster = only?.roster ?? profile?.tournaments[0]?.roster ?? latestAll?.roster ?? [];
  const headerRecord = profile?.record;
  const nameByTournament = useMemo(
    () => Object.fromEntries((profile?.tournaments ?? []).map((tt) => [tt.tournament_id, tt.team_name])),
    [profile],
  );
  const playedIds = useMemo(() => (teamAll.data?.tournaments ?? []).map((tt) => tt.tournament_id), [teamAll.data]);

  const isNotFound = teamAll.isError &&
    (teamAll.error as { response?: { status?: number } } | null)?.response?.status === 404;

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
            onTeamSelect={(id) => navigate(`/kta-insight/team/${id}${sel.isAll ? '' : `?t=${sel.selected.join(',')}`}`)}
            showSearch={teamId !== null}
            teamTournamentIds={playedIds}
          />

          {/* ── landing: Meta | Tournaments | Teams ── */}
          {teamId === null && (
            <>
              <div className="kta-nav">
                <div className="kta-nav__band">
                  {LANDING_VIEWS.map((v) => (
                    <button
                      key={v.key}
                      type="button"
                      className={`kta-nav__tab kta-nav__tab--button ${v.key === view ? 'kta-nav__tab--active' : ''}`}
                      onClick={() => setParams({ view: v.key === 'meta' ? null : v.key, open: null })}
                    >
                      {t(v.label)}
                    </button>
                  ))}
                </div>
              </div>

              {view === 'meta' && (
                <MetaSection
                  filters={filters}
                  selectedClass={selectedClass}
                  onSelectClass={(id) => setParams({ class: id === null ? null : String(id) })}
                />
              )}

              {view === 'tournaments' && (openTournament === null
                ? <TournamentList onOpen={(id) => setParams({ open: String(id) })} />
                : (
                  <TournamentDetail
                    tournamentId={openTournament}
                    onBack={() => setParams({ open: null })}
                    onSeeMeta={() => {
                      const next = new URLSearchParams(searchParams);
                      next.delete('open'); next.delete('view'); next.delete('class');
                      next.set('t', String(openTournament));
                      setSearchParams(next, { replace: true });
                    }}
                  />
                ))}

              {view === 'teams' && (
                <section className="flex flex-col gap-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <TeamSearch onSelect={(id) => navigate(`/kta-insight/team/${id}${sel.isAll ? '' : `?t=${sel.selected.join(',')}`}`)} />
                    <span className="kta-small kta-muted">{t('lookupHint')}</span>
                  </div>
                  <h4 className="kta-small kta-lilac uppercase font-bold mt-2">{t('topTeamsTitle')}</h4>
                  <TopTeams filters={filters} />
                </section>
              )}
            </>
          )}

          {/* ── team page ── */}
          {teamId !== null && team.isLoading && <QueryState messageKey="loading" />}
          {teamId !== null && (team.isError || teamAll.isError) && (
            <QueryState messageKey={isNotFound ? 'teamNotFound' : 'errorLoad'} />
          )}

          {profile && headerRecord && !isNotFound && (
            <>
              <TeamHeader team={profile} name={headerName} roster={headerRoster} record={headerRecord} />
              {profile.tournaments.length === 0 && <QueryState messageKey="noTeamInSelection" />}
              <TabBar active={activeTab} onChange={(tab) => setParams({ tab })} />

              {activeTab === 'overview' && <OverviewTab tournaments={profile.tournaments} />}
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
                  onOpponentChange={(id) => setParams({ vs: id === null ? null : String(id) })}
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
