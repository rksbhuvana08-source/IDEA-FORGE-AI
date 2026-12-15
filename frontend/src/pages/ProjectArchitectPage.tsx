import React, { useState } from 'react';
import { Cpu, Loader2, Database, Server, Shield, Layers } from 'lucide-react';
import { api } from '../services/api';
import { useApp } from '../context/AppContext';
import { MermaidDiagram } from '../components/MermaidDiagram';
import { SourceBadge } from '../components/SourceBadge';

export const ProjectArchitectPage: React.FC = () => {
  const { activeIdea, generatedIdeas, activeArchitecture, setActiveArchitecture } = useApp();
  const [customTitle, setCustomTitle] = useState(activeIdea?.projectTitle || '');
  const [customSummary, setCustomSummary] = useState(activeIdea?.proposedSolution || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    const ideaPayload = activeIdea && (!customTitle || customTitle === activeIdea.projectTitle)
      ? activeIdea
      : {
          projectTitle: customTitle || 'Custom AI Innovation System',
          proposedSolution: customSummary || 'Full-stack AI workflow platform',
        };

    setError('');
    setLoading(true);
    try {
      const res = await api.generateArchitecture(ideaPayload);
      setActiveArchitecture(res);
    } catch (err: any) {
      setError(err.message || 'Architecture synthesis failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
          AI Project Architect
        </h1>
        <p className="text-sm text-slate-400">
          Generate complete technical blueprints, database schemas, API contracts, and interactive Mermaid diagrams.
        </p>
      </div>

      <div className="glass-panel space-y-4 p-5">
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Project Title (or pick generated idea)
            </label>
            <input
              type="text"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              placeholder="e.g., Smart Campus Microgrid Optimizer"
              className="glass-input"
            />
            {generatedIdeas.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {generatedIdeas.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => {
                      setCustomTitle(g.projectTitle);
                      setCustomSummary(g.proposedSolution);
                    }}
                    className="rounded-full border border-cyan-400/30 bg-cyan-500/10 px-2.5 py-0.5 text-[11px] text-cyan-200 hover:bg-cyan-500/20"
                  >
                    Use: {g.projectTitle.slice(0, 32)}...
                  </button>
                ))}
              </div>
            )}
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              System Summary / Core Capabilities
            </label>
            <textarea
              rows={2}
              value={customSummary}
              onChange={(e) => setCustomSummary(e.target.value)}
              placeholder="Briefly describe core modules, user roles, and AI functionality..."
              className="glass-input"
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-3">
          {error ? <p className="text-xs text-rose-400">{error}</p> : <span />}
          <button type="button" onClick={handleGenerate} disabled={loading} className="glow-btn">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Cpu className="h-4 w-4" />}
            {loading ? 'Architecting Blueprint...' : 'Generate Technical Blueprint'}
          </button>
        </div>
      </div>

      {activeArchitecture && (
        <div className="space-y-6">
          <SourceBadge
            sourceMode={activeArchitecture.sourceMode}
            warning={activeArchitecture.warning}
          />

          {/* Diagrams */}
          <div className="grid gap-4 xl:grid-cols-2">
            <MermaidDiagram
              title="System Architecture Diagram"
              chart={activeArchitecture.mermaidArchitecture}
            />
            <MermaidDiagram
              title="Application Sequence Workflow"
              chart={activeArchitecture.mermaidWorkflow}
            />
          </div>

          {/* Overview & Workflow */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="glass-panel p-5">
              <div className="mb-2 flex items-center gap-2 text-cyan-300">
                <Layers className="h-4 w-4" />
                <h2 className="text-xs font-semibold uppercase tracking-wider">System Architecture</h2>
              </div>
              <p className="text-xs leading-relaxed text-slate-300">
                {activeArchitecture.systemArchitecture}
              </p>
            </div>

            <div className="glass-panel p-5">
              <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-violet-300">
                Application Workflow
              </h2>
              <ol className="list-decimal space-y-1.5 pl-4 text-xs text-slate-300">
                {(activeArchitecture.applicationWorkflow || []).map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
            </div>
          </div>

          {/* Frontend, Backend, AI Model */}
          <div className="grid gap-4 md:grid-cols-3">
            <div className="glass-panel p-5 text-xs">
              <h3 className="font-display text-sm font-semibold text-white">Frontend Architecture</h3>
              <div className="mt-2 space-y-1.5 text-slate-300">
                <p><strong>Framework:</strong> {activeArchitecture.frontendArchitecture?.framework}</p>
                <p><strong>Styling:</strong> {activeArchitecture.frontendArchitecture?.styling}</p>
                <p><strong>Visualization:</strong> {activeArchitecture.frontendArchitecture?.visualization}</p>
                <p><strong>State:</strong> {activeArchitecture.frontendArchitecture?.stateAndServices}</p>
              </div>
            </div>

            <div className="glass-panel p-5 text-xs">
              <div className="flex items-center gap-2">
                <Server className="h-4 w-4 text-cyan-300" />
                <h3 className="font-display text-sm font-semibold text-white">Backend Architecture</h3>
              </div>
              <p className="mt-2 text-slate-300">
                <strong>Runtime:</strong> {activeArchitecture.backendArchitecture?.runtime}
              </p>
              <p className="mt-1.5 font-semibold text-cyan-300">Middleware:</p>
              <ul className="list-disc pl-4 text-slate-400">
                {(activeArchitecture.backendArchitecture?.middleware || []).map((m, i) => (
                  <li key={i}>{m}</li>
                ))}
              </ul>
              {activeArchitecture.backendArchitecture?.services?.length ? (
                <>
                  <p className="mt-2 font-semibold text-violet-300">Core Services:</p>
                  <ul className="list-disc pl-4 text-slate-400">
                    {activeArchitecture.backendArchitecture.services.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </>
              ) : null}
            </div>

            <div className="glass-panel p-5 text-xs">
              <h3 className="font-display text-sm font-semibold text-white">AI Model & Datasets</h3>
              <div className="mt-2 space-y-1.5 text-slate-300">
                <p><strong>Model:</strong> {activeArchitecture.aiModelRequirements?.primaryModel}</p>
                <p><strong>Context:</strong> {activeArchitecture.aiModelRequirements?.contextNeeds}</p>
                <p><strong>Guardrails:</strong> {activeArchitecture.aiModelRequirements?.guardrails}</p>
              </div>
              <p className="mt-2 font-semibold text-violet-300">Datasets:</p>
              <ul className="list-disc pl-4 text-slate-400">
                {(activeArchitecture.requiredDatasets || []).map((d, i) => (
                  <li key={i}>{d}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Database Schema & API Design */}
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="glass-panel p-5">
              <div className="mb-3 flex items-center gap-2 text-cyan-300">
                <Database className="h-4 w-4" />
                <h3 className="font-display text-sm font-semibold text-white">Database Schema</h3>
              </div>
              <div className="space-y-2.5">
                {(activeArchitecture.databaseSchema || []).map((col, i) => (
                  <div key={i} className="rounded-xl border border-white/10 bg-slate-950/60 p-3 text-xs">
                    <p className="font-mono font-semibold text-cyan-300">{col.collection}</p>
                    <p className="mt-1 font-mono text-[11px] text-slate-400">
                      {(col.fields || []).join(' | ')}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-panel p-5">
              <h3 className="mb-3 font-display text-sm font-semibold text-white">API Design</h3>
              <div className="space-y-2">
                {(activeArchitecture.apiDesign || []).map((ep, i) => (
                  <div key={i} className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-slate-950/60 px-3 py-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-cyan-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-cyan-300">
                        {ep.method}
                      </span>
                      <span className="font-mono text-slate-200">{ep.path}</span>
                    </div>
                    <span className="text-right text-[11px] text-slate-400">{ep.purpose}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Security, Integrations, Testing, Deployment */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { title: 'Security Requirements', items: activeArchitecture.securityRequirements, icon: Shield },
              { title: 'Third-Party Integrations', items: activeArchitecture.thirdPartyIntegrations },
              { title: 'Testing Strategy', items: activeArchitecture.testingStrategy },
              { title: 'Deployment Strategy', items: activeArchitecture.deploymentStrategy },
            ].map((block) => (
              <div key={block.title} className="glass-panel p-4 text-xs">
                <h4 className="font-display text-sm font-semibold text-white">{block.title}</h4>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-slate-300">
                  {(block.items || []).map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
