/***
Path: kingskolossium/src/features/build/stores/crownStore.ts
Created by: Christopher Echevarria
Date of creation: 03Jun2026
Purpose and Description: Zustand store for Crown AI panel — open/close state,
                         message history, loading and error states. sendPrompt()
                         calls ai.ts and appends both user and Crown messages.
                         Phase 1 will add session_id tracking for star ratings.
***/

import { create } from 'zustand';
import { requestCrownPrompt } from '../../../api/ai';
import type { Language } from '../../header/stores/headerStore';

export interface CrownMessage {
  id:        string;
  role:      'user' | 'crown';
  content:   string;
  timestamp: Date;
}

interface CrownState {
  isOpen:    boolean;
  messages:  CrownMessage[];
  isLoading: boolean;
  error:     string | null;

  toggleCrown:   () => void;
  closeCrown:    () => void;
  clearMessages: () => void;
  sendPrompt:    (prompt: string, language: Language) => Promise<void>;
}

export const useCrownStore = create<CrownState>((set) => ({
  isOpen:    false,
  messages:  [],
  isLoading: false,
  error:     null,

  toggleCrown:   () => set((s) => ({ isOpen: !s.isOpen })),
  closeCrown:    () => set({ isOpen: false }),
  clearMessages: () => set({ messages: [], error: null }),

  sendPrompt: async (prompt, language) => {
    // Push user message immediately so the UI feels responsive
    const userMsg: CrownMessage = {
      id:        crypto.randomUUID(),
      role:      'user',
      content:   prompt,
      timestamp: new Date(),
    };
    set((s) => ({ messages: [...s.messages, userMsg], isLoading: true, error: null }));

    try {
      const data = await requestCrownPrompt({ prompt, language });

      const crownMsg: CrownMessage = {
        id:        crypto.randomUUID(),
        role:      'crown',
        content:   data.response,
        timestamp: new Date(),
      };
      set((s) => ({ messages: [...s.messages, crownMsg], isLoading: false }));

    } catch (err: any) {
      // Show the backend's detail message if available, otherwise generic fallback
      const detail = err?.response?.data?.detail ?? 'Crown is temporarily unavailable.';
      set({ isLoading: false, error: detail });
    }
  },
}));
