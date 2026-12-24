import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Copy,
  FileText,
  Github,
  Linkedin,
  Moon,
  Package,
  Search,
  Sun,
} from 'lucide-react';
import { usePortfolioData } from '../context/PortfolioDataContext';

export default function CommandPalette({
  open,
  onClose,
  darkMode,
  onToggleTheme,
  onOpenResume,
  onSelectProjectSearch,
  onNotify,
}) {
  const { profile: PROFILE, projects: PROJECTS } = usePortfolioData();
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (open) setQuery('');
  }, [open]);

  const actions = [
    { label: 'Jump to About', group: 'Navigate', href: '#about', icon: ArrowRight },
    { label: 'Jump to Experience', group: 'Navigate', href: '#experience', icon: ArrowRight },
    { label: 'Jump to Skills', group: 'Navigate', href: '#skills', icon: ArrowRight },
    { label: 'Jump to Projects', group: 'Navigate', href: '#projects', icon: ArrowRight },
    { label: 'Jump to Achievements', group: 'Navigate', href: '#achievements', icon: ArrowRight },
    { label: 'Jump to Contact', group: 'Navigate', href: '#contact', icon: ArrowRight },
    {
      label: 'Open Interactive Resume',
      group: 'Actions',
      onClick: onOpenResume,
      icon: FileText,
    },
    {
      label: `Copy Email (${PROFILE.email})`,
      group: 'Actions',
      onClick: async () => {
        try {
          await navigator.clipboard.writeText(PROFILE.email);
          onNotify?.(`Copied ${PROFILE.email}`);
        } catch (_err) {
          onNotify?.(PROFILE.email);
        }
      },
      icon: Copy,
    },
    {
      label: darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode',
      group: 'Actions',
      onClick: onToggleTheme,
      icon: darkMode ? Sun : Moon,
    },
    {
      label: 'Open GitHub Profile',
      group: 'Links',
      href: PROFILE.socials.github,
      external: true,
      icon: Github,
    },
    {
      label: 'Open LinkedIn Profile',
      group: 'Links',
      href: PROFILE.socials.linkedin,
      external: true,
      icon: Linkedin,
    },
    {
      label: 'Open yojan on npm',
      group: 'Links',
      href: PROFILE.socials.npm,
      external: true,
      icon: Package,
    },
    ...PROJECTS.map((p) => ({
      label: `Project: ${p.title}`,
      group: 'Projects',
      onClick: () => {
        onSelectProjectSearch?.(p.title);
        const el = document.getElementById('projects');
        el?.scrollIntoView({ behavior: 'smooth' });
      },
      icon: Search,
    })),
  ];

  const q = query.trim().toLowerCase();
  const filtered = q
    ? actions.filter(
        (a) =>
          a.label.toLowerCase().includes(q) ||
          a.group.toLowerCase().includes(q)
      )
    : actions;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm p-3 sm:p-4 pt-16 sm:pt-28 flex items-start justify-center"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            transition={{ duration: 0.16 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl overflow-hidden bg-white dark:bg-[#101422] border border-slate-200 dark:border-white/15 shadow-2xl"
          >
            <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-200 dark:border-white/10">
              <Search className="w-4 h-4 text-slate-400" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type a command or search projects..."
                className="flex-1 bg-transparent text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
              />
              <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/10 text-slate-500">
                ESC
              </kbd>
            </div>

            <div className="max-h-80 overflow-y-auto custom-scrollbar p-2">
              {filtered.length === 0 ? (
                <div className="py-8 text-center text-sm text-slate-500">
                  No commands found for &ldquo;{query}&rdquo;.
                </div>
              ) : (
                filtered.map((item) => {
                  const Icon = item.icon;
                  if (item.href) {
                    return (
                      <a
                        key={item.label}
                        href={item.href}
                        target={item.external ? '_blank' : undefined}
                        rel={item.external ? 'noopener noreferrer' : undefined}
                        onClick={onClose}
                        className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-sm text-slate-700 dark:text-slate-200 hover:bg-violet-500/10 hover:text-violet-700 dark:hover:text-violet-200 transition-colors"
                      >
                        <span className="flex items-center gap-2.5 truncate">
                          <Icon className="w-4 h-4 opacity-70 flex-shrink-0" />
                          <span className="truncate">{item.label}</span>
                        </span>
                        <span className="text-[10px] font-mono uppercase text-slate-400">
                          {item.group}
                        </span>
                      </a>
                    );
                  }
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => {
                        item.onClick?.();
                        onClose();
                      }}
                      className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-sm text-left text-slate-700 dark:text-slate-200 hover:bg-violet-500/10 hover:text-violet-700 dark:hover:text-violet-200 transition-colors"
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <Icon className="w-4 h-4 opacity-70 flex-shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </span>
                      <span className="text-[10px] font-mono uppercase text-slate-400">
                        {item.group}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
