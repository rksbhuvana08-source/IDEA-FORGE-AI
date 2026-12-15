import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Compass,
  Lightbulb,
  ShieldAlert,
  Cpu,
  Code2,
  BookOpen,
  Scale,
  FolderKanban,
  FileDown,
  Sparkles,
} from 'lucide-react';
import { InnovationCore3D } from '../components/InnovationCore3D';
import { fadeInUp } from '../animations/motionVariants';

const FLOATING_CARDS = [
  {
    title: 'Smart Campus Microgrid Optimizer',
    domain: 'Environment & Smart Cities',
    tag: 'AI Forecasting + IoT',
  },
  {
    title: 'Accessible Lecture Concept Mapper',
    domain: 'Education & Accessibility',
    tag: 'Multimodal PDF + RAG',
  },
  {
    title: 'Precision Crop Disease Triage',
    domain: 'Agriculture',
    tag: 'Edge Vision + Advisory',
  },
];

const WORKFLOW_STEPS = [
  { step: '01', title: 'Discover Problems', desc: 'Scan real domain pain points across 10+ industries without fabricated stats.', icon: Compass },
  { step: '02', title: 'Forge Structured Ideas', desc: 'Generate 14-point innovation concepts tailored to budget, timeline, and stack.', icon: Lightbulb },
  { step: '03', title: 'Verify & Research', desc: 'Query live OpenAlex, arXiv & CrossRef papers and run preliminary differentiation checks.', icon: BookOpen },
  { step: '04', title: 'Architect & Prototype', desc: 'Synthesize Mermaid system diagrams, API contracts, starter code & PDF dossiers.', icon: Cpu },
];

const ECOSYSTEM_MODULES = [
  { to: '/discover', title: 'Problem Discovery', desc: 'Identify solvable domain bottlenecks', icon: Compass },
  { to: '/generator', title: 'AI Idea Generator', desc: '14-section structured project concepts', icon: Lightbulb },
  { to: '/innovation-check', title: 'Innovation Check', desc: 'Compare against live research & products', icon: ShieldAlert },
  { to: '/architect', title: 'Project Architect', desc: 'Interactive Mermaid blueprints & schemas', icon: Cpu },
  { to: '/prototype', title: 'Prototype Builder', desc: 'Starter code, API contracts & milestones', icon: Code2 },
  { to: '/research', title: 'Research Assistant', desc: 'Live paper search & PDF summarization', icon: BookOpen },
  { to: '/compare', title: 'Comparison Lab', desc: 'Compare up to 3 ideas qualitatively', icon: Scale },
  { to: '/workspace', title: 'Innovation Workspace', desc: 'Save projects, notes & export PDFs', icon: FolderKanban },
];

