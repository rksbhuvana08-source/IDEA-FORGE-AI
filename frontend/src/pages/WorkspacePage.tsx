import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FolderKanban,
  Plus,
  FileDown,
  Trash2,
  CheckSquare,
  Square,
  Save,
  Loader2,
  Folder,
  Cpu,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import { exportProjectReportPDF } from '../services/pdfReport';
import { ProjectMilestone, SavedProject } from '../types';

export const WorkspacePage: React.FC = () => {
  const {
    user,
    projects,
    activeProject,
    setActiveProject,
    refreshProjects,
    activeArchitecture,
    activePrototype,
    activeInnovationCheck,
  } = useApp();

  const [folderFilter, setFolderFilter] = useState('All');
  const [newTitle, setNewTitle] = useState('');
  const [newFolder, setNewFolder] = useState('AI Concepts');
  const [newMilestone, setNewMilestone] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (user && !activeProject && projects.length > 0) {
      setActiveProject(projects[0]);
    }
  }, [user, projects, activeProject, setActiveProject]);

  if (!user) {
    return (
      <div className="glass-panel mx-auto max-w-xl space-y-4 p-8 text-center">
        <FolderKanban className="mx-auto h-10 w-10 text-cyan-400" />
        <h1 className="font-display text-2xl font-bold text-white">
          Sign In to Access Your Innovation Workspace
        </h1>
        <p className="text-sm text-slate-400">
          Save generated ideas, organize project folders, track milestones, attach technical
          architectures, and export professional PDF reports.
        </p>
        <Link to="/auth" className="glow-btn inline-flex">
          Sign In / Register
        </Link>
      </div>
    );
  }

  const DEFAULT_FOLDERS = [
    'AI Concepts',
    'Research & Literature',
    'Architecture Blueprints',
    'Prototypes',
    'Capstone Archive',
  ];
  const folders = [
    'All',
    ...Array.from(
      new Set([
        ...DEFAULT_FOLDERS,
        ...projects.map((p) => p.folder || 'General Lab'),
      ])
    ),
  ];
  const visibleProjects =
    folderFilter === 'All'
      ? projects
      : projects.filter((p) => (p.folder || 'General Lab') === folderFilter);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const res = await api.createProject({
        title: newTitle.trim(),
        folder: newFolder.trim() || 'AI Concepts',
        domain: 'AI Innovation',
        status: 'Ideation',
        progress: 10,
        milestones: [
          { id: `m_${Date.now()}`, title: 'Problem & Stakeholder Validation', done: false },
        ],
      });
      await refreshProjects();
      setActiveProject(res.project);
      setNewTitle('');
      setMessage('Project created in persistent workspace.');
    } catch (err: any) {
      setError(err.message || 'Could not create project.');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (patch: Partial<SavedProject>) => {
    if (!activeProject) return;
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const res = await api.updateProject(activeProject.id, patch);
      setActiveProject(res.project);
      await refreshProjects();
      setMessage('Workspace saved.');
    } catch (err: any) {
      setError(err.message || 'Failed to save workspace changes.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setError('');
    try {
      await api.deleteProject(id);
      if (activeProject?.id === id) setActiveProject(null);
      await refreshProjects();
    } catch (err: any) {
      setError(err.message || 'Could not delete project.');
    }
  };

  const toggleMilestone = (msId: string) => {
    if (!activeProject) return;
    const updated: ProjectMilestone[] = (activeProject.milestones || []).map((m) =>
      m.id === msId ? { ...m, done: !m.done } : m
    );
    const doneCount = updated.filter((m) => m.done).length;
    const progress = updated.length ? Math.round((doneCount / updated.length) * 100) : activeProject.progress;
    handleUpdate({ milestones: updated, progress });
  };

  const addMilestone = () => {
    if (!activeProject || !newMilestone.trim()) return;
    const updated = [
      ...(activeProject.milestones || []),
      { id: `ms_${Date.now()}`, title: newMilestone.trim(), done: false },
    ];
    setNewMilestone('');
    const doneCount = updated.filter((m) => m.done).length;
    const progress = Math.round((doneCount / updated.length) * 100);
    handleUpdate({ milestones: updated, progress });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
            Innovation Workspace
          </h1>
          <p className="text-sm text-slate-400">
            Manage saved ideas, milestones, research notes, architectures, and exportable PDF reports.
          </p>
        </div>

        <form onSubmit={handleCreate} className="flex flex-wrap gap-2">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="New project title..."
            className="glass-input w-48"
          />
          <input
            type="text"
            value={newFolder}
            onChange={(e) => setNewFolder(e.target.value)}
            placeholder="Folder..."
            className="glass-input w-32"
          />
          <button type="submit" disabled={saving} className="glow-btn text-xs">
            <Plus className="h-4 w-4" /> New Project
          </button>
        </form>
      </div>

      {/* Folder Tabs */}
      <div className="flex flex-wrap gap-2">
        {folders.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFolderFilter(f)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs ${
              folderFilter === f
                ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                : 'border-white/10 bg-slate-900/60 text-slate-300'
            }`}
          >
            <Folder className="h-3.5 w-3.5" />
            {f}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Project List */}
        <div className="space-y-3 lg:col-span-4">
          {visibleProjects.length === 0 ? (
            <div className="glass-panel p-5 text-xs text-slate-400">
              No projects saved in this folder yet. Generate an idea or create a new project above.
            </div>
          ) : (
            visibleProjects.map((p) => (
              <div
                key={p.id}
                onClick={() => setActiveProject(p)}
                className={`glass-panel cursor-pointer p-4 transition ${
                  activeProject?.id === p.id
                    ? 'border-cyan-400/60 bg-cyan-500/10'
                    : 'hover:border-white/25'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-mono uppercase text-cyan-300">
                      {p.folder} • {p.status}
                    </span>
                    <h3 className="mt-0.5 font-display text-sm font-bold text-white">{p.title}</h3>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(p.id);
                    }}
                    className="text-slate-500 hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-400 to-violet-500"
                    style={{ width: `${p.progress || 0}%` }}
                  />
                </div>
                <p className="mt-1 text-right text-[10px] text-slate-400">{p.progress || 0}%</p>
              </div>
            ))
          )}
        </div>

        {/* Active Project Editor */}
        <div className="lg:col-span-8">
          {activeProject ? (
            <div className="glass-panel space-y-5 p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div>
                  <span className="text-xs font-mono text-cyan-400">ACTIVE WORKSPACE PROJECT</span>
                  <h2 className="font-display text-xl font-bold text-white">
                    {activeProject.title}
                  </h2>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => exportProjectReportPDF(activeProject, user.name)}
                    className="glow-btn text-xs"
                  >
                    <FileDown className="h-4 w-4" />
                    Export PDF Report
                  </button>
                </div>
              </div>

              {error && <p className="text-xs text-rose-400">{error}</p>}
              {message && <p className="text-xs text-emerald-300">{message}</p>}

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Title</label>
                  <input
                    type="text"
                    value={activeProject.title}
                    onChange={(e) =>
                      setActiveProject({ ...activeProject, title: e.target.value })
                    }
                    className="glass-input"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Domain</label>
                  <input
                    type="text"
                    value={activeProject.domain || ''}
                    onChange={(e) =>
                      setActiveProject({ ...activeProject, domain: e.target.value })
                    }
                    className="glass-input"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Folder</label>
                  <input
                    type="text"
                    value={activeProject.folder}
                    onChange={(e) =>
                      setActiveProject({ ...activeProject, folder: e.target.value })
                    }
                    className="glass-input"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-400">Stage</label>
                  <select
                    value={activeProject.status}
                    onChange={(e) =>
                      setActiveProject({
                        ...activeProject,
                        status: e.target.value as SavedProject['status'],
                      })
                    }
                    className="glass-input"
                  >
                    {['Ideation', 'Research', 'Architecture', 'Prototyping', 'Completed'].map((s) => (
                      <option key={s} value={s} className="bg-slate-950">
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-400">Tagline / Summary</label>
                <input
                  type="text"
                  value={activeProject.tagline || ''}
                  onChange={(e) =>
                    setActiveProject({ ...activeProject, tagline: e.target.value })
                  }
                  className="glass-input"
                />
              </div>

              {/* Attached Artifacts Status */}
              <div className="flex flex-wrap gap-2 text-[11px]">
                <span className={`rounded-full border px-2.5 py-0.5 ${activeProject.ideaData ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200' : 'border-white/10 text-slate-500'}`}>
                  {activeProject.ideaData ? '✓ 14-Point Idea Attached' : 'No Idea Snapshot'}
                </span>
                <span className={`rounded-full border px-2.5 py-0.5 ${activeProject.architectureData ? 'border-cyan-400/30 bg-cyan-500/10 text-cyan-200' : 'border-white/10 text-slate-500'}`}>
                  {activeProject.architectureData ? '✓ Architecture Blueprint' : 'No Blueprint'}
                </span>
                <span className={`rounded-full border px-2.5 py-0.5 ${activeProject.prototypeData ? 'border-violet-400/30 bg-violet-500/10 text-violet-200' : 'border-white/10 text-slate-500'}`}>
                  {activeProject.prototypeData ? '✓ Prototype Kit' : 'No Prototype Kit'}
                </span>
                <span className={`rounded-full border px-2.5 py-0.5 ${activeProject.innovationCheckData ? 'border-amber-400/30 bg-amber-500/10 text-amber-200' : 'border-white/10 text-slate-500'}`}>
                  {activeProject.innovationCheckData ? '✓ Innovation Check' : 'No Innovation Check'}
                </span>
                <span className="rounded-full border border-white/15 bg-slate-900/60 px-2.5 py-0.5 text-slate-300">
                  {activeProject.references?.length || 0} Reference(s)
                </span>
              </div>

              {/* Attach Generated Session Artifacts */}
              <div className="flex flex-wrap gap-2">
                {activeArchitecture && (
                  <button
                    type="button"
                    onClick={() => handleUpdate({ architectureData: activeArchitecture })}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/30 bg-cyan-500/10 px-3 py-1.5 text-xs text-cyan-200"
                  >
                    <Cpu className="h-3.5 w-3.5" /> Attach Current Blueprint
                  </button>
                )}
                {activePrototype && (
                  <button
                    type="button"
                    onClick={() => handleUpdate({ prototypeData: activePrototype })}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-violet-400/30 bg-violet-500/10 px-3 py-1.5 text-xs text-violet-200"
                  >
                    Attach Current Prototype Plan
                  </button>
                )}
                {activeInnovationCheck && (
                  <button
                    type="button"
                    onClick={() => handleUpdate({ innovationCheckData: activeInnovationCheck })}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/30 bg-amber-500/10 px-3 py-1.5 text-xs text-amber-200"
                  >
                    Attach Innovation Check
                  </button>
                )}
              </div>

              {/* Milestones */}
              <div className="rounded-xl border border-white/10 bg-slate-950/50 p-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
                  Development Milestones ({activeProject.progress || 0}% Complete)
                </h3>
                <div className="mt-3 space-y-2">
                  {(activeProject.milestones || []).map((ms) => (
                    <button
                      key={ms.id}
                      type="button"
                      onClick={() => toggleMilestone(ms.id)}
                      className="flex w-full items-center gap-2.5 rounded-lg border border-white/5 bg-slate-900/70 px-3 py-2 text-left text-xs hover:border-cyan-400/30"
                    >
                      {ms.done ? (
                        <CheckSquare className="h-4 w-4 text-emerald-400" />
                      ) : (
                        <Square className="h-4 w-4 text-slate-400" />
                      )}
                      <span className={ms.done ? 'line-through text-slate-500' : 'text-slate-200'}>
                        {ms.title}
                      </span>
                    </button>
                  ))}
                </div>
                <div className="mt-3 flex gap-2">
                  <input
                    type="text"
                    value={newMilestone}
                    onChange={(e) => setNewMilestone(e.target.value)}
                    placeholder="Add milestone..."
                    className="glass-input flex-1 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={addMilestone}
                    className="rounded-xl border border-white/15 px-3 py-1.5 text-xs text-cyan-200 hover:border-cyan-400/40"
                  >
                    Add
                  </button>
                </div>
              </div>

              {/* Research Notes */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-violet-300">
                  Research Notes & Experiment Log
                </label>
                <textarea
                  rows={4}
                  value={activeProject.researchNotes || ''}
                  onChange={(e) =>
                    setActiveProject({ ...activeProject, researchNotes: e.target.value })
                  }
                  placeholder="Record literature takeaways, user interview findings, and next experiments..."
                  className="glass-input"
                />
              </div>

              {activeProject.references && activeProject.references.length > 0 && (
                <div className="rounded-xl border border-white/10 bg-slate-950/50 p-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
                    Attached Research References ({activeProject.references.length})
                  </h3>
                  <ul className="mt-2 space-y-2 text-xs">
                    {activeProject.references.map((ref, idx) => (
                      <li key={idx} className="flex items-center justify-between gap-2 rounded-lg border border-white/5 bg-slate-900/60 px-3 py-2">
                        <div className="min-w-0">
                          <p className="truncate font-medium text-slate-200">{ref.title}</p>
                          <p className="text-[11px] text-slate-400">
                            {ref.source}{ref.year ? ` • ${ref.year}` : ''}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdate({
                              references: activeProject.references.filter((_, i) => i !== idx),
                            })
                          }
                          className="shrink-0 text-[11px] text-slate-400 hover:text-rose-300"
                        >
                          Remove
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() =>
                    handleUpdate({
                      title: activeProject.title,
                      domain: activeProject.domain,
                      tagline: activeProject.tagline,
                      folder: activeProject.folder,
                      status: activeProject.status,
                      researchNotes: activeProject.researchNotes,
                    })
                  }
                  className="glow-btn text-xs"
                >
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  Save Changes
                </button>
              </div>
            </div>
          ) : (
            <div className="glass-panel p-8 text-center text-sm text-slate-400">
              Select a project on the left or create a new one to inspect and edit details.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
