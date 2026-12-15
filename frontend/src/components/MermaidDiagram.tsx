import React, { useEffect, useId, useState } from 'react';
import mermaid from 'mermaid';

mermaid.initialize({
  startOnLoad: false,
  theme: 'dark',
  securityLevel: 'loose',
  themeVariables: {
    primaryColor: '#0f172a',
    primaryTextColor: '#e2e8f0',
    primaryBorderColor: '#22d3ee',
    lineColor: '#38bdf8',
    secondaryColor: '#1e1b4b',
    tertiaryColor: '#070d1f',
  },
});

export const MermaidDiagram: React.FC<{ chart: string; title?: string }> = ({ chart, title }) => {
  const id = useId().replace(/:/g, '_');
  const [svg, setSvg] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [showRaw, setShowRaw] = useState(false);

  useEffect(() => {
    let active = true;
    async function renderChart() {
      if (!chart?.trim()) return;
      try {
        setError('');
        const { svg: rendered } = await mermaid.render(`mermaid_${id}_${Date.now()}`, chart.trim());
        if (active) setSvg(rendered);
      } catch (err: any) {
        if (active) setError(err?.message || 'Unable to render diagram syntax');
      }
    }
    renderChart();
    return () => {
      active = false;
    };
  }, [chart, id]);

  return (
    <div className="glass-panel p-4">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
          {title || 'Interactive Architecture Diagram'}
        </span>
        <button
          type="button"
          onClick={() => setShowRaw((s) => !s)}
          className="rounded-lg border border-white/10 px-2.5 py-1 text-xs text-slate-300 hover:border-cyan-400/40 hover:text-cyan-200"
        >
          {showRaw ? 'Visual View' : 'Mermaid Source'}
        </button>
      </div>

      {showRaw || error ? (
        <div>
          {error && (
            <p className="mb-2 text-xs text-amber-300">
              Diagram preview fallback ({error}). Showing Mermaid definition:
            </p>
          )}
          <pre className="overflow-x-auto rounded-xl bg-slate-950/80 p-3 font-mono text-xs text-cyan-200">
            {chart}
          </pre>
        </div>
      ) : (
        <div
          className="flex justify-center overflow-x-auto rounded-xl bg-slate-950/60 p-4"
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      )}
    </div>
  );
};
