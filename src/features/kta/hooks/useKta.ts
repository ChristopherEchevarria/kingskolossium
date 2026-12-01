/***
 * Path: /kingskolossium/src/features/kta/hooks/useKta.ts
 * Created by: Christopher Echevarria
 * Date of creation: 01Dec2026
 * Purpose and Description: React Query hooks for KTA Insight. Query keys include every filter, so each
 *   filter combination is cached separately. KTA data only changes when the scraper runs, so results
 *   stay fresh for 5 minutes.
 * Updated: 01Dec2026 - useKtaOpponents, useKtaHeadToHead.
 * Updated: 01Dec2026 - useKtaTeamReport.
 * Updated: 01Dec2026 - useKtaMeta, useKtaClassDetail, useKtaTopTeams.
 * Updated: 01Dec2026 - useKtaTeam takes the selection filters; useKtaHub, useKtaHubTournament.
 ***/

import { useQuery } from '@tanstack/react-query';
import {
  fetchKtaClassDetail, fetchKtaHeadToHead, fetchKtaHub, fetchKtaHubTournament, fetchKtaMeta, fetchKtaOpponents, fetchKtaTopTeams, fetchKtaTeam, fetchKtaTeamClasses, fetchKtaTeamComps,
  fetchKtaTeamMatches, fetchKtaTeamReport, fetchKtaTournaments, searchKtaTeams, type KtaFilters,
} from '../../../api/kta';

const STALE_MS = 5 * 60 * 1000;

export function useKtaTournaments() {
  return useQuery({ queryKey: ['kta', 'tournaments'], queryFn: fetchKtaTournaments, staleTime: STALE_MS });
}

export function useKtaTeamSearch(search: string) {
  const term = search.trim();
  return useQuery({
    queryKey: ['kta', 'team-search', term],
    queryFn:  () => searchKtaTeams(term),
    enabled:  term.length >= 2,
    staleTime: STALE_MS,
  });
}

export function useKtaTeam(teamId: number | null, filters: KtaFilters) {
  return useQuery({
    queryKey: ['kta', 'team', teamId, filters],
    queryFn:  () => fetchKtaTeam(teamId as number, filters),
    enabled:  teamId !== null,
    staleTime: STALE_MS,
    retry: (count, error: unknown) =>
      // a 404 (team not in the database) will not change by retrying
      !(typeof error === 'object' && error !== null && 'response' in error &&
        (error as { response?: { status?: number } }).response?.status === 404) && count < 2,
  });
}

export function useKtaTeamClasses(teamId: number | null, filters: KtaFilters, enabled = true) {
  return useQuery({
    queryKey: ['kta', 'team-classes', teamId, filters],
    queryFn:  () => fetchKtaTeamClasses(teamId as number, filters),
    enabled:  enabled && teamId !== null,
    staleTime: STALE_MS,
  });
}

export function useKtaTeamComps(teamId: number | null, filters: KtaFilters, enabled = true) {
  return useQuery({
    queryKey: ['kta', 'team-comps', teamId, filters],
    queryFn:  () => fetchKtaTeamComps(teamId as number, filters),
    enabled:  enabled && teamId !== null,
    staleTime: STALE_MS,
  });
}

export function useKtaTeamMatches(teamId: number | null, filters: KtaFilters, enabled = true) {
  return useQuery({
    queryKey: ['kta', 'team-matches', teamId, filters],
    queryFn:  () => fetchKtaTeamMatches(teamId as number, filters),
    enabled:  enabled && teamId !== null,
    staleTime: STALE_MS,
  });
}

export function useKtaOpponents(teamId: number | null, filters: KtaFilters, enabled = true) {
  return useQuery({
    queryKey: ['kta', 'team-opponents', teamId, filters],
    queryFn:  () => fetchKtaOpponents(teamId as number, filters),
    enabled:  enabled && teamId !== null,
    staleTime: STALE_MS,
  });
}

export function useKtaHeadToHead(teamId: number | null, opponentId: number | null, filters: KtaFilters) {
  return useQuery({
    queryKey: ['kta', 'h2h', teamId, opponentId, filters],
    queryFn:  () => fetchKtaHeadToHead(teamId as number, opponentId as number, filters),
    enabled:  teamId !== null && opponentId !== null,
    staleTime: STALE_MS,
  });
}

export function useKtaTeamReport(teamId: number | null, filters: KtaFilters, enabled = true) {
  return useQuery({
    queryKey: ['kta', 'team-report', teamId, filters],
    queryFn:  () => fetchKtaTeamReport(teamId as number, filters),
    enabled:  enabled && teamId !== null,
    staleTime: STALE_MS,
  });
}

export function useKtaMeta(filters: KtaFilters, enabled = true) {
  return useQuery({
    queryKey: ['kta', 'meta', filters],
    queryFn:  () => fetchKtaMeta(filters),
    enabled,
    staleTime: STALE_MS,
  });
}

export function useKtaClassDetail(breedId: number | null, filters: KtaFilters) {
  return useQuery({
    queryKey: ['kta', 'meta-class', breedId, filters],
    queryFn:  () => fetchKtaClassDetail(breedId as number, filters),
    enabled:  breedId !== null,
    staleTime: STALE_MS,
  });
}

export function useKtaTopTeams(filters: KtaFilters, enabled = true) {
  return useQuery({
    queryKey: ['kta', 'top-teams', filters],
    queryFn:  () => fetchKtaTopTeams(filters),
    enabled,
    staleTime: STALE_MS,
  });
}

export function useKtaHub() {
  return useQuery({ queryKey: ['kta', 'hub'], queryFn: fetchKtaHub, staleTime: STALE_MS });
}

export function useKtaHubTournament(tournamentId: number | null) {
  return useQuery({
    queryKey: ['kta', 'hub', tournamentId],
    queryFn:  () => fetchKtaHubTournament(tournamentId as number),
    enabled:  tournamentId !== null,
    staleTime: STALE_MS,
  });
}
