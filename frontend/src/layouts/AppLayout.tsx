import React, { useState } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Atom,
  Compass,
  Lightbulb,
  ShieldAlert,
  Cpu,
  Code2,
  BookOpen,
  Scale,
  FolderKanban,
  ShieldCheck,
  UserCircle,
  Menu,
  X,
  LogOut,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { NeuralBackground3D } from '../components/NeuralBackground3D';
import { FloatingAssistant } from '../components/FloatingAssistant';

const NAV_ITEMS = [
  { to: '/discover', label: 'Problem Discovery', icon: Compass },
  { to: '/generator', label: 'AI Idea Generator', icon: Lightbulb },
  { to: '/innovation-check', label: 'Innovation Check', icon: ShieldAlert },
  { to: '/architect', label: 'Project Architect', icon: Cpu },
  { to: '/prototype', label: 'Prototype Builder', icon: Code2 },
  { to: '/research', label: 'Research Assistant', icon: BookOpen },
  { to: '/compare', label: 'Comparison Lab', icon: Scale },
  { to: '/workspace', label: 'Innovation Workspace', icon: FolderKanban },
];

export const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout, activeIdea, activeProject, capabilities, systemConfig } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [spotlight, setSpotlight] = useState({ x: 50, y: 20 });
  const location = useLocation();

  const isLanding = location.pathname === '/';

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const x = Math.round((e.clientX / window.innerWidth) * 100);
    const y = Math.round((e.clientY / window.innerHeight) * 100);
    setSpotlight({ x, y });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      className="relative min-h-screen text-slate-100"
      style={{
        backgroundImage: `radial-gradient(600px circle at ${spotlight.x}% ${spotlight.y}%, rgba(34,211,238,0.08), transparent 45%)`,
      }}
    >
      <NeuralBackground3D />

      {/* Top Glass Navbar */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#030712]/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            {!isLanding && (
              <button
                type="button"
                onClick={() => setMobileOpen((s) => !s)}
                className="rounded-lg border border-white/10 p-2 text-slate-300 hover:text-cyan-300 lg:hidden"
                aria-label="Toggle navigation menu"
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            )}
            <Link to="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 via-blue-500 to-violet-600 shadow-[0_0_20px_rgba(34,211,238,0.35)]">
                <Atom className="h-5 w-5 text-white" />
              </div>
              <div>
                <span className="font-display text-base font-bold tracking-wide text-white">
                  IDEA FORGE <span className="text-cyan-400">AI</span>
                </span>
                <p className="hidden text-[10px] uppercase tracking-widest text-slate-400 sm:block">
                  From Imagination to Innovation
                </p>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-2.5">
            {capabilities && (
              <span
                className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-slate-900/70 px-3 py-1 text-[11px] text-slate-300 md:inline-flex"
                title="Active backend engine status"
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    capabilities.geminiConnected ? 'bg-emerald-400' : 'bg-amber-400'
                  }`}
                />
                {capabilities.geminiConnected ? 'Gemini Live' : 'Synthesizer Mode'}
              </span>
            )}

            {(activeProject || activeIdea) && (
              <span className="hidden max-w-[200px] truncate rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-xs text-cyan-200 xl:inline-block">
                Active: {activeProject?.title || activeIdea?.projectTitle}
              </span>
            )}

            {user ? (
              <div className="flex items-center gap-2">
                {user.role === 'admin' && (
                  <Link
                    to="/admin"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-violet-400/40 bg-violet-500/15 px-3 py-1.5 text-xs font-medium text-violet-200 hover:bg-violet-500/25"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Admin
                  </Link>
                )}
                <Link
                  to="/workspace"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-slate-900/80 px-3 py-1.5 text-xs text-slate-200 hover:border-cyan-400/40"
                >
                  <UserCircle className="h-4 w-4 text-cyan-300" />
                  <span className="hidden sm:inline">{user.name.split(' ')[0]}</span>
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  title="Sign out"
                  className="rounded-xl border border-white/10 p-1.5 text-slate-400 hover:border-rose-400/40 hover:text-rose-300"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/auth"
                  className="rounded-xl border border-white/15 px-3.5 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-400/40 hover:text-cyan-200"
                >
                  Sign In
                </Link>
                <Link to="/generator" className="glow-btn px-3.5 py-1.5 text-xs">
                  Launch Lab
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {(systemConfig?.maintenanceMode || systemConfig?.announcementBanner) && (
        <div
          className={`border-b px-4 py-2 text-center text-xs ${
            systemConfig.maintenanceMode
              ? 'border-amber-400/30 bg-amber-500/15 text-amber-200'
              : 'border-cyan-400/20 bg-cyan-500/10 text-cyan-200'
          }`}
        >
          {systemConfig.maintenanceMode
            ? 'Maintenance Mode Active — Non-admin generation and workspace edits are temporarily paused.'
            : systemConfig.announcementBanner}
        </div>
      )}

      {isLanding ? (
        <main>{children}</main>
      ) : (
        <div className="mx-auto flex max-w-[1440px] gap-6 px-4 py-6 sm:px-6">
          {/* Desktop Sidebar */}
          <aside className="hidden w-64 shrink-0 lg:block">
            <nav className="glass-panel sticky top-24 space-y-1.5 p-3">
              <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Innovation Modules
              </p>
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                        isActive
                          ? 'bg-gradient-to-r from-cyan-500/20 to-violet-500/20 text-cyan-200 ring-1 ring-cyan-400/40'
                          : 'text-slate-300 hover:bg-white/5 hover:text-white'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}

              {user?.role === 'admin' && (
                <NavLink
                  to="/admin"
                  className={({ isActive }) =>
                    `mt-2 flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                      isActive
                        ? 'bg-violet-500/25 text-violet-200 ring-1 ring-violet-400/50'
                        : 'text-violet-300 hover:bg-violet-500/10'
                    }`
                  }
                >
                  <ShieldCheck className="h-4 w-4 shrink-0" />
                  <span>Admin Console</span>
                </NavLink>
              )}

              <div className="mt-4 rounded-xl border border-white/10 bg-slate-950/60 p-3 text-[11px] text-slate-400">
                <p className="font-semibold text-cyan-300">Lab Pipeline</p>
                <p className="mt-1 leading-relaxed">
                  DISCOVER → THINK → RESEARCH → INNOVATE → DESIGN → BUILD
                </p>
              </div>
            </nav>
          </aside>

          {/* Mobile Drawer */}
          {mobileOpen && (
            <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm lg:hidden" onClick={() => setMobileOpen(false)}>
              <div
                className="glass-panel h-full w-72 space-y-1.5 rounded-none p-4"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="mb-4 flex items-center justify-between">
                  <span className="font-display font-bold text-white">IDEA FORGE AI</span>
                  <button type="button" onClick={() => setMobileOpen(false)}>
                    <X className="h-5 w-5 text-slate-400" />
                  </button>
                </div>
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium ${
                          isActive
                            ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-400/40'
                            : 'text-slate-300 hover:bg-white/5'
                        }`
                      }
                    >
                      <Icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
                {user?.role === 'admin' && (
                  <NavLink
                    to="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-violet-300 hover:bg-violet-500/10"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    <span>Admin Console</span>
                  </NavLink>
                )}
              </div>
            </div>
          )}

          {/* Main Content */}
          <motion.main
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }}
            className="min-w-0 flex-1 pb-20"
          >
            {children}
          </motion.main>
        </div>
      )}

      <FloatingAssistant />
    </div>
  );
};
