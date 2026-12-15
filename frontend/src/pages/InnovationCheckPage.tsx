import React, { useEffect, useState } from 'react';
import { ShieldAlert, Loader2, ExternalLink, AlertTriangle, CheckCircle, Sparkles } from 'lucide-react';
import { api } from '../services/api';
import { useApp } from '../context/AppContext';
import { SourceBadge } from '../components/SourceBadge';

export const InnovationCheckPage: React.FC = () => {
  const { activeIdea, activeInnovationCheck, setActiveInnovationCheck } = useApp();

  const [title, setTitle] = useState(activeIdea?.projectTitle || '');
  const [domain, setDomain] = useState('AI & Software');
  const [targetAudience, setTargetAudience] = useState(
    activeIdea?.targetUsers?.join(', ') || 'College students'
  );
  const [description, setDescription] = useState(
    activeIdea?.proposedSolution || activeIdea?.problemStatement || ''
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (activeIdea && !title) {
      setTitle(activeIdea.projectTitle);
      setDescription(activeIdea.proposedSolution || activeIdea.problemStatement);
    }
  }, [activeIdea, title]);

  const handleCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.innovationCheck({
        title,
        description,
        domain,
        targetAudience,
      });
      setActiveInnovationCheck(res);
    } catch (err: any) {
      setError(err.message || 'Innovation check failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
          Innovation Check — Idea Comparison Engine
        </h1>
        <p className="text-sm text-slate-400">
          Compare your concept against live external references to spot shared patterns and
          differentiation opportunities.
        </p>
      </div>

      {/* Mandatory Legal/Patent Disclaimer */}
      <div className="flex items-start gap-3 rounded-2xl border border-amber-400/35 bg-amber-500/10 p-4 text-xs text-amber-200">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
        <div>
          <p className="font-semibold text-amber-100">
            Preliminary Innovation Research — Not a Patentability Assessment
          </p>
          <p className="mt-1 leading-relaxed text-amber-200/90">
            IDEA FORGE AI never claims an idea is completely original, patentable, or legally
            available. Use this dashboard for early feature differentiation and always consult formal
            patent registries (USPTO, WIPO, Espacenet) and domain literature for legal checks.
          </p>
        </div>
      </div>

      <form onSubmit={handleCheck} className="glass-panel space-y-4 p-5 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-medium text-slate-300">Idea Title *</label>
            <input
              required
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., AI Campus Lab Equipment & Mentor Matcher"
              className="glass-input"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">Domain</label>
            <input
              type="text"
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              className="glass-input"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-300">
            Concept Description & Proposed Mechanism *
          </label>
          <textarea
            required
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe how your solution works, key features, and who uses it..."
            className="glass-input"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <input
            type="text"
            value={targetAudience}
            onChange={(e) => setTargetAudience(e.target.value)}
            placeholder="Target audience"
            className="glass-input max-w-xs"
          />
          <button type="submit" disabled={loading} className="glow-btn">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldAlert className="h-4 w-4" />}
            {loading ? 'Querying Sources & Analyzing...' : 'Run Innovation Check'}
          </button>
        </div>
        {error && <p className="text-xs text-rose-400">{error}</p>}
      </form>

      {activeInnovationCheck && (
        <div className="space-y-5">
          <SourceBadge
            sourceMode={activeInnovationCheck.sourceMode}
            warning={activeInnovationCheck.warning}
          />

          <div className="glass-panel p-5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
              Proposed Idea Summary
            </h2>
            <p className="mt-2 text-sm text-white">{activeInnovationCheck.proposedIdeaSummary}</p>
            <p className="mt-2 text-xs text-amber-300">{activeInnovationCheck.disclaimer}</p>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            {/* Similar Existing Solutions */}
            <div className="glass-panel p-5">
              <h3 className="font-display text-base font-semibold text-white">
                Similar Existing Solutions & Concepts
              </h3>
              <div className="mt-3 space-y-3">
                {(activeInnovationCheck.similarExistingSolutions || []).map((sol, idx) => (
                  <div key={idx} className="rounded-xl border border-white/10 bg-slate-950/60 p-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-cyan-200">{sol.name}</p>
                        <span className="text-[11px] text-violet-300">{sol.category}</span>
                      </div>
                      {sol.url && (
                        <a
                          href={sol.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2 py-1 text-[11px] text-cyan-300 hover:border-cyan-400/50"
                        >
                          Source <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                    <p className="mt-1.5 text-xs text-slate-300">{sol.summary}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Shared vs Differentiating Features */}
            <div className="space-y-4">
              <div className="glass-panel p-5">
                <h3 className="font-display text-base font-semibold text-white">
                  Shared Features (Common Baseline)
                </h3>
                <ul className="mt-2 space-y-1.5 text-xs text-slate-300">
                  {(activeInnovationCheck.sharedFeatures || []).map((f, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="glass-panel p-5">
                <h3 className="font-display text-base font-semibold text-cyan-200">
                  Differentiating Opportunities
                </h3>
                <ul className="mt-2 space-y-1.5 text-xs text-slate-200">
                  {(activeInnovationCheck.differentiatingOpportunities || []).map((d, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-400" />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="glass-panel p-5">
              <h3 className="font-display text-base font-semibold text-white">
                Suggested Concept Improvements
              </h3>
              <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs text-slate-300">
                {(activeInnovationCheck.suggestedImprovements || []).map((imp, i) => (
                  <li key={i}>{imp}</li>
                ))}
              </ul>
            </div>

            <div className="glass-panel p-5">
              <h3 className="font-display text-base font-semibold text-white">
                Verified Research References
              </h3>
              {activeInnovationCheck.researchReferences?.length ? (
                <ul className="mt-2 space-y-2 text-xs">
                  {activeInnovationCheck.researchReferences.map((ref, i) => (
                    <li key={i} className="rounded-lg border border-white/10 bg-slate-950/50 p-2.5">
                      <p className="font-medium text-slate-200">{ref.title}</p>
                      <div className="mt-1 flex items-center justify-between text-[11px] text-slate-400">
                        <span>
                          {ref.source}
                          {ref.year ? ` • ${ref.year}` : ''}
                        </span>
                        {ref.url && (
                          <a
                            href={ref.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-cyan-300 hover:underline"
                          >
                            Open <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-xs text-slate-400">
                  No external reference links returned for this query. Try broader technical keywords.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
