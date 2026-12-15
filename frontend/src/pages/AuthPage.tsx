import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Lock, Mail, User as UserIcon, Building2, Loader2, LogIn, UserPlus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { isFirebaseClientConfigured, firebaseClientAuth } from '../services/firebase';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
} from 'firebase/auth';
import { api, setApiToken } from '../services/api';

export const AuthPage: React.FC = () => {
  const { login, register, user, logout, projects, setActiveProject } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const notice = (location.state as any)?.message || '';

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [institution, setInstitution] = useState('');
  const [department, setDepartment] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (user) {
    return (
      <div className="mx-auto max-w-2xl space-y-5">
        <div className="glass-panel space-y-4 p-6">
          <h1 className="font-display text-xl font-bold text-white">Innovator Profile</h1>
          <div className="grid gap-2 text-sm text-slate-300 sm:grid-cols-2">
            <p><strong className="text-cyan-300">Name:</strong> {user.name}</p>
            <p><strong className="text-cyan-300">Email:</strong> {user.email}</p>
            <p><strong className="text-cyan-300">Role:</strong> {user.role}</p>
            <p><strong className="text-cyan-300">Institution:</strong> {user.institution}</p>
            <p><strong className="text-cyan-300">Department:</strong> {user.department}</p>
            <p><strong className="text-cyan-300">Saved Projects:</strong> {projects.length}</p>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => navigate('/workspace')} className="glow-btn text-xs">
              Go to Workspace
            </button>
            <button
              type="button"
              onClick={logout}
              className="rounded-xl border border-white/15 px-4 py-2 text-xs text-slate-300 hover:border-rose-400/40"
            >
              Sign Out
            </button>
          </div>
        </div>

        <div className="glass-panel space-y-3 p-6">
          <h2 className="font-display text-base font-semibold text-white">
            Saved Projects & Project History
          </h2>
          {projects.length === 0 ? (
            <p className="text-xs text-slate-400">
              No saved projects yet. Generate an idea and save it to start your innovation history.
            </p>
          ) : (
            <div className="space-y-2">
              {projects.slice(0, 6).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setActiveProject(p);
                    navigate('/workspace');
                  }}
                  className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-slate-950/60 px-4 py-2.5 text-left text-xs hover:border-cyan-400/40"
                >
                  <div>
                    <p className="font-semibold text-white">{p.title}</p>
                    <p className="text-[11px] text-slate-400">
                      {p.folder} • {p.domain} • Updated {new Date(p.updatedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span className="rounded-full border border-cyan-400/30 bg-cyan-500/10 px-2.5 py-0.5 text-[11px] text-cyan-200">
                    {p.status} ({p.progress}%)
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (isFirebaseClientConfigured && firebaseClientAuth) {
        if (mode === 'register') {
          const cred = await createUserWithEmailAndPassword(firebaseClientAuth, email, password);
          await updateProfile(cred.user, { displayName: name });
          const idToken = await cred.user.getIdToken();
          setApiToken(idToken);
          await api.firebaseSync({ name, institution, department });
        } else {
          const cred = await signInWithEmailAndPassword(firebaseClientAuth, email, password);
          const idToken = await cred.user.getIdToken();
          setApiToken(idToken);
          await api.firebaseSync({});
        }
        window.location.href = '/workspace';
        return;
      }

      if (mode === 'register') {
        await register({ name, email, password, institution, department });
      } else {
        await login(email, password);
      }
      navigate('/workspace');
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md space-y-5">
      <div className="text-center">
        <h1 className="font-display text-2xl font-bold text-white">
          {mode === 'login' ? 'Sign In to IDEA FORGE AI' : 'Create Student Innovator Account'}
        </h1>
        <p className="mt-1 text-xs text-slate-400">
          {isFirebaseClientConfigured
            ? 'Connected via Firebase Authentication'
            : 'Lab Session Auth (Configure VITE_FIREBASE_* keys for cloud Firebase Auth)'}
        </p>
      </div>

      {notice && (
        <div className="rounded-xl border border-cyan-400/30 bg-cyan-500/10 p-3 text-xs text-cyan-200">
          {notice}
        </div>
      )}

      <form onSubmit={handleSubmit} className="glass-panel holographic-border space-y-4 p-6">
        <div className="grid grid-cols-2 rounded-xl border border-white/10 bg-slate-950/70 p-1 text-xs">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`rounded-lg py-2 font-medium transition ${
              mode === 'login' ? 'bg-cyan-500/20 text-cyan-200' : 'text-slate-400'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`rounded-lg py-2 font-medium transition ${
              mode === 'register' ? 'bg-cyan-500/20 text-cyan-200' : 'text-slate-400'
            }`}
          >
            Register
          </button>
        </div>

        {mode === 'register' && (
          <>
            <div>
              <label className="mb-1 block text-xs text-slate-300">Full Name *</label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Rivera"
                  className="glass-input pl-9"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs text-slate-300">Institution</label>
                <div className="relative">
                  <Building2 className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                  <input
                    type="text"
                    value={institution}
                    onChange={(e) => setInstitution(e.target.value)}
                    placeholder="University / College"
                    className="glass-input pl-9"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-300">Department</label>
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  placeholder="Computer Science"
                  className="glass-input"
                />
              </div>
            </div>
          </>
        )}

        <div>
          <label className="mb-1 block text-xs text-slate-300">Email Address *</label>
          <div className="relative">
            <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@university.edu"
              className="glass-input pl-9"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs text-slate-300">Password *</label>
          <div className="relative">
            <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
            <input
              required
              minLength={6}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="glass-input pl-9"
            />
          </div>
        </div>

        {error && <p className="text-xs text-rose-400">{error}</p>}

        <button type="submit" disabled={loading} className="glow-btn w-full">
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : mode === 'login' ? (
            <LogIn className="h-4 w-4" />
          ) : (
            <UserPlus className="h-4 w-4" />
          )}
          {mode === 'login' ? 'Sign In' : 'Create Account'}
        </button>

        {!isFirebaseClientConfigured && mode === 'login' && (
          <div className="rounded-xl border border-white/10 bg-slate-950/60 p-3 text-[11px] text-slate-400">
            <p className="font-semibold text-slate-300">Local Lab Quick Fill:</p>
            <div className="mt-1.5 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setEmail('student@ideaforge.ai');
                  setPassword('Student@1234');
                }}
                className="rounded-lg border border-white/10 px-2.5 py-1 text-cyan-300 hover:border-cyan-400/40"
              >
                Student Demo
              </button>
              <button
                type="button"
                onClick={() => {
                  setEmail('admin@ideaforge.ai');
                  setPassword('Admin@1234');
                }}
                className="rounded-lg border border-white/10 px-2.5 py-1 text-violet-300 hover:border-violet-400/40"
              >
                Admin Demo
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
};
