import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Lightbulb,
  Loader2,
  BookmarkPlus,
  Scale,
  Cpu,
  Code2,
  ShieldAlert,
  CheckCircle2,
} from 'lucide-react';
import { api } from '../services/api';
import { useApp } from '../context/AppContext';
import { IdeaConcept } from '../types';
import { SourceBadge } from '../components/SourceBadge';
import { useLocalDraft } from '../hooks/useLocalDraft';

const DOMAINS = [
  'Education',
  'Healthcare',
  'Agriculture',
  'Environment',
  'Transportation',
  'Manufacturing',
  'Cybersecurity',
  'Smart Cities',
  'Accessibility',
  'Campus Innovation',
];

export const IdeaGeneratorPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    user,
    generatedIdeas,
    setGeneratedIdeas,
    setActiveIdea,
    comparisonQueue,
    toggleComparisonIdea,
    saveIdeaToWorkspace,
  } = useApp();

  const prefill = (location.state as any) || {};
  const [problemStatement, setProblemStatement] = useLocalDraft<string>(
    'ideaforge_draft_problem',
    prefill.problemStatement || ''
  );
  const [domain, setDomain] = useState(prefill.domain || 'Campus Innovation');
  const [targetAudience, setTargetAudience] = useState('College students & faculty');
  const [preferredTech, setPreferredTech] = useState('React, Node.js, Gemini AI, Firebase');
  const [budgetRange, setBudgetRange] = useState('Low / Student Prototype ($0 - $100)');
  const [developmentTime, setDevelopmentTime] = useState('4-6 weeks');
  const [difficultyLevel, setDifficultyLevel] = useState('Intermediate');
  const [count, setCount] = useState(2);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [meta, setMeta] = useState<{ sourceMode?: string; warning?: string | null }>({});
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (prefill.problemStatement) setProblemStatement(prefill.problemStatement);
    if (prefill.domain) setDomain(prefill.domain);
  }, [prefill.problemStatement, prefill.domain]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.generateIdeas({
        problemStatement,
        domain,
        targetAudience,
        preferredTech,
        budgetRange,
        developmentTime,
        difficultyLevel,
        count,
      });
      setGeneratedIdeas(res.ideas || []);
      if (res.ideas?.[0]) setActiveIdea(res.ideas[0]);
      setMeta({ sourceMode: res.sourceMode, warning: res.warning });
    } catch (err: any) {
      setError(err.message || 'Failed to generate ideas');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (idea: IdeaConcept) => {
    if (!user) {
      navigate('/auth', { state: { message: 'Sign in to save ideas to your Innovation Workspace.' } });
      return;
    }
    try {
      await saveIdeaToWorkspace(idea, { domain });
      setSavedIds((prev) => ({ ...prev, [idea.id]: true }));
    } catch (err: any) {
      setError(err.message || 'Could not save project');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
            AI Idea Generator
          </h1>
          <p className="text-sm text-slate-400">
            Transform a real problem into 14-point structured, research-ready project concepts.
          </p>
        </div>
        {comparisonQueue.length > 0 && (
          <button
            type="button"
            onClick={() => navigate('/compare')}
            className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-4 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25"
          >
            <Scale className="h-4 w-4" />
            Compare Selected ({comparisonQueue.length}/3)
          </button>
        )}
      </div>

      {/* Intake Form */}
      <form onSubmit={handleGenerate} className="glass-panel space-y-4 p-5 sm:p-6">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-300">
            Problem Statement *
          </label>
          <textarea
            required
            rows={3}
            value={problemStatement}
            onChange={(e) => setProblemStatement(e.target.value)}
            placeholder="e.g., Students struggle to find verified lab equipment availability and peer mentors across campus departments..."
            className="glass-input"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">Domain / Industry</label>
            <select value={domain} onChange={(e) => setDomain(e.target.value)} className="glass-input">
              {DOMAINS.map((d) => (
                <option key={d} value={d} className="bg-slate-950">
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">Target Audience</label>
            <input
              type="text"
              value={targetAudience}
              onChange={(e) => setTargetAudience(e.target.value)}
              className="glass-input"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">Preferred Technology</label>
            <input
              type="text"
              value={preferredTech}
              onChange={(e) => setPreferredTech(e.target.value)}
              className="glass-input"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">Budget Range</label>
            <select value={budgetRange} onChange={(e) => setBudgetRange(e.target.value)} className="glass-input">
              <option className="bg-slate-950">Low / Student Prototype ($0 - $100)</option>
              <option className="bg-slate-950">Moderate / Hackathon Team ($100 - $500)</option>
              <option className="bg-slate-950">Grant / Lab Funded ($500 - $2,500)</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">Development Time</label>
            <select value={developmentTime} onChange={(e) => setDevelopmentTime(e.target.value)} className="glass-input">
              <option className="bg-slate-950">48-hour Hackathon</option>
              <option className="bg-slate-950">2-3 weeks</option>
              <option className="bg-slate-950">4-6 weeks</option>
              <option className="bg-slate-950">1 Semester (12-16 weeks)</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">Difficulty</label>
              <select value={difficultyLevel} onChange={(e) => setDifficultyLevel(e.target.value)} className="glass-input">
                <option className="bg-slate-950">Beginner</option>
                <option className="bg-slate-950">Intermediate</option>
                <option className="bg-slate-950">Advanced</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">Ideas</label>
              <select
                value={count}
                onChange={(e) => setCount(Number(e.target.value))}
                className="glass-input"
              >
                <option value={1} className="bg-slate-950">1 Concept</option>
                <option value={2} className="bg-slate-950">2 Concepts</option>
                <option value={3} className="bg-slate-950">3 Concepts</option>
              </select>
            </div>
          </div>
        </div>

        {error && <p className="text-xs text-rose-400">{error}</p>}

        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
          <SourceBadge sourceMode={meta.sourceMode} warning={meta.warning} />
          <button type="submit" disabled={loading} className="glow-btn ml-auto">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lightbulb className="h-4 w-4" />}
            {loading ? 'Synthesizing Concepts...' : 'Forge AI Ideas'}
          </button>
        </div>
      </form>

      {/* Generated Ideas Output */}
      <div className="space-y-6">
        {generatedIdeas.map((idea, index) => {
          const inCompare = comparisonQueue.some(
            (i) => i.id === idea.id || i.projectTitle === idea.projectTitle
          );
          return (
            <div key={idea.id || index} className="glass-panel holographic-border p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-4">
                <div>
                  <span className="text-xs font-mono text-cyan-400">
                    CONCEPT #{index + 1} • 12. Estimated Complexity: {idea.estimatedComplexity}
                  </span>
                  <h2 className="mt-1 font-display text-xl font-bold text-white">
                    1. {idea.projectTitle}
                  </h2>
                  <p className="mt-1 text-sm text-cyan-200/90">2. {idea.tagline}</p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => toggleComparisonIdea(idea)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                      inCompare
                        ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                        : 'border-white/15 bg-slate-900/70 text-slate-300 hover:border-cyan-400/40'
                    }`}
                  >
                    <Scale className="h-3.5 w-3.5" />
                    {inCompare ? 'In Compare Lab' : 'Add to Compare'}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSave(idea)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-3 py-1.5 text-xs font-medium text-emerald-200 hover:bg-emerald-500/25"
                  >
                    {savedIds[idea.id] ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" /> Saved
                      </>
                    ) : (
                      <>
                        <BookmarkPlus className="h-3.5 w-3.5" /> Save Project
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* 14-Field Structured Details */}
              <div className="mt-5 grid gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-white/10 bg-slate-950/50 p-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
                    3-4. Problem & Existing Analysis
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">
                    <strong className="text-white">Problem:</strong> {idea.problemStatement}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-400">
                    <strong className="text-slate-200">Existing Gaps:</strong> {idea.existingProblemAnalysis}
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-slate-950/50 p-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-violet-300">
                    5-6. Proposed Solution & USP
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">{idea.proposedSolution}</p>
                  <p className="mt-2 text-xs leading-relaxed text-cyan-200/90">
                    <strong>USP:</strong> {idea.innovationAndUSP}
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-slate-950/50 p-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
                    7-8. Target Users & Key Features
                  </h3>
                  <p className="mt-2 text-xs text-slate-300">
                    <strong className="text-white">Users:</strong> {(idea.targetUsers || []).join(', ')}
                  </p>
                  <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-300">
                    {(idea.keyFeatures || []).map((f, i) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-white/10 bg-slate-950/50 p-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-violet-300">
                    9-10. AI Tech & Suggested Stack
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {(idea.aiTechnologiesInvolved || []).map((t, i) => (
                      <span
                        key={i}
                        className="rounded-full border border-cyan-400/30 bg-cyan-500/10 px-2.5 py-0.5 text-[11px] text-cyan-200"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                  <div className="mt-3 space-y-1 text-xs text-slate-300">
                    <p><strong>Frontend:</strong> {(idea.suggestedTechnologyStack?.frontend || []).join(', ')}</p>
                    <p><strong>Backend:</strong> {(idea.suggestedTechnologyStack?.backend || []).join(', ')}</p>
                    <p><strong>Database:</strong> {(idea.suggestedTechnologyStack?.database || []).join(', ')}</p>
                    <p><strong>AI:</strong> {(idea.suggestedTechnologyStack?.ai || []).join(', ')}</p>
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-slate-950/50 p-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
                    11. Implementation Roadmap
                  </h3>
                  <div className="mt-2 space-y-2">
                    {(idea.implementationRoadmap || []).map((phase, i) => (
                      <div key={i} className="text-xs">
                        <p className="font-semibold text-white">
                          {phase.phase} <span className="text-cyan-400">({phase.duration})</span>
                        </p>
                        <p className="text-slate-400">{(phase.tasks || []).join(' • ')}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-slate-950/50 p-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                    13-14. Demo Plan & Potential Limitations
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">
                    <strong className="text-white">Demo Plan:</strong> {idea.prototypeDemonstrationPlan}
                  </p>
                  <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-amber-200/85">
                    {(idea.potentialLimitations || []).map((lim, i) => (
                      <li key={i}>{lim}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Next-Stage Pipeline Actions */}
              <div className="mt-5 flex flex-wrap gap-2.5 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setActiveIdea(idea);
                    navigate('/innovation-check');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-slate-900/80 px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-cyan-400/50"
                >
                  <ShieldAlert className="h-3.5 w-3.5 text-amber-300" />
                  Run Innovation Check
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveIdea(idea);
                    navigate('/architect');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-slate-900/80 px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-cyan-400/50"
                >
                  <Cpu className="h-3.5 w-3.5 text-cyan-300" />
                  Open in Project Architect
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveIdea(idea);
                    navigate('/prototype');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-slate-900/80 px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-cyan-400/50"
                >
                  <Code2 className="h-3.5 w-3.5 text-violet-300" />
                  Build Prototype Plan
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
