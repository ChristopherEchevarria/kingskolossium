/***
 * Path: /kingskolossium/src/api/kta.ts
 * Created by: Christopher Echevarria
 * Date of creation: 01Dec2026
 * Purpose and Description: Types and fetch functions for the KTA Insight endpoints (/api/kta, the_13th
 *   src/api/routers/kta.py). Classes come as breed_id only; names are shown in the site language from
 *   the breeds reference data. Arrays are sent as repeated keys (exclude_tags=a&exclude_tags=b) as FastAPI expects.
 * Updated: 01Dec2026 - head-to-head: fetchKtaOpponents, fetchKtaHeadToHead.
 * Updated: 01Dec2026 - scouting report: fetchKtaTeamReport.
 * Updated: 01Dec2026 - Class & Meta: fetchKtaMeta, fetchKtaClassDetail, fetchKtaTopTeams; bracket is_final.
 * Updated: 01Dec2026 - multi-tournament selection (tournamentIds -> tournament_ids); Tournament Hub fetchers.
 ***/

import { apiClient } from './client';

// ── shared ───────────────────────────────────────────────────────────────────
export interface KtaRecord {
  wins:              number;
  wins_played:       number;
  wins_by_forfeit:   number;
  wins_by_bye:       number;
  draws:             number;
  losses:            number;
  losses_played:     number;
  losses_by_forfeit: number;
}

export interface KtaPhaseInfo {
  phase_id: number;
  name:     string;
  format:   string | null;
}

/** The page's tournament selection: none = every tournament. */
export interface KtaFilters {
  tournamentIds?: number[];
  excludeTags?:   string[];
}

// ── /tournaments ─────────────────────────────────────────────────────────────
export interface KtaTournament {
  tournament_id: number;
  name:          string;
  title:         string | null;
  start_date:    string | null;
  end_date:      string | null;
  server_label:  string | null;
  tags:          string[];
  participants:  number | null;
  teams:         number;
  matches:       number;
  phases:        KtaPhaseInfo[];
}

// ── /teams ───────────────────────────────────────────────────────────────────
export interface KtaTeamSearchItem {
  team_id:     number;
  latest_name: string;
  logo_url:    string | null;
  tournaments: number;
  last_seen:   string | null;
  names:       string[];
}

export interface KtaRosterEntry {
  character_name: string;
  account_tag:    string | null;
}

export interface KtaPhaseStanding {
  phase_id:   number;
  phase_name: string;
  format:     string | null;
  rank:       number | null;
  field_size: number;
  points:     number | null;
  pva:        number | null;
  status:     string | null;
}

export interface KtaBracketResult {
  phase_name:    string;
  round_label:   string | null;
  result:        string | null;
  score_for:     number | null;
  score_against: number | null;
  is_final:      boolean;   // the bracket's deciding match (last round, single match)
}

export interface KtaTeamTournament {
  tournament_id: number;
  name:          string;
  title:         string | null;
  start_date:    string | null;
  end_date:      string | null;
  tags:          string[];
  team_name:     string;
  roster:        KtaRosterEntry[];
  standings:     KtaPhaseStanding[];
  bracket:       KtaBracketResult | null;
  record:        KtaRecord;
}

export interface KtaTeamProfile {
  team_id:     number;
  latest_name: string;
  logo_url:    string | null;
  record:      KtaRecord;
  tournaments: KtaTeamTournament[];
}

export interface KtaClassUsage {
  breed_id: number;
  picks:    number;
  pick_1:   number;
  pick_2:   number;
  pick_3:   number;
  wins:     number;
  draws:    number;
  losses:   number;
  win_pct:  number | null;
}

export interface KtaClassUsageResponse {
  team_id:       number;
  games_drafted: number;
  games_counted: number;
  classes:       KtaClassUsage[];
}

export interface KtaCompUsage {
  breed_ids: number[];
  games:     number;
  wins:      number;
  draws:     number;
  losses:    number;
  win_pct:   number | null;
}

export type KtaRecordKind =
  | 'win_played' | 'win_by_forfeit' | 'win_by_bye' | 'draw'
  | 'loss_played' | 'loss_by_forfeit' | 'pending';

