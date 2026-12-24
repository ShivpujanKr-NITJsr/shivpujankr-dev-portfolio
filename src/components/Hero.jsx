import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  FileText,
  Github,
  Linkedin,
  Mail,
  MapPin,
  Package,
  Terminal,
} from 'lucide-react';
import { TERMINAL_TABS } from '../data/portfolioData';
import { usePortfolioData } from '../context/PortfolioDataContext';

export default function Hero({ onOpenResume, githubStats }) {
  const { profile: PROFILE } = usePortfolioData();
  const [roleIndex, setRoleIndex] = useState(0);
  const [activeTab, setActiveTab] = useState('profile.go');

  useEffect(() => {
    const timer = setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % PROFILE.subRoles.length);
    }, 3200);
    return () => clearInterval(timer);
  }, [PROFILE.subRoles.length]);

  const stats = PROFILE.stats.map((s) => {
    if (s.label === 'Public GitHub Repos' && githubStats?.public_repos) {
      return { ...s, value: `${githubStats.public_repos}` };
    }
    return s;
  });

  return (
    <section
      id="home"
      className="relative pt-24 pb-14 sm:pt-36 sm:pb-24 overflow-hidden"
    >
      {/* Subtle atmospheric glow */}
      <div className="pointer-events-none absolute inset-0 -z-10 bg-grid-pattern [mask-image:radial-gradient(ellipse_80%_60%_at_50%_20%,black,transparent)]" />
      <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[90vw] max-w-[780px] h-[300px] sm:h-[420px] rounded-full bg-violet-600/20 dark:bg-violet-600/18 blur-[100px] sm:blur-[120px] -z-10" />
      <div className="pointer-events-none absolute top-40 right-0 w-[220px] sm:w-[340px] h-[220px] sm:h-[340px] rounded-full bg-cyan-500/15 blur-[80px] sm:blur-[100px] -z-10" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-8 items-center">
          {/* Left column */}
          <motion.div
            className="lg:col-span-7 min-w-0"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-medium bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 mb-5 max-w-full">
              <span className="w-2 h-2 flex-shrink-0 rounded-full bg-emerald-500 animate-pulse" />
              <span className="leading-snug">{PROFILE.availability}</span>
            </div>

            <h1 className="text-[2rem] sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1] text-slate-900 dark:text-white break-words">
              Hi, I&apos;m{' '}
              <span className="gradient-text">{PROFILE.name}</span>
            </h1>

            <div className="mt-3 sm:mt-4 min-h-[3.25rem] sm:min-h-[2.75rem] flex items-center">
              <AnimatePresence mode="wait">
                <motion.p
                  key={roleIndex}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.28 }}
                  className="text-base sm:text-2xl font-semibold leading-snug text-slate-700 dark:text-slate-200 break-words"
                >
                  {PROFILE.subRoles[roleIndex]}
                </motion.p>
              </AnimatePresence>
            </div>

            <p className="mt-3 sm:mt-5 text-sm sm:text-lg leading-relaxed text-slate-600 dark:text-slate-400 max-w-2xl">
              {PROFILE.summary}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 flex-shrink-0 text-violet-500" />
                {PROFILE.location}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Terminal className="w-4 h-4 flex-shrink-0 text-cyan-500" />
                B.Tech, NIT Jamshedpur
              </span>
            </div>

            <div className="mt-7 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
              <a
                href="#projects"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 shadow-lg shadow-violet-500/25 transition-all hover:-translate-y-0.5"
              >
                Explore Projects
                <ArrowRight className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={onOpenResume}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-slate-800 dark:text-slate-100 bg-white dark:bg-white/5 border border-slate-300 dark:border-white/15 hover:border-violet-400/70 transition-all hover:-translate-y-0.5"
              >
                <FileText className="w-4 h-4 text-violet-500" />
                Interactive Resume
              </button>
              <a
                href="#contact"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 sm:py-3 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-violet-600 dark:hover:text-violet-400 transition-colors"
              >
                Let&apos;s Talk
              </a>
            </div>

            <div className="mt-7 flex items-center gap-3">
              {[
                { href: PROFILE.socials.github, label: 'GitHub', icon: Github },
                { href: PROFILE.socials.linkedin, label: 'LinkedIn', icon: Linkedin },
                { href: PROFILE.socials.npm, label: 'npm (yojan)', icon: Package },
                { href: `mailto:${PROFILE.email}`, label: 'Email', icon: Mail },
              ].map(({ href, label, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target={href.startsWith('http') ? '_blank' : undefined}
                  rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
                  aria-label={label}
                  title={label}
                  className="p-2.5 rounded-xl text-slate-600 dark:text-slate-300 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 hover:text-violet-600 dark:hover:text-violet-300 hover:border-violet-400/60 transition-all hover:-translate-y-0.5"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </motion.div>

          {/* Right column: interactive code/terminal card */}
          <motion.div
            className="lg:col-span-5 min-w-0 w-full"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.12 }}
          >
            <div className="rounded-2xl overflow-hidden bg-[#0c0f1a] border border-white/10 shadow-2xl shadow-violet-950/25 w-full max-w-full">
              <div className="flex flex-wrap items-center justify-between gap-2 px-3 sm:px-4 py-2.5 sm:py-3 border-b border-white/10 bg-white/[0.03]">
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
                </div>
                <div className="flex items-center gap-1 overflow-x-auto max-w-full custom-scrollbar">
                  {Object.keys(TERMINAL_TABS).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setActiveTab(tab)}
                      className={`px-2 sm:px-2.5 py-1 rounded-md text-[10px] sm:text-[11px] font-mono whitespace-nowrap transition-colors ${
                        activeTab === tab
                          ? 'bg-violet-500/25 text-violet-200 border border-violet-400/40'
                          : 'text-slate-400 hover:text-slate-200 border border-transparent'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-4 sm:p-5 overflow-x-auto custom-scrollbar min-h-[240px] sm:min-h-[290px] w-full">
                <AnimatePresence mode="wait">
                  <motion.pre
                    key={activeTab}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18 }}
                    className="font-mono text-[11px] sm:text-[12.5px] leading-relaxed text-slate-200 whitespace-pre"
                  >
                    {TERMINAL_TABS[activeTab]}
                  </motion.pre>
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Metrics Strip */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.25 }}
          className="mt-10 sm:mt-14 grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4"
        >
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="glass-panel rounded-2xl p-3.5 sm:p-5 hover:border-violet-400/40 transition-colors min-w-0"
            >
              <div className="text-xl sm:text-3xl font-extrabold gradient-text">
                {stat.value}
              </div>
              <div className="mt-1 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100">
                {stat.label}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {stat.note}
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
