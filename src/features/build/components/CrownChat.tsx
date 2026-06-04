/***
Path: kingskolossium/src/features/build/components/CrownChat.tsx
Created by: Christopher Echevarria
Date of creation: 03Jun2026
Purpose and Description: Crown AI conversation UI. Renders message history,
                         prompt input, loading state, and error display.
                         Phase 0: raw text I/O. Phase 1 adds GeneratedEquipmentCards.
***/

import { useState, useRef, useEffect } from 'react';
import { useCrownStore } from '../stores/crownStore';
import { useHeaderStore } from '../../header/stores/headerStore';

export function CrownChat() {
  const { messages, isLoading, error, sendPrompt, clearMessages } = useCrownStore();
  const { language } = useHeaderStore();
  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to latest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;
    setInput('');
    sendPrompt(trimmed, language);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col min-h-[320px] max-h-[500px]">

      {/* ── Header ── */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/10">
        <div className="flex items-center gap-2">
          <span className="text-[#C9A84C] font-mono text-xs font-bold tracking-widest">
            ♛ CROWN AI
          </span>
          <span className="text-white/20 font-mono text-[9px] tracking-widest">PHASE 0</span>
        </div>
        <button
          onClick={clearMessages}
          className="text-white/25 hover:text-white/50 font-mono text-[10px] transition-colors duration-150"
        >
          Clear
        </button>
      </div>

      {/* ── Message list ── */}
      <div className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-3">

        {messages.length === 0 && !isLoading && (
          <p className="text-white/20 font-mono text-xs text-center mt-10 select-none">
            What are you building?
          </p>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`
              max-w-[82%] rounded-lg px-3 py-2 font-mono text-xs leading-relaxed
              ${msg.role === 'user'
                ? 'bg-[rgba(91,192,245,0.12)] border border-[#5BC0F5]/20 text-[#5BC0F5]'
                : 'bg-[rgba(201,168,76,0.09)] border border-[#C9A84C]/20 text-[#d4b96a]'
              }
            `}>
              {msg.role === 'crown' && (
                <span className="block text-[#C9A84C]/40 text-[9px] mb-1 tracking-widest">♛ CROWN</span>
              )}
              <span className="whitespace-pre-wrap break-words">{msg.content}</span>
            </div>
          </div>
        ))}

        {/* Loading bubble */}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-[rgba(201,168,76,0.09)] border border-[#C9A84C]/20 rounded-lg px-3 py-2">
              <span className="block text-[#C9A84C]/40 text-[9px] mb-1 tracking-widest">♛ CROWN</span>
              <span className="text-[#C9A84C]/50 font-mono text-xs animate-pulse">thinking…</span>
            </div>
          </div>
        )}

        {/* Error bubble */}
        {error && (
          <div className="bg-[rgba(226,75,74,0.08)] border border-[#E24B4A]/20 rounded-lg px-3 py-2">
            <span className="text-[#E24B4A] font-mono text-xs">{error}</span>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* ── Input row ── */}
      <div className="flex items-end gap-2 px-4 py-3 border-t border-white/10">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isLoading}
          placeholder="Ask Crown about your build… (Enter to send)"
          rows={2}
          className="
            flex-1 bg-transparent outline-none resize-none
            font-mono text-xs text-white/70 placeholder-white/20
            caret-[#C9A84C] leading-relaxed
            disabled:opacity-40
          "
        />
        <button
          onClick={handleSend}
          disabled={isLoading || !input.trim()}
          className={`
            flex-shrink-0 h-8 px-4 rounded-lg font-mono text-xs font-bold
            border transition-all duration-150
            ${isLoading || !input.trim()
              ? 'border-white/10 text-white/20 cursor-default'
              : 'border-[#C9A84C]/30 text-[#C9A84C] hover:bg-[rgba(201,168,76,0.12)] hover:border-[#C9A84C]/50'
            }
          `}
        >
          Send
        </button>
      </div>

    </div>
  );
}

export default CrownChat;