export interface KtaGame {
  game_number:            number;
  status:                 string;
  map_number:             number | null;
  map_preview_image_path: string | null;
  result:                 string | null;
  picks_for:              number[];
  picks_against:          number[];
  survival_reported:      boolean;
  alive_for:              number | null;
  alive_against:          number | null;
  dead_for:               boolean[];   // same order as picks_for; empty unless survival_reported
  dead_against:           boolean[];
}

export interface KtaMatch {
  match_id:        number;
  tournament_id:   number;
  tournament_name: string;
  phase_name:      string;
  phase_format:    string | null;
  round_label:     string | null;
  scheduled_at:    string | null;
  outcome_type:    string;
  record_kind:     KtaRecordKind;
  result:          string | null;
  score_for:       number | null;
  score_against:   number | null;
  best_of:         number | null;
  opponent_id:     number | null;
  opponent_name:   string | null;
  opponent_logo_url: string | null;
  games:           KtaGame[];
}

// ── head-to-head ─────────────────────────────────────────────────────────────
export interface KtaTeamRef {
  team_id:     number;
  latest_name: string;
  logo_url:    string | null;
}

export interface KtaOpponentSummary extends KtaTeamRef {
  meetings: number;
  record:   KtaRecord;   // the asked team's record against this opponent
}

export interface KtaGamesRecord {
  wins:   number;
  draws:  number;
  losses: number;
}

export interface KtaHeadToHead {
  team:             KtaTeamRef;
  opponent:         KtaTeamRef;
  record:           KtaRecord;        // series, team's point of view
  games:            KtaGamesRecord;   // games, team's point of view
  team_classes:     KtaClassUsage[];
  opponent_classes: KtaClassUsage[];  // W-D-L from the opponent's side
  team_comps:       KtaCompUsage[];
  opponent_comps:   KtaCompUsage[];
  matches:          KtaMatch[];
  total:            number;
}

export type KtaReportSection = 'identity' | 'draft' | 'results' | 'matchups' | 'trend';

/** One scouting finding; the page writes it as a sentence from `kind` + `values` (see ReportTab). */
export interface KtaReportFact {
  section:    KtaReportSection;
  kind:       string;
  importance: number;
  sample:     number;                           // games (or matches) the finding rests on
  breed_ids:  number[];
  values:     Record<string, string | number>;
}

export interface KtaTeamReport {
  team_id:       number;
  tournament_id: number | null;
  games_drafted: number;
  games_counted: number;
  facts:         KtaReportFact[];
}

// ── class & meta ─────────────────────────────────────────────────────────────
export interface KtaMetaClass {
  breed_id:       number;
  picks:          number;
  share:          number;   // % of all picks
  presence:       number;   // % of drafts with the class
  pick_1:         number;
  pick_2:         number;
  pick_3:         number;
  first_pick_pct: number;   // % of drafts opened with it
  wins:           number;
  draws:          number;
  losses:         number;
  win_pct:        number | null;
}

export interface KtaMetaComp {
  breed_ids: number[];
  games:     number;
  share:     number;        // % of drafts
  wins:      number;
  draws:     number;
  losses:    number;
  win_pct:   number | null;
}

export interface KtaTrendPoint {
  tournament_id: number;
  name:          string;
  title:         string | null;
  start_date:    string | null;
  drafts:        number;
  shares:        Record<string, number>;   // breed_id -> % of that tournament's picks
}

export interface KtaMeta {
  tournament_id: number | null;
  tournaments:   number;
  games:         number;
  drafts:        number;
  picks:         number;
  classes:       KtaMetaClass[];
  comps:         KtaMetaComp[];
  trend:         KtaTrendPoint[];          // oldest first; empty for one tournament
  facts:         KtaReportFact[];
}

export interface KtaClassTournamentRow {
  tournament_id:  number;
  name:           string;
  title:          string | null;
  start_date:     string | null;
  drafts:         number;
  picks:          number;
  share:          number;
  presence:       number;
  first_pick_pct: number;
  wins:           number;
  draws:          number;
  losses:         number;
  win_pct:        number | null;
}

