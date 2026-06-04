/***
Path: kingskolossium/src/api/ai.ts
Created by: Christopher Echevarria
Date of creation: 03Jun2026
Purpose and Description: Frontend API module for Crown AI. Phase 0 — raw prompt I/O.
                         JWT auto-attached by apiClient interceptor. 30s timeout for
                         Ollama inference. Phase 1 will add submitRating().
***/

import { apiClient } from './client';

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