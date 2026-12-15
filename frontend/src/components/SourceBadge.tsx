import React from 'react';
import { Sparkles, Cpu, ShieldCheck } from 'lucide-react';

interface SourceBadgeProps {
  sourceMode?: string;
  warning?: string | null;
}

export const SourceBadge: React.FC<SourceBadgeProps> = ({ sourceMode, warning }) => {
  if (!sourceMode && !warning) return null;

  const isLiveGemini = sourceMode === 'gemini-api';
  const isVerifiedExternal = sourceMode === 'external-academic-apis';

  return (
    <div className="flex flex-col gap-1.5">
      <div className="inline-flex w-fit items-center gap-1.5 rounded-full border border-white/15 bg-slate-900/80 px-3 py-1 text-xs">
        {isLiveGemini ? (
          <>
            <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
            <span className="text-cyan-200">Generated via Live Gemini API</span>
          </>
        ) : isVerifiedExternal ? (
          <>
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            <span className="text-emerald-200">Verified External Academic Indices</span>
          </>
        ) : (
          <>
            <Cpu className="h-3.5 w-3.5 text-violet-300" />
            <span className="text-violet-200">Structured Local Synthesizer (Add GEMINI_API_KEY for live LLM)</span>
          </>
        )}
      </div>
      {warning && (
        <p className="text-xs text-amber-300/90">{warning}</p>
      )}
    </div>
  );
};
