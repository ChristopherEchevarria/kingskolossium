/***
Path: kingskolossium/src/api/ai.ts
Created by: Christopher Echevarria
Date of creation: 03Jun2026
Purpose and Description: Frontend API module for Crown AI. Phase 0 — raw prompt I/O.
                         JWT auto-attached by apiClient interceptor. 30s timeout for
                         Ollama inference. Phase 1 will add submitRating().
***/

import { apiClient } from './client';
import type { MappedEffect } from './equipment';


export interface CrownPromptRequest {
  prompt:   string;
  language: 'en' | 'fr' | 'es';
}

export interface CrownPromptResponse {
  response:   string;
  session_id: string;
  model:      string;
}

export async function requestCrownPrompt(
  payload: CrownPromptRequest
): Promise<CrownPromptResponse> {
  const res = await apiClient.post('/api/ai/prompt', payload, {
    timeout: 30000, // 30s — Ollama 8B can take 10-25s on first token
  });
  return res.data;
}

export interface LockedSlot {
  slot_key: string;   // "Amulet" | "Ring1" | "Ring2" | "Helmet" | "Dofus1" etc.
  item_id:  number;
  icon_id:  number | null; // forwarded so router can build SlotItem without a DB lookup
  name:     string;
}

/** Phase 2 only — observed stat from screenshot. Empty array in Phase 1. */
export interface StatConstraint {
  element_id:     number;
  observed_value: number;
}

export interface SetBuilderRequest {
  locked_slots:    LockedSlot[];
  element_ids:     number[];
  stat_constraints: StatConstraint[];   // [] in Phase 1, populated in Phase 2
  optional_text:   string;
  language:        'en' | 'fr' | 'es';
  breed_id:        number;
  character_level: number;
}

export interface SlotItem {
  item_id:          number;
  icon_id:          number | null;
  name:             string;
  level:            number;
  type_id:          number | null;
  parent_set_id:    number | null;
  parent_set_name:  string | null;
  effects:          MappedEffect[];
  ap_cost:          number;
  crit_hit_prob:    number;
  crit_hit_bonus:   number;
}

export interface GeneratedSet {
  rank:                number;
  name:                string;
  rationale:           string;
  slots:               Record<string, SlotItem | null>;   // ← was Record<string, number | null>
  constraint_item_ids: number[];
  total_ap:            number;
  total_mp:            number;
  element_score:       number;
}

export interface AIResponse {
  session_id:  string;
  sets:        GeneratedSet[];
  model:       string;
  latency_ms:  number;
}

export interface RatingRequest {
  session_id: string;
  card_rank:  number;
  rating:     number;
  entity_ids: number[];
}

export interface RatingResponse {
  success: boolean;
  message: string;
}

export async function requestSetBuild(
  payload: SetBuilderRequest
): Promise<AIResponse> {
  const res = await apiClient.post('/api/ai/set-builder', payload, {
    timeout: 180000,   // RAG + Ollama 8B can take up to 45s
  });
  return res.data;
}

export async function submitRating(
  payload: RatingRequest
): Promise<RatingResponse> {
  const res = await apiClient.post('/api/ai/rate', payload);
  return res.data;
}