import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Compass, Loader2, ArrowRight, AlertCircle } from 'lucide-react';
import { api } from '../services/api';
import { DiscoveredProblem } from '../types';
import { SourceBadge } from '../components/SourceBadge';

const INDUSTRIES = [
  'Education',
  'Agriculture',
  'Healthcare',
  'Environment',
  'Transportation',
  'Manufacturing',
  'Cybersecurity',
  'Smart cities',
  'Accessibility',
  'Campus innovation',
];

export const ProblemDiscoveryPage: React.FC = () => {
  const navigate = useNavigate();
  const [selectedDomain, setSelectedDomain] = useState('Education');
  const [focusArea, setFocusArea] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<{
    domain: string;
    disclaimer: string;
    problems: DiscoveredProblem[];
    sourceMode?: string;
    warning?: string | null;
  } | null>(null);

  const handleDiscover = async (domainToUse = selectedDomain) => {
    setSelectedDomain(domainToUse);
    setError('');
    setLoading(true);
    try {
      const data = await api.discoverProblems({ domain: domainToUse, focusArea });
      setResult(data);
    } catch (err: any) {
      setError(err.message || 'Discovery failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
          Problem Discovery Engine
        </h1>
        <p className="text-sm text-slate-400">
          Select an industry or domain to surface solvable real-world problems and AI opportunities.
        </p>
      </div>

      <div className="glass-panel space-y-4 p-5 sm:p-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
          Select Industry / Domain
        </p>
        <div className="flex flex-wrap gap-2">
          {INDUSTRIES.map((ind) => (
            <button
              key={ind}
              type="button"
              onClick={() => setSelectedDomain(ind)}
              className={`rounded-xl border px-3.5 py-2 text-xs font-medium transition ${
                selectedDomain === ind
                  ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200 shadow-[0_0_16px_rgba(34,211,238,0.2)]'
                  : 'border-white/10 bg-slate-900/60 text-slate-300 hover:border-cyan-400/35'
              }`}
            >
              {ind}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={focusArea}
            onChange={(e) => setFocusArea(e.target.value)}
            placeholder="Optional focus area (e.g., rural clinics, lab safety, freshman onboarding)..."
            className="glass-input flex-1"
          />
          <button
            type="button"
            disabled={loading}
            onClick={() => handleDiscover(selectedDomain)}
            className="glow-btn shrink-0"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Compass className="h-4 w-4" />}
            {loading ? 'Scanning Domain...' : 'Discover Problems'}
          </button>
        </div>

        {error && <p className="text-xs text-rose-400">{error}</p>}
      </div>

      {result && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <SourceBadge sourceMode={result.sourceMode} warning={result.warning} />
            <div className="flex items-center gap-2 rounded-xl border border-amber-400/25 bg-amber-500/10 px-3 py-1.5 text-xs text-amber-200">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{result.disclaimer}</span>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {(result.problems || []).map((prob, i) => (
              <div key={i} className="glass-panel-hover flex flex-col justify-between p-5">
                <div className="space-y-3">
                  <span className="font-mono text-xs text-cyan-400">
                    OPPORTUNITY #{i + 1} • {result.domain}
                  </span>
                  <h2 className="font-display text-lg font-bold text-white">{prob.title}</h2>
                  <p className="text-xs leading-relaxed text-slate-300">{prob.problemDescription}</p>

                  <div className="space-y-1.5 rounded-xl border border-white/10 bg-slate-950/50 p-3 text-xs">
                    <p>
                      <strong className="text-cyan-300">People Affected:</strong>{' '}
                      <span className="text-slate-300">{prob.peopleAffected}</span>
                    </p>
                    <p>
                      <strong className="text-amber-300">Current Limitations:</strong>{' '}
                      <span className="text-slate-300">{prob.currentLimitations}</span>
                    </p>
                    <p>
                      <strong className="text-emerald-300">Potential Impact:</strong>{' '}
                      <span className="text-slate-300">{prob.potentialImpact}</span>
                    </p>
                    <p>
                      <strong className="text-violet-300">Prototype Feasibility:</strong>{' '}
                      <span className="text-slate-300">{prob.prototypeFeasibility}</span>
                    </p>
                  </div>

                  <div>
                    <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Possible AI Applications
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {(prob.possibleAIApplications || []).map((app, idx) => (
                        <span
                          key={idx}
                          className="rounded-full border border-violet-400/30 bg-violet-500/10 px-2.5 py-0.5 text-[11px] text-violet-200"
                        >
                          {app}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    navigate('/generator', {
                      state: {
                        problemStatement: `${prob.title}: ${prob.problemDescription}`,
                        domain: result.domain,
                      },
                    })
                  }
                  className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl border border-cyan-400/35 bg-cyan-500/10 px-4 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/20"
                >
                  Forge Idea from This Problem
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
