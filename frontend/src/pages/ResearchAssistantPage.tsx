import React, { useState } from 'react';
import {
  BookOpen,
  Search,
  Upload,
  Loader2,
  ExternalLink,
  Sparkles,
  FileText,
  AlertCircle,
  BookmarkPlus,
  Check,
} from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { api } from '../services/api';
import { useApp } from '../context/AppContext';
import { PdfAnalysisResult, ResearchReference } from '../types';
import { SourceBadge } from '../components/SourceBadge';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

export const ResearchAssistantPage: React.FC = () => {
  const { user, activeProject, setActiveProject, refreshProjects } = useApp();
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [papers, setPapers] = useState<ResearchReference[]>([]);
  const [searchErrors, setSearchErrors] = useState<string[]>([]);
  const [verifiedAvailable, setVerifiedAvailable] = useState<boolean | null>(null);

  const [synthesizing, setSynthesizing] = useState(false);
  const [synthesis, setSynthesis] = useState<any>(null);

  const [pdfLoading, setPdfLoading] = useState(false);
  const [pdfPreview, setPdfPreview] = useState<{ pages: number; snippet: string } | null>(null);
  const [pdfResult, setPdfResult] = useState<PdfAnalysisResult | null>(null);
  const [savedNotice, setSavedNotice] = useState('');
  const [error, setError] = useState('');

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim().length < 2) return;
    setError('');
    setSearching(true);
    setSynthesis(null);
    try {
      const res = await api.searchResearch(query.trim());
      setPapers(res.results || []);
      setSearchErrors(res.errors || []);
      setVerifiedAvailable(res.verifiedSourcesAvailable);
    } catch (err: any) {
      setError(err.message || 'Research search failed');
    } finally {
      setSearching(false);
    }
  };

  const handleSynthesize = async () => {
    if (!papers.length) return;
    setSynthesizing(true);
    setError('');
    try {
      const res = await api.synthesizeResearch(query.trim() || 'Selected Research', papers);
      setSynthesis(res);
    } catch (err: any) {
      setError(err.message || 'Synthesis failed');
    } finally {
      setSynthesizing(false);
    }
  };

  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setSavedNotice('');
    setPdfPreview(null);
    setPdfLoading(true);
    try {
      // Client-side PDF.js quick read for instant page count & first-page preview
      try {
        const buffer = await file.arrayBuffer();
        const pdfDoc = await pdfjsLib.getDocument({ data: buffer }).promise;
        const firstPage = await pdfDoc.getPage(1);
        const textContent = await firstPage.getTextContent();
        const snippet = textContent.items
          .map((item: any) => item.str || '')
          .join(' ')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 260);
        setPdfPreview({ pages: pdfDoc.numPages, snippet });
      } catch {
        // Non-blocking client preview; backend parser will validate cleanly
      }

      const res = await api.analyzePdf(file);
      setPdfResult(res);
    } catch (err: any) {
      setError(err.message || 'PDF analysis failed');
    } finally {
      setPdfLoading(false);
      e.target.value = '';
    }
  };

  const handleSaveReference = async (refItem: ResearchReference) => {
    if (!user || !activeProject) {
      setError('Sign in and select an active project in Innovation Workspace to attach references.');
      return;
    }
    setError('');
    const existing = activeProject.references || [];
    const alreadySaved = existing.some(
      (r) => r.title === refItem.title || (r.url && r.url === refItem.url)
    );
    if (alreadySaved) {
      setSavedNotice(`"${refItem.title.slice(0, 40)}" is already attached to ${activeProject.title}.`);
      return;
    }
    const res = await api.updateProject(activeProject.id, {
      references: [...existing, refItem],
    });
    setActiveProject(res.project);
    await refreshProjects();
    setSavedNotice(`Attached reference to "${activeProject.title}".`);
  };

  const handleAppendPdfToNotes = async () => {
    if (!pdfResult) return;
    if (!user || !activeProject) {
      setError('Sign in and select an active project in Innovation Workspace to save PDF notes.');
      return;
    }
    setError('');
    const noteBlock = [
      `--- PDF Summary: ${pdfResult.filename} (${pdfResult.pageCount}p) ---`,
      pdfResult.summary,
      `Objectives: ${(pdfResult.researchObjectives || []).join('; ')}`,
      `Gaps: ${(pdfResult.possibleResearchGaps || []).join('; ')}`,
    ].join('\n');
    const nextNotes = activeProject.researchNotes
      ? `${activeProject.researchNotes}\n\n${noteBlock}`
      : noteBlock;
    const res = await api.updateProject(activeProject.id, { researchNotes: nextNotes });
    setActiveProject(res.project);
    await refreshProjects();
    setSavedNotice(`Saved PDF summary into "${activeProject.title}" research notes.`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
          AI Research Assistant
        </h1>
        <p className="text-sm text-slate-400">
          Query verified OpenAlex, arXiv & CrossRef literature and summarize uploaded PDF papers
          without fabricated citations.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        {/* Live Literature Search */}
        <form onSubmit={handleSearch} className="glass-panel space-y-3 p-5 lg:col-span-7">
          <div className="flex items-center gap-2 text-cyan-300">
            <BookOpen className="h-4 w-4" />
            <h2 className="text-xs font-semibold uppercase tracking-wider">
              Live Academic Literature Search
            </h2>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search topic (e.g., federated learning healthcare edge devices)..."
              className="glass-input flex-1"
            />
            <button type="submit" disabled={searching} className="glow-btn shrink-0">
              {searching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
              Search
            </button>
          </div>
          <p className="text-[11px] text-slate-400">
            Sources: OpenAlex, arXiv, CrossRef. All DOIs and links come directly from live API responses.
          </p>
        </form>

        {/* PDF Upload Summarizer */}
        <div className="glass-panel flex flex-col justify-between space-y-3 p-5 lg:col-span-5">
          <div className="flex items-center gap-2 text-violet-300">
            <FileText className="h-4 w-4" />
            <h2 className="text-xs font-semibold uppercase tracking-wider">
              Upload Research Paper (PDF ≤ 10MB)
            </h2>
          </div>
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-cyan-400/40 bg-slate-950/50 px-4 py-4 text-xs text-cyan-200 transition hover:bg-cyan-500/10">
            {pdfLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Extracting & Summarizing PDF...
              </>
            ) : (
              <>
                <Upload className="h-4 w-4" />
                Select PDF Paper to Extract Objectives & Gaps
              </>
            )}
            <input
              type="file"
              accept=".pdf,application/pdf"
              onChange={handlePdfUpload}
              disabled={pdfLoading}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {error && <p className="text-xs text-rose-400">{error}</p>}
      {savedNotice && <p className="text-xs text-emerald-300">{savedNotice}</p>}

      {pdfPreview && (
        <div className="glass-panel border-cyan-400/25 p-4 text-xs">
          <p className="font-semibold text-cyan-300">
            PDF.js Client Reader: {pdfPreview.pages} page(s) detected
          </p>
          {pdfPreview.snippet && (
            <p className="mt-1 text-slate-400">Page 1 excerpt: {pdfPreview.snippet}...</p>
          )}
        </div>
      )}

      {/* PDF Analysis Result */}
      {pdfResult && (
        <div className="glass-panel holographic-border space-y-4 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                PDF Summary: {pdfResult.filename}
              </h2>
              <p className="text-xs text-slate-400">{pdfResult.pageCount} pages parsed</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {activeProject && (
                <button
                  type="button"
                  onClick={handleAppendPdfToNotes}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-3 py-1.5 text-xs font-medium text-emerald-200 hover:bg-emerald-500/25"
                >
                  <BookmarkPlus className="h-3.5 w-3.5" />
                  Save Notes to {activeProject.title.slice(0, 20)}
                </button>
              )}
              <SourceBadge sourceMode={pdfResult.sourceMode} warning={pdfResult.warning} />
            </div>
          </div>

          <p className="text-xs leading-relaxed text-slate-200">{pdfResult.summary}</p>

          <div className="grid gap-4 md:grid-cols-3 text-xs">
            <div className="rounded-xl border border-white/10 bg-slate-950/60 p-3.5">
              <h3 className="font-semibold text-cyan-300">Research Objectives</h3>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-slate-300">
                {(pdfResult.researchObjectives || []).map((o, i) => (
                  <li key={i}>{o}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-white/10 bg-slate-950/60 p-3.5">
              <h3 className="font-semibold text-violet-300">Methodologies</h3>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-slate-300">
                {(pdfResult.methodologies || []).map((m, i) => (
                  <li key={i}>{m}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-white/10 bg-slate-950/60 p-3.5">
              <h3 className="font-semibold text-amber-300">Possible Research Gaps</h3>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-slate-300">
                {(pdfResult.possibleResearchGaps || []).map((g, i) => (
                  <li key={i}>{g}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Search Results */}
      {verifiedAvailable !== null && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <SourceBadge
              sourceMode={verifiedAvailable ? 'external-academic-apis' : undefined}
              warning={
                searchErrors.length
                  ? `Notice: ${searchErrors.join(' | ')}`
                  : !verifiedAvailable
                  ? 'No verified records returned (offline or no matching entries).'
                  : null
              }
            />
            {papers.length > 0 && (
              <button
                type="button"
                onClick={handleSynthesize}
                disabled={synthesizing}
                className="glow-btn text-xs"
              >
                {synthesizing ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5" />
                )}
                Compare & Identify Research Gaps
              </button>
            )}
          </div>

          {synthesis && (
            <div className="glass-panel holographic-border space-y-3 p-5 text-xs">
              <h3 className="font-display text-base font-bold text-cyan-200">
                Cross-Paper Synthesis: {synthesis.topic}
              </h3>
              <p className="leading-relaxed text-slate-200">{synthesis.comparativeSummary}</p>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <p className="font-semibold text-violet-300">Common Methodologies</p>
                  <ul className="mt-1 list-disc space-y-1 pl-4 text-slate-300">
                    {(synthesis.commonMethodologies || []).map((m: string, i: number) => (
                      <li key={i}>{m}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="font-semibold text-amber-300">Identified Research Gaps</p>
                  <ul className="mt-1 list-disc space-y-1 pl-4 text-slate-300">
                    {(synthesis.identifiedResearchGaps || []).map((g: string, i: number) => (
                      <li key={i}>{g}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {papers.length === 0 ? (
            <div className="glass-panel flex items-center gap-3 p-5 text-xs text-slate-300">
              <AlertCircle className="h-5 w-5 text-amber-400" />
              <span>
                No verified papers retrieved for "{query}". Try broader keywords or verify internet
                connectivity for OpenAlex / arXiv / CrossRef.
              </span>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {papers.map((p, i) => (
                <div key={i} className="glass-panel-hover flex flex-col justify-between p-4 text-xs">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-200">
                        {p.source} {p.year ? `• ${p.year}` : ''}
                      </span>
                      {p.doi && <span className="font-mono text-[10px] text-slate-400">DOI: {p.doi}</span>}
                    </div>
                    <h3 className="mt-2 font-display text-sm font-bold text-white">{p.title}</h3>
                    {p.authors && p.authors.length > 0 && (
                      <p className="mt-1 text-[11px] text-cyan-300">{p.authors.join(', ')}</p>
                    )}
                    {p.abstract && (
                      <p className="mt-2 line-clamp-3 leading-relaxed text-slate-400">{p.abstract}</p>
                    )}
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    {p.url ? (
                      <a
                        href={p.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex w-fit items-center gap-1 text-cyan-300 hover:underline"
                      >
                        Open Verified Source <ExternalLink className="h-3 w-3" />
                      </a>
                    ) : (
                      <span />
                    )}
                    <button
                      type="button"
                      onClick={() => handleSaveReference(p)}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-slate-900/70 px-2.5 py-1 text-[11px] text-slate-200 hover:border-cyan-400/40"
                    >
                      {activeProject?.references?.some((r) => r.title === p.title) ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-400" /> Attached
                        </>
                      ) : (
                        <>
                          <BookmarkPlus className="h-3 w-3 text-cyan-300" /> Attach to Project
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
