import React, { useState } from 'react';
import { Scale, Loader2, Plus, Trash2, AlertCircle } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from 'recharts';
import { api } from '../services/api';
import { useApp } from '../context/AppContext';
import { ComparisonReport } from '../types';
import { SourceBadge } from '../components/SourceBadge';

const TIER_VISUAL_MAP: Record<string, number> = {
  High: 4,
  'Moderate-High': 3,
  Moderate: 2,
  'Low-Moderate': 1,
  Low: 1,
};

function tierToRank(tier = ''): number {
  for (const [key, val] of Object.entries(TIER_VISUAL_MAP)) {
    if (tier.toLowerCase().includes(key.toLowerCase())) return val;
  }
  return 2;
}

export const ComparisonLabPage: React.FC = () => {
  const { comparisonQueue, generatedIdeas, toggleComparisonIdea } = useApp();
  const [customTitle, setCustomTitle] = useState('');
  const [customDesc, setCustomDesc] = useState('');
  const [customIdeas, setCustomIdeas] = useState<any[]>([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [report, setReport] = useState<ComparisonReport | null>(null);

  const selectedIdeas = [...comparisonQueue, ...customIdeas].slice(0, 3);

  const addCustomIdea = () => {
    if (!customTitle.trim() || selectedIdeas.length >= 3) return;
    setCustomIdeas((prev) => [
      ...prev,
      {
        id: `custom_${Date.now()}`,
        projectTitle: customTitle.trim(),
        proposedSolution: customDesc.trim() || customTitle.trim(),
      },
    ]);
    setCustomTitle('');
    setCustomDesc('');
  };

  const handleCompare = async () => {
    if (selectedIdeas.length < 2) {
      setError('Select or add at least 2 ideas (up to 3) to run a comparison.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await api.compareIdeas(selectedIdeas);
      setReport(res);
    } catch (err: any) {
      setError(err.message || 'Comparison failed');
    } finally {
      setLoading(false);
    }
  };

  const chartData = report
    ? report.categories.map((cat) => {
        const row: any = { category: cat.replace('Estimated ', '').replace('Potential ', '') };
        report.evaluations.forEach((ev, idx) => {
          row[`idea${idx}`] = tierToRank(ev.scores?.[cat]?.tier);
        });
        return row;
      })
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
          Idea Comparison Lab
        </h1>
        <p className="text-sm text-slate-400">
          Compare up to 3 concepts side-by-side using transparent qualitative rubrics.
        </p>
      </div>

      {/* Selected Ideas + Quick Add */}
      <div className="glass-panel space-y-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
            Selected Concepts ({selectedIdeas.length}/3)
          </h2>
          <button
            type="button"
            onClick={handleCompare}
            disabled={loading || selectedIdeas.length < 2}
            className="glow-btn text-xs"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Scale className="h-4 w-4" />}
            Generate Comparison Report
          </button>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          {selectedIdeas.map((idea) => (
            <div key={idea.id} className="flex items-start justify-between gap-2 rounded-xl border border-cyan-400/30 bg-slate-950/60 p-3 text-xs">
              <div>
                <p className="font-semibold text-white">{idea.projectTitle}</p>
                <p className="mt-1 line-clamp-2 text-slate-400">{idea.proposedSolution}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (String(idea.id).startsWith('custom_')) {
                    setCustomIdeas((p) => p.filter((x) => x.id !== idea.id));
                  } else {
                    toggleComparisonIdea(idea);
                  }
                }}
                className="text-slate-400 hover:text-rose-300"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        {generatedIdeas.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            <span className="text-xs text-slate-400">Generated ideas:</span>
            {generatedIdeas.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => toggleComparisonIdea(g)}
                className="rounded-full border border-white/15 bg-slate-900 px-2.5 py-0.5 text-[11px] text-slate-200 hover:border-cyan-400/40"
              >
                + {g.projectTitle.slice(0, 28)}
              </button>
            ))}
          </div>
        )}

        {selectedIdeas.length < 3 && (
          <div className="flex flex-col gap-2 border-t border-white/10 pt-3 sm:flex-row">
            <input
              type="text"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              placeholder="Add custom idea title to compare..."
              className="glass-input sm:w-1/3"
            />
            <input
              type="text"
              value={customDesc}
              onChange={(e) => setCustomDesc(e.target.value)}
              placeholder="Short description..."
              className="glass-input flex-1"
            />
            <button
              type="button"
              onClick={addCustomIdea}
              className="inline-flex items-center justify-center gap-1 rounded-xl border border-white/15 bg-slate-900 px-4 py-2 text-xs text-cyan-200 hover:border-cyan-400/40"
            >
              <Plus className="h-4 w-4" /> Add
            </button>
          </div>
        )}

        {error && <p className="text-xs text-rose-400">{error}</p>}
      </div>

      {/* Report */}
      {report && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <SourceBadge sourceMode={report.sourceMode} warning={report.warning} />
            <div className="flex items-center gap-2 rounded-xl border border-amber-400/30 bg-amber-500/10 px-3 py-1.5 text-xs text-amber-200">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{report.disclaimer}</span>
            </div>
          </div>

          {/* Qualitative Visual Overview */}
          <div className="glass-panel p-5">
            <h3 className="mb-1 font-display text-sm font-semibold text-white">
              Qualitative Tier Profile (1 = Low-Moderate, 4 = High)
            </h3>
            <p className="mb-4 text-[11px] text-slate-400">
              Visual mapping of qualitative judgment tiers for side-by-side scoping — not a scientific score.
            </p>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <XAxis dataKey="category" stroke="#94a3b8" fontSize={11} />
                  <YAxis domain={[0, 4]} ticks={[1, 2, 3, 4]} stroke="#94a3b8" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#070d1f',
                      border: '1px solid rgba(255,255,255,0.15)',
                      borderRadius: '12px',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  {report.evaluations.map((ev, idx) => (
                    <Bar
                      key={ev.ideaId || idx}
                      dataKey={`idea${idx}`}
                      name={ev.title.slice(0, 26)}
                      fill={['#22d3ee', '#8b5cf6', '#3b82f6'][idx % 3]}
                      radius={[6, 6, 0, 0]}
                    />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Detailed Matrix */}
          <div className="glass-panel overflow-x-auto p-5">
            <table className="w-full min-w-[640px] text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-cyan-300">
                  <th className="pb-3 pr-4">Evaluation Category</th>
                  {report.evaluations.map((ev, i) => (
                    <th key={i} className="pb-3 pr-4 font-display text-sm text-white">
                      {ev.title}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {report.categories.map((cat) => (
                  <tr key={cat}>
                    <td className="py-3 pr-4 font-medium text-slate-200">{cat}</td>
                    {report.evaluations.map((ev, i) => {
                      const entry = ev.scores?.[cat];
                      return (
                        <td key={i} className="py-3 pr-4 align-top">
                          <span className="inline-block rounded-full border border-cyan-400/30 bg-cyan-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-200">
                            {entry?.tier || 'Moderate'}
                          </span>
                          <p className="mt-1 text-[11px] text-slate-400">{entry?.explanation}</p>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="glass-panel p-5 text-xs">
            <h3 className="font-display text-sm font-semibold text-emerald-300">
              Synthesis Recommendation
            </h3>
            <p className="mt-1.5 leading-relaxed text-slate-200">{report.summaryRecommendation}</p>
          </div>
        </div>
      )}
    </div>
  );
};
