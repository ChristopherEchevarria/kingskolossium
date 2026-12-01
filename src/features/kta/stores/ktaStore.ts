/***
 * Path: /kingskolossium/src/features/kta/stores/ktaStore.ts
 * Created by: Christopher Echevarria
 * Date of creation: 01Dec2026
 * Purpose and Description: Zustand store for KTA Insight viewer choices, kept between visits: which team
 *   tabs are hidden. (The tournament selection lives in the URL, ?t=, so links can be shared.)
 * Updated: 01Dec2026 - 'h2h' (head-to-head) tab.
 * Updated: 01Dec2026 - 'report' (scouting report) tab.
 * Updated: 01Dec2026 - event-tag exclusion removed: the tag chips now edit the URL tournament selection.
 ***/

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type KtaTab = 'overview' | 'report' | 'classes' | 'comps' | 'matches' | 'h2h';
export const KTA_TABS: KtaTab[] = ['overview', 'report', 'classes', 'comps', 'matches', 'h2h'];

interface KtaState {
  hiddenTabs: KtaTab[];

  toggleTab: (tab: KtaTab) => void;
}

export const useKtaStore = create<KtaState>()(
  persist(
    (set) => ({
      hiddenTabs: [],

      // at least one tab always stays visible
      toggleTab: (tab) => set((s) => {
        if (s.hiddenTabs.includes(tab)) return { hiddenTabs: s.hiddenTabs.filter((x) => x !== tab) };
        if (s.hiddenTabs.length >= KTA_TABS.length - 1) return {};
        return { hiddenTabs: [...s.hiddenTabs, tab] };
      }),
    }),
    { name: 'kk_kta' },   // localStorage key
  ),
);
