import React, { useState } from 'react';
import { Code2, Loader2, Copy, Check, AlertCircle } from 'lucide-react';
import { api } from '../services/api';
import { useApp } from '../context/AppContext';
import { SourceBadge } from '../components/SourceBadge';

export const PrototypeBuilderPage: React.FC = () => {
  const { activeIdea, activePrototype, setActivePrototype } = useApp();
  const [title, setTitle] = useState(activeIdea?.projectTitle || '');
  const [summary, setSummary] = useState(activeIdea?.proposedSolution || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleBuildPlan = async () => {
    setError('');
    setLoading(true);
    try {
      const idea = activeIdea && (!title || title === activeIdea.projectTitle)
        ? activeIdea
        : {
            projectTitle: title || 'AI Innovation Prototype',
            proposedSolution: summary || 'Rapid full-stack student prototype',
          };
      const res = await api.generatePrototype(idea);
      setActivePrototype(res);
    } catch (err: any) {
      setError(err.message || 'Prototype plan generation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
          AI Prototype Builder
        </h1>
        <p className="text-sm text-slate-400">
          Convert your concept into an organized folder structure, API contracts, milestones, and copyable starter code.
        </p>
      </div>

      <div className="glass-panel space-y-4 p-5">
        <div className="grid gap-4 md:grid-cols-2">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Project Title (auto-filled if active idea selected)"
            className="glass-input"
          />
          <input
            type="text"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Core prototype objective..."
            className="glass-input"
          />
        </div>
        <div className="flex items-center justify-between">
          {error ? <p className="text-xs text-rose-400">{error}</p> : <span />}
          <button type="button" onClick={handleBuildPlan} disabled={loading} className="glow-btn">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Code2 className="h-4 w-4" />}
            {loading ? 'Generating Prototype Kit...' : 'Generate Prototype Plan'}
          </button>
        </div>
      </div>

      {activePrototype && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <SourceBadge sourceMode={activePrototype.sourceMode} warning={activePrototype.warning} />
            <div className="flex items-center gap-2 rounded-xl border border-amber-400/30 bg-amber-500/10 px-3 py-1.5 text-xs text-amber-200">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{activePrototype.disclaimer}</span>
            </div>
          </div>

          {/* Folder Structure & Required Files */}
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="glass-panel p-5">
              <div className="mb-2 flex items-center justify-between">
                <h2 className="font-display text-sm font-semibold text-white">Folder Structure</h2>
                <button
                  type="button"
                  onClick={() => handleCopy('folder', activePrototype.folderStructure)}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1 text-xs text-slate-300 hover:border-cyan-400/40"
                >
                  {copiedKey === 'folder' ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  Copy
                </button>
              </div>
              <pre className="overflow-x-auto rounded-xl bg-slate-950/80 p-3.5 font-mono text-xs text-cyan-200">
                {activePrototype.folderStructure}
              </pre>
            </div>

            <div className="glass-panel p-5">
              <h2 className="mb-3 font-display text-sm font-semibold text-white">
                Required Files & Milestones
              </h2>
              <div className="space-y-2 text-xs">
                {(activePrototype.requiredFiles || []).map((f, i) => (
                  <div key={i} className="rounded-lg border border-white/10 bg-slate-950/50 p-2.5">
                    <span className="font-mono text-cyan-300">{f.path}</span>
                    <p className="mt-0.5 text-slate-400">{f.purpose}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Installation & Milestones */}
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="glass-panel p-5 text-xs">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-semibold text-white">Installation Instructions</h3>
                <button
                  type="button"
                  onClick={() =>
                    handleCopy('install', (activePrototype.installationInstructions || []).join('\n'))
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1 text-xs text-slate-300 hover:border-cyan-400/40"
                >
                  {copiedKey === 'install' ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  Copy
                </button>
              </div>
              <ol className="mt-3 space-y-2 font-mono text-slate-200">
                {(activePrototype.installationInstructions || []).map((cmd, i) => (
                  <li key={i} className="rounded-lg border border-white/10 bg-slate-950/70 px-3 py-2">
                    {cmd}
                  </li>
                ))}
              </ol>
            </div>

            <div className="glass-panel p-5 text-xs">
              <h3 className="font-display text-sm font-semibold text-white">Development Milestones</h3>
              <div className="mt-3 space-y-2.5">
                {(activePrototype.developmentMilestones || []).map((m, i) => (
                  <div key={i} className="rounded-lg border border-white/10 bg-slate-950/50 p-3">
                    <p className="font-semibold text-cyan-300">{m.milestone}</p>
                    <p className="mt-1 text-slate-300">{m.deliverables}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* API Contracts */}
          <div className="glass-panel p-5">
            <h3 className="mb-3 font-display text-sm font-semibold text-white">Sample API Contracts</h3>
            <div className="grid gap-4 md:grid-cols-2">
              {(activePrototype.sampleApiContracts || []).map((c, i) => (
                <div key={i} className="rounded-xl border border-white/10 bg-slate-950/60 p-3.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-mono font-semibold text-violet-300">{c.endpoint}</p>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(
                          `api_${i}`,
                          `${c.endpoint}\n\nRequest:\n${c.requestExample}\n\nResponse:\n${c.responseExample}`
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2 py-0.5 text-[11px] text-slate-300 hover:border-cyan-400/40"
                    >
                      {copiedKey === `api_${i}` ? (
                        <Check className="h-3 w-3 text-emerald-400" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                      Copy
                    </button>
                  </div>
                  <p className="mt-2 text-[11px] text-slate-400">Request:</p>
                  <pre className="mt-1 overflow-x-auto rounded bg-slate-900 p-2 font-mono text-[11px] text-slate-200">
                    {c.requestExample}
                  </pre>
                  <p className="mt-2 text-[11px] text-slate-400">Response:</p>
                  <pre className="mt-1 overflow-x-auto rounded bg-slate-900 p-2 font-mono text-[11px] text-emerald-200">
                    {c.responseExample}
                  </pre>
                </div>
              ))}
            </div>
          </div>

          {/* Copyable Starter Code */}
          <div className="space-y-4">
            <h3 className="font-display text-base font-semibold text-white">Starter Code</h3>
            {(activePrototype.starterCode || []).map((snippet, idx) => (
              <div key={idx} className="glass-panel p-4">
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-cyan-300">
                    {snippet.title}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(`code_${idx}`, snippet.code)}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1 text-xs text-slate-300 hover:border-cyan-400/40"
                  >
                    {copiedKey === `code_${idx}` ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" /> Copy Code
                      </>
                    )}
                  </button>
                </div>
                <pre className="overflow-x-auto rounded-xl bg-slate-950/90 p-4 font-mono text-xs leading-relaxed text-slate-200">
                  {snippet.code}
                </pre>
              </div>
            ))}
          </div>

          {/* Testing & Deployment */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="glass-panel p-5 text-xs">
              <h3 className="font-display text-sm font-semibold text-white">Testing Instructions</h3>
              <ul className="mt-2 list-disc space-y-1.5 pl-4 text-slate-300">
                {(activePrototype.testingInstructions || []).map((t, i) => (
                  <li key={i}>{t}</li>
                ))}
              </ul>
            </div>
            <div className="glass-panel p-5 text-xs">
              <h3 className="font-display text-sm font-semibold text-white">Deployment Guide</h3>
              <ul className="mt-2 list-disc space-y-1.5 pl-4 text-slate-300">
                {(activePrototype.deploymentGuide || []).map((d, i) => (
                  <li key={i}>{d}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