export interface KtaClassPairRow {
  breed_id: number;
  games:    number;
  wins:     number;
  draws:    number;
  losses:   number;
  win_pct:  number | null;
}

export interface KtaClassTeamRow {
  team_id:     number;
  latest_name: string;
  logo_url:    string | null;
  picks:       number;
  wins:        number;
  draws:       number;
  losses:      number;
  win_pct:     number | null;
}

export interface KtaClassDetail {
  breed_id:        number;
  tournament_id:   number | null;
  stats:           KtaMetaClass | null;
  popularity_rank: number | null;
  classes_ranked:  number;
  average_win_pct: number | null;
  facts:           KtaReportFact[];
  by_tournament:   KtaClassTournamentRow[];
  partners:        KtaClassPairRow[];   // classes drafted next to it, with its W-D-L
  matchups:        KtaClassPairRow[];   // opposing classes, with its W-D-L
  comps:           KtaMetaComp[];
  top_teams:       KtaClassTeamRow[];
}

export type KtaTopTeamLabel =
  'champion' | 'runner_up' | 'bracket_won' | 'bracket_out' | 'bracket_alive' | 'standing' | 'pva';

export interface KtaTopTeam {
  position:    number;
  team_id:     number;
  latest_name: string;
  team_name:   string | null;
  logo_url:    string | null;
  label:       KtaTopTeamLabel;
  round_label: string | null;
  rank:        number | null;
  field_size:  number | null;
  points:      number | null;
  pva:         number | null;      // tournament PVA, or pooled Swiss PVA (all tournaments)
  tournaments: number;
  titles:      number;
  record:      KtaRecord;
  breed_ids:   number[];
}

export interface KtaTopTeams {
  mode:            'placement' | 'pva';
  tournament_id:   number | null;
  min_tournaments: number;
  teams:           KtaTopTeam[];
}

// ── tournament hub ───────────────────────────────────────────────────────────
export interface KtaHubTournament {
  tournament_id: number;
  name:          string;
  title:         string | null;
  start_date:    string | null;
  end_date:      string | null;
  server_label:  string | null;
  tags:          string[];
  participants:  number | null;
  teams:         number;
  matches:       number;
  status:        'finished' | 'live';
  phases:        KtaPhaseInfo[];
  champion:      KtaTeamRef | null;
  runner_up:     KtaTeamRef | null;
}

export interface KtaStandingRow {
  rank:      number | null;
  team_id:   number;
  team_name: string;
  logo_url:  string | null;
  points:    number | null;
  pva:       number | null;
  history:   string | null;   // W D L F B per round
  wins:      number;
  draws:     number;
  losses:    number;
  forfeits:  number;
  byes:      number;
  status:    string | null;
}

export interface KtaPhaseTable {
  phase_id: number;
  name:     string;
  format:   string | null;
  rows:     KtaStandingRow[];
}

export interface KtaBracketSide {
  team_id:   number | null;   // null = BYE
  team_name: string;
  logo_url:  string | null;
  score:     number | null;
  result:    string | null;
}

export interface KtaBracketMatch {
  match_id:     number;
  outcome_type: string;
  best_of:      number | null;
  a:            KtaBracketSide;
  b:            KtaBracketSide;
}

export interface KtaBracketRound {
  round_id:    number;
  round_label: string | null;
  matches:     KtaBracketMatch[];
}

export interface KtaBracketPhase {
  phase_id: number;
  name:     string;
  rounds:   KtaBracketRound[];
}

export interface KtaHubSummary {
  teams:          number;
  matches:        number;
  games:          number;
  drafts:         number;
  podium:         KtaTopTeam[];
  top_classes:    KtaMetaClass[];
  top_comps:      KtaMetaComp[];
  champion_comps: KtaMetaComp[];
}

export interface KtaHubTournamentDetail {
  tournament: KtaHubTournament;
  summary:    KtaHubSummary;
  standings:  KtaPhaseTable[];
  brackets:   KtaBracketPhase[];
}

