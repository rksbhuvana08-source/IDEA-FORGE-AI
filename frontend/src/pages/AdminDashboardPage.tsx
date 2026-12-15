import React, { useEffect, useState } from 'react';
import { ShieldCheck, Users, FolderLock, Activity, Settings, Loader2, KeyRound, CheckCircle2 } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import { api } from '../services/api';
import { useApp } from '../context/AppContext';

export const AdminDashboardPage: React.FC = () => {
  const { user, refreshCapabilities } = useApp();
  const [overview, setOverview] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [config, setConfig] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [savingConfig, setSavingConfig] = useState(false);
  const [geminiKey, setGeminiKey] = useState('');
  const [geminiModel, setGeminiModel] = useState('gemini-2.5-flash');
  const [verifyingKey, setVerifyingKey] = useState(false);
  const [keyStatusMsg, setKeyStatusMsg] = useState('');

  const loadAll = async () => {
    setLoading(true);
    setError('');
    try {
      const [ov, us, pr] = await Promise.all([
        api.adminOverview(),
        api.adminUsers(),
        api.adminProjects(),
      ]);
      setOverview(ov);
      setConfig(ov.systemConfig || {});
      setUsers(us.users || []);
      setProjects(pr.projects || []);
    } catch (err: any) {
      setError(err.message || 'Failed to load admin console');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'admin') {
      loadAll();
    } else {
      setLoading(false);
    }
  }, [user]);

  if (!user || user.role !== 'admin') {
    return (
      <div className="glass-panel mx-auto max-w-lg p-8 text-center">
        <ShieldCheck className="mx-auto h-10 w-10 text-rose-400" />
        <h1 className="mt-3 font-display text-xl font-bold text-white">
          Administrator Authorization Required
        </h1>
        <p className="mt-1 text-xs text-slate-400">
          This route is protected by role-based access control. Sign in with an administrator account.
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-sm text-cyan-300">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading Admin Telemetry...
      </div>
    );
  }

  const toggleUserDisabled = async (uid: string, current: boolean) => {
    await api.adminUpdateUser(uid, { disabled: !current });
    loadAll();
  };

  const toggleProjectFlag = async (id: string, current: boolean) => {
    await api.adminModerateProject(id, {
      flagged: !current,
      moderationNote: !current ? 'Flagged for academic integrity review' : '',
    });
    loadAll();
  };

  const saveSystemConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingConfig(true);
    setError('');
    try {
      await api.adminUpdateConfig(config);
      await Promise.all([loadAll(), refreshCapabilities()]);
    } catch (err: any) {
      setError(err.message || 'Failed to update system configuration');
    } finally {
      setSavingConfig(false);
    }
  };

  const handleEnableGeminiKey = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setKeyStatusMsg('');
    setVerifyingKey(true);
    try {
      const res = await api.adminSetGeminiKey({ apiKey: geminiKey, model: geminiModel });
      setGeminiKey('');
      setKeyStatusMsg(`Gemini API connected and saved to backend .env (Model: ${res.model}).`);
      await Promise.all([loadAll(), refreshCapabilities()]);
    } catch (err: any) {
      setError(err.message || 'Could not verify Gemini API key');
    } finally {
      setVerifyingKey(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
          Admin Command Dashboard
        </h1>
        <p className="text-sm text-slate-400">
          Role-protected platform analytics, user management, project moderation, and system configuration.
        </p>
      </div>

      {error && <p className="text-xs text-rose-400">{error}</p>}

      {/* Gemini API Key Activation */}
      <form onSubmit={handleEnableGeminiKey} className="glass-panel holographic-border space-y-3 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-cyan-300">
            <KeyRound className="h-4 w-4" />
            <h2 className="font-display text-sm font-semibold text-white">
              Backend Gemini API Key Activation
            </h2>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-[11px] ${
              overview?.runtimeStatus?.geminiConnected
                ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                : 'border-amber-400/40 bg-amber-500/15 text-amber-200'
            }`}
          >
            {overview?.runtimeStatus?.geminiConnected ? 'Gemini API Active' : 'Not Configured'}
          </span>
        </div>
        <p className="text-xs text-slate-400">
          Your key is verified server-side and stored strictly in the backend `.env` file (never exposed to frontend code).
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="password"
            required
            value={geminiKey}
            onChange={(e) => setGeminiKey(e.target.value)}
            placeholder="Paste your GEMINI_API_KEY (AIza...)..."
            className="glass-input flex-1"
          />
          <select
            value={geminiModel}
            onChange={(e) => setGeminiModel(e.target.value)}
            className="glass-input sm:w-52"
          >
            <option value="gemini-2.5-flash" className="bg-slate-950">gemini-2.5-flash</option>
            <option value="gemini-2.5-pro" className="bg-slate-950">gemini-2.5-pro</option>
          </select>
          <button type="submit" disabled={verifyingKey} className="glow-btn shrink-0 text-xs">
            {verifyingKey ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
            {verifyingKey ? 'Verifying...' : 'Verify & Enable Key'}
          </button>
        </div>
        {keyStatusMsg && <p className="text-xs text-emerald-300">{keyStatusMsg}</p>}
      </form>

      {/* Top Metrics */}
      {overview && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Registered Users', value: overview.stats.totalUsers, icon: Users },
            { label: 'Active Accounts', value: overview.stats.activeUsers, icon: ShieldCheck },
            { label: 'Saved Projects', value: overview.stats.totalProjects, icon: FolderLock },
            { label: 'Logged Events', value: overview.stats.recentEvents, icon: Activity },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className="glass-panel p-4">
                <div className="flex items-center justify-between text-cyan-300">
                  <span className="text-xs text-slate-400">{stat.label}</span>
                  <Icon className="h-4 w-4" />
                </div>
                <p className="mt-2 font-display text-2xl font-bold text-white">{stat.value}</p>
              </div>
            );
          })}
        </div>
      )}

      {/* Module Usage Chart + System Config */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="glass-panel p-5 lg:col-span-7">
          <h2 className="mb-3 font-display text-sm font-semibold text-white">
            Platform Usage by Module
          </h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={overview?.moduleUsage || []}>
                <XAxis dataKey="module" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#070d1f',
                    border: '1px solid rgba(255,255,255,0.15)',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" fill="#22d3ee" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <form onSubmit={saveSystemConfig} className="glass-panel space-y-3 p-5 lg:col-span-5">
          <div className="flex items-center gap-2 text-violet-300">
            <Settings className="h-4 w-4" />
            <h2 className="font-display text-sm font-semibold text-white">System Configuration</h2>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label className="mb-1 block text-slate-400">Max Ideas / Request</label>
              <input
                type="number"
                min={1}
                max={3}
                value={config.maxIdeasPerRequest ?? 3}
                onChange={(e) => setConfig({ ...config, maxIdeasPerRequest: Number(e.target.value) })}
                className="glass-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-slate-400">Max PDF Size (MB)</label>
              <input
                type="number"
                min={1}
                max={25}
                value={config.maxPdfSizeMb ?? 10}
                onChange={(e) => setConfig({ ...config, maxPdfSizeMb: Number(e.target.value) })}
                className="glass-input"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-300">
            <input
              type="checkbox"
              checked={Boolean(config.allowPdfUploads)}
              onChange={(e) => setConfig({ ...config, allowPdfUploads: e.target.checked })}
            />
            Allow PDF Paper Uploads
          </label>

          <label className="flex items-center gap-2 text-xs text-slate-300">
            <input
              type="checkbox"
              checked={Boolean(config.maintenanceMode)}
              onChange={(e) => setConfig({ ...config, maintenanceMode: e.target.checked })}
            />
            Maintenance Mode
          </label>

          <div className="text-xs">
            <label className="mb-1 block text-slate-400">Platform Announcement Banner</label>
            <input
              type="text"
              value={config.announcementBanner ?? ''}
              onChange={(e) => setConfig({ ...config, announcementBanner: e.target.value })}
              placeholder="Optional lab announcement for all users..."
              className="glass-input"
            />
          </div>

          <button type="submit" disabled={savingConfig} className="glow-btn w-full text-xs">
            {savingConfig ? 'Saving...' : 'Update System Configuration'}
          </button>
        </form>
      </div>

      {/* User Management & Project Moderation */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="glass-panel overflow-x-auto p-5">
          <h2 className="mb-3 font-display text-sm font-semibold text-white">User Management</h2>
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 text-slate-400">
                <th className="pb-2">User</th>
                <th className="pb-2">Role</th>
                <th className="pb-2">Status</th>
                <th className="pb-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {users.map((u) => (
                <tr key={u.uid}>
                  <td className="py-2.5">
                    <p className="font-medium text-white">{u.name}</p>
                    <p className="text-[11px] text-slate-400">{u.email}</p>
                  </td>
                  <td className="py-2.5 text-cyan-300">{u.role}</td>
                  <td className="py-2.5">
                    <span className={u.disabled ? 'text-rose-400' : 'text-emerald-400'}>
                      {u.disabled ? 'Disabled' : 'Active'}
                    </span>
                  </td>
                  <td className="py-2.5 text-right">
                    {u.uid !== user.uid && (
                      <button
                        type="button"
                        onClick={() => toggleUserDisabled(u.uid, Boolean(u.disabled))}
                        className="rounded-lg border border-white/15 px-2.5 py-1 text-[11px] text-slate-200 hover:border-cyan-400/40"
                      >
                        {u.disabled ? 'Enable' : 'Disable'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="glass-panel overflow-x-auto p-5">
          <h2 className="mb-3 font-display text-sm font-semibold text-white">Project Moderation</h2>
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 text-slate-400">
                <th className="pb-2">Project</th>
                <th className="pb-2">Status</th>
                <th className="pb-2 text-right">Moderation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {projects.length === 0 ? (
                <tr>
                  <td colSpan={3} className="py-4 text-slate-400">
                    No saved projects yet.
                  </td>
                </tr>
              ) : (
                projects.map((p) => (
                  <tr key={p.id}>
                    <td className="py-2.5">
                      <p className="font-medium text-white">{p.title}</p>
                      <p className="text-[11px] text-slate-400">{p.domain}</p>
                    </td>
                    <td className="py-2.5 text-slate-300">{p.status}</td>
                    <td className="py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => toggleProjectFlag(p.id, Boolean(p.flagged))}
                        className={`rounded-lg border px-2.5 py-1 text-[11px] ${
                          p.flagged
                            ? 'border-rose-400/50 bg-rose-500/15 text-rose-200'
                            : 'border-white/15 text-slate-200 hover:border-amber-400/40'
                        }`}
                      >
                        {p.flagged ? 'Unflag' : 'Flag Review'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