export const LandingPage: React.FC = () => {
  return (
    <div className="relative overflow-hidden">
      {/* Hero Section */}
      <section className="mx-auto grid max-w-[1440px] items-center gap-10 px-4 pb-16 pt-10 sm:px-6 lg:grid-cols-12 lg:pt-16">
        <div className="space-y-6 lg:col-span-7">
          <motion.div
            variants={fadeInUp}
            initial="hidden"
            animate="visible"
            className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-4 py-1.5 text-xs font-medium text-cyan-200"
          >
            <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
            AI-POWERED INVENTION & INNOVATION ECOSYSTEM
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
            className="font-display text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl"
          >
            EVERY GREAT INVENTION STARTS WITH AN{' '}
            <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-violet-400 bg-clip-text text-transparent">
              IDEA.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.16 }}
            className="max-w-2xl text-lg text-slate-300"
          >
            Discover problems. Explore possibilities. Engineer the future with AI.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.22 }}
            className="flex flex-wrap items-center gap-4 pt-2"
          >
            <Link to="/generator" className="glow-btn px-6 py-3 text-sm font-semibold">
              Start Creating
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#explore-modules"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-slate-900/60 px-6 py-3 text-sm font-semibold text-slate-200 backdrop-blur-md transition hover:border-cyan-400/50 hover:text-cyan-200"
            >
              Explore Innovations
            </a>
          </motion.div>

          {/* Animated Capabilities Stats */}
          <div className="grid grid-cols-2 gap-3 pt-4 sm:grid-cols-4">
            {[
              { label: 'Innovation Modules', val: '10+' },
              { label: 'Structured Idea Fields', val: '14' },
              { label: 'Academic Indices', val: '3 Live' },
              { label: 'Export Format', val: 'PDF Dossier' },
            ].map((stat, idx) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 + idx * 0.06 }}
                className="glass-panel p-3.5"
              >
                <p className="font-display text-xl font-bold text-cyan-300">{stat.val}</p>
                <p className="text-[11px] text-slate-400">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* 3D Core + Floating Concept Cards */}
        <div className="relative lg:col-span-5">
          <div className="glass-panel holographic-border p-4">
            <InnovationCore3D className="h-[340px] w-full sm:h-[380px]" />
            <div className="mt-2 flex items-center justify-between px-2 text-xs text-slate-400">
              <span>Interactive 3D Innovation Core (Drag to Orbit)</span>
              <span className="text-cyan-300">OS v1.0</span>
            </div>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
            {FLOATING_CARDS.map((card, i) => (
              <motion.div
                key={card.title}
                animate={{ y: [0, -5, 0] }}
                transition={{ duration: 4 + i, repeat: Infinity, ease: 'easeInOut' }}
                className="glass-panel-hover flex items-center justify-between px-4 py-3"
              >
                <div>
                  <p className="text-xs font-semibold text-white">{card.title}</p>
                  <p className="text-[11px] text-slate-400">{card.domain}</p>
                </div>
                <span className="rounded-full border border-cyan-400/30 bg-cyan-500/10 px-2.5 py-0.5 text-[10px] text-cyan-200">
                  {card.tag}
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How IDEA FORGE AI Works */}
      <section className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
              How IDEA FORGE AI Works
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
              DISCOVER → THINK → RESEARCH → INNOVATE → DESIGN → BUILD
            </h2>
          </div>
          <p className="max-w-md text-sm text-slate-400">
            Designed for college innovators and researchers with strict research integrity—separating
            AI synthesis from verified literature.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {WORKFLOW_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.step} className="glass-panel-hover p-5">
                <div className="mb-3 flex items-center justify-between">
                  <span className="font-mono text-xs text-cyan-400">{item.step}</span>
                  <Icon className="h-5 w-5 text-violet-300" />
                </div>
                <h3 className="font-display text-lg font-semibold text-white">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Explore Modules Grid */}
      <section id="explore-modules" className="mx-auto max-w-[1440px] px-4 pb-20 pt-6 sm:px-6">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-violet-400">
            AI Research Operating System
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
            Explore Innovation Modules
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ECOSYSTEM_MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <Link key={mod.to} to={mod.to} className="glass-panel-hover group p-5">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500/20 to-violet-500/20 ring-1 ring-white/10 group-hover:ring-cyan-400/40">
                  <Icon className="h-5 w-5 text-cyan-300" />
                </div>
                <h3 className="font-display text-base font-semibold text-white group-hover:text-cyan-200">
                  {mod.title}
                </h3>
                <p className="mt-1 text-xs text-slate-400">{mod.desc}</p>
              </Link>
            );
          })}
        </div>

        <div className="mt-10 glass-panel flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <FileDown className="h-6 w-6 text-cyan-300" />
            <div>
              <h3 className="font-display text-base font-semibold text-white">
                Ready to export your capstone or hackathon dossier?
              </h3>
              <p className="text-xs text-slate-400">
                Save any generated idea into your Workspace and export an 11-section formatted PDF report.
              </p>
            </div>
          </div>
          <Link to="/workspace" className="glow-btn shrink-0 text-xs">
            Open Innovation Workspace
          </Link>
        </div>
      </section>
    </div>
  );
};