// ── fetchers ─────────────────────────────────────────────────────────────────
function filterParams(f: KtaFilters = {}) {
  return {
    ...(f.tournamentIds && f.tournamentIds.length ? { tournament_ids: f.tournamentIds } : {}),
    ...(f.excludeTags && f.excludeTags.length ? { exclude_tags: f.excludeTags } : {}),
  };
}

// FastAPI reads lists as repeated keys: tournament_ids=252&tournament_ids=262
const repeatKeys = { indexes: null } as const;

export async function fetchKtaTournaments(): Promise<KtaTournament[]> {
  const response = await apiClient.get('/api/kta/tournaments');
  return response.data.tournaments;
}

export async function searchKtaTeams(search: string, limit = 12): Promise<KtaTeamSearchItem[]> {
  const response = await apiClient.get('/api/kta/teams', { params: { search, limit } });
  return response.data.teams;
}

export async function fetchKtaTeam(teamId: number, filters: KtaFilters = {}): Promise<KtaTeamProfile> {
  const response = await apiClient.get(`/api/kta/teams/${teamId}`, {
    params: filterParams(filters), paramsSerializer: repeatKeys,
  });
  return response.data;
}

export async function fetchKtaTeamClasses(teamId: number, filters: KtaFilters): Promise<KtaClassUsageResponse> {
  const response = await apiClient.get(`/api/kta/teams/${teamId}/classes`, {
    params: filterParams(filters), paramsSerializer: repeatKeys,
  });
  return response.data;
}

export async function fetchKtaTeamComps(teamId: number, filters: KtaFilters): Promise<KtaCompUsage[]> {
  const response = await apiClient.get(`/api/kta/teams/${teamId}/comps`, {
    params: filterParams(filters), paramsSerializer: repeatKeys,
  });
  return response.data.comps;
}

export async function fetchKtaTeamMatches(teamId: number, filters: KtaFilters): Promise<KtaMatch[]> {
  const response = await apiClient.get(`/api/kta/teams/${teamId}/matches`, {
    params: filterParams(filters), paramsSerializer: repeatKeys,
  });
  return response.data.matches;
}

export async function fetchKtaOpponents(teamId: number, filters: KtaFilters): Promise<KtaOpponentSummary[]> {
  const response = await apiClient.get(`/api/kta/teams/${teamId}/opponents`, {
    params: filterParams(filters), paramsSerializer: repeatKeys,
  });
  return response.data.opponents;
}

export async function fetchKtaHeadToHead(teamId: number, opponentId: number, filters: KtaFilters): Promise<KtaHeadToHead> {
  const response = await apiClient.get(`/api/kta/teams/${teamId}/vs/${opponentId}`, {
    params: filterParams(filters), paramsSerializer: repeatKeys,
  });
  return response.data;
}

export async function fetchKtaTeamReport(teamId: number, filters: KtaFilters): Promise<KtaTeamReport> {
  const response = await apiClient.get(`/api/kta/teams/${teamId}/report`, {
    params: filterParams(filters), paramsSerializer: repeatKeys,
  });
  return response.data;
}

export async function fetchKtaMeta(filters: KtaFilters): Promise<KtaMeta> {
  const response = await apiClient.get('/api/kta/meta', { params: filterParams(filters), paramsSerializer: repeatKeys });
  return response.data;
}

export async function fetchKtaClassDetail(breedId: number, filters: KtaFilters): Promise<KtaClassDetail> {
  const response = await apiClient.get(`/api/kta/meta/classes/${breedId}`, {
    params: filterParams(filters), paramsSerializer: repeatKeys,
  });
  return response.data;
}

export async function fetchKtaTopTeams(filters: KtaFilters, limit = 10): Promise<KtaTopTeams> {
  const response = await apiClient.get('/api/kta/meta/top-teams', {
    params: { ...filterParams(filters), limit }, paramsSerializer: repeatKeys,
  });
  return response.data;
}

export async function fetchKtaHub(): Promise<KtaHubTournament[]> {
  const response = await apiClient.get('/api/kta/hub/tournaments');
  return response.data.tournaments;
}

export async function fetchKtaHubTournament(tournamentId: number): Promise<KtaHubTournamentDetail> {
  const response = await apiClient.get(`/api/kta/hub/tournaments/${tournamentId}`);
  return response.data;
}
