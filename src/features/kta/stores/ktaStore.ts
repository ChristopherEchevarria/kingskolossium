/***
 * Path: /kingskolossium/src/features/kta/stores/ktaStore.ts
 * Created by: Christopher Echevarria
 * Date of creation: 01Dec2026
 * Purpose and Description: Zustand store for KTA Insight viewer choices, kept between visits:
 *   which event tags are left out (all events are included by default) and which tabs are hidden.
 * Updated: 01Dec2026 - 'h2h' (head-to-head) tab.
 * Updated: 01Dec2026 - 'report' (scouting report) tab.
 ***/

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type KtaTab = 'overview' | 'report' | 'classes' | 'comps' | 'matches' | 'h2h';
export const KTA_TABS: KtaTab[] = ['overview', 'report', 'classes', 'comps', 'matches', 'h2h'];

interface KtaState {
  excludedTags: string[];
  hiddenTabs:   KtaTab[];

  toggleTag: (tag: string) => void;
  toggleTab: (tab: KtaTab) => void;
}

export const useKtaStore = create<KtaState>()(
  persist(
    (set) => ({
      excludedTags: [],
      hiddenTabs:   [],

      toggleTag: (tag) => set((s) => ({
        excludedTags: s.excludedTags.includes(tag)
          ? s.excludedTags.filter((x) => x !== tag)
          : [...s.excludedTags, tag].sort(),
      })),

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
