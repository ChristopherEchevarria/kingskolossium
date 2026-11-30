/***
Path: kingskolossium/src/features/build/stores/crownStore.ts
Created by: Christopher Echevarria
Date of creation: 03Jun2026
Updated: 30Jun2026 — Phase 1: replaced chat I/O with Set Builder state.
                     Stores AIResponse (aiResults + crownSessionId) and
                     exposes generateBuild() which calls /api/ai/set-builder.
Purpose and Description: Zustand store for Crown AI panel — open/close, loading,
                         error, and Phase 1 set builder results.
***/

import { create } from 'zustand';
import { requestSetBuild } from '../../../api/ai';
import type { GeneratedSet, SetBuilderRequest } from '../../../api/ai';

interface CrownState {
  // ── Panel ─────────────────────────────────────────────────────────────────
  isOpen:         boolean;

  // ── Generate state ────────────────────────────────────────────────────────
  isLoading:      boolean;
  error:          string | null;

  // ── Results ───────────────────────────────────────────────────────────────
  aiResults:      GeneratedSet[] | null;
  crownSessionId: string | null;

  // ── Actions ───────────────────────────────────────────────────────────────
  toggleCrown:    () => void;
  closeCrown:     () => void;
  clearResults:   () => void;
  generateBuild:  (request: SetBuilderRequest) => Promise<void>;
}

export const useCrownStore = create<CrownState>((set) => ({
  isOpen:         false,
  isLoading:      false,
  error:          null,
  aiResults:      null,
  crownSessionId: null,

  toggleCrown:  () => set((s) => ({ isOpen: !s.isOpen })),
  closeCrown:   () => set({ isOpen: false }),
  clearResults: () => set({ aiResults: null, crownSessionId: null, error: null }),

  generateBuild: async (request) => {
    console.log('[Crown] → sending request', request);
    set({ isLoading: true, error: null, aiResults: null, crownSessionId: null });

    try {
      const data = await requestSetBuild(request);

      console.log('[Crown] ← full response:', data);
      console.log(`[Crown] session_id: ${data.session_id}  |  sets: ${data.sets?.length}  |  latency: ${data.latency_ms}ms`);
      data.sets?.forEach(s => {
        console.log(`[Crown]   rank ${s.rank}: ${s.name}  AP=${s.total_ap}  constrained=${s.constraint_item_ids}`);
        console.log(`[Crown]   slots:`, s.slots);
      });

      set({
        aiResults:      data.sets,
        crownSessionId: data.session_id,
        isLoading:      false,
      });

      console.log('[Crown] state updated — aiResults set, isLoading false');
    } catch (err: any) {
      console.error('[Crown] request failed:', err);
      console.error('[Crown] response data:', (err as any)?.response?.data);
      const detail = (err as any)?.response?.data?.detail ?? 'Crown is temporarily unavailable.';
      set({ isLoading: false, error: detail });
    }
  },
}));

export default useCrownStore;