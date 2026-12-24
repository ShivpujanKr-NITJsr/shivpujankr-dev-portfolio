import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Briefcase,
  ChevronDown,
  GraduationCap,
  MapPin,
  Calendar,
  Sparkles,
} from 'lucide-react';
import { EDUCATION } from '../data/portfolioData';
import { usePortfolioData } from '../context/PortfolioDataContext';

export default function AboutExperience() {
  const { profile: PROFILE, experience: EXPERIENCE } = usePortfolioData();
  const [expandedId, setExpandedId] = useState(EXPERIENCE[0]?.id || null);

  return (
    <>
      {/* About Section */}
      <section id="about" className="py-12 sm:py-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            <div className="lg:col-span-4 min-w-0">
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-violet-600 dark:text-violet-400">
                01 / About
              </p>
              <h2 className="mt-2 text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
                Engineering reliable systems end-to-end.
              </h2>
            </div>

            <div className="lg:col-span-8 min-w-0 space-y-4">
              <div className="glass-panel rounded-2xl p-5 sm:p-8 space-y-4">
                {PROFILE.aboutParagraphs.map((para, i) => (
                  <p
                    key={i}
                    className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300"
                  >
                    {para}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Experience & Education Section */}
      <section id="experience" className="py-12 sm:py-24 relative">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="mb-8 sm:mb-12">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-violet-600 dark:text-violet-400">
              02 / Journey
            </p>
            <h2 className="mt-2 text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
              Experience &amp; Education
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-2xl">
              Click any role below to expand projects, contributions, and technical stack.
            </p>
          </div>

          <div className="grid lg:grid-cols-12 gap-8">
            {/* Timeline */}
            <div className="lg:col-span-8 min-w-0 relative pl-5 sm:pl-6 border-l border-slate-200 dark:border-white/15 space-y-4 sm:space-y-5">
              {EXPERIENCE.map((item) => {
                const isOpen = expandedId === item.id;
                return (
                  <div key={item.id} className="relative min-w-0">
                    <span
                      className={`absolute -left-[27px] sm:-left-[31px] top-6 w-3.5 h-3.5 rounded-full border-2 ${
                        item.current
                          ? 'bg-emerald-500 border-emerald-200 dark:border-obsidian shadow-[0_0_0_4px_rgba(16,185,129,0.2)]'
                          : 'bg-violet-500 border-white dark:border-obsidian'
                      }`}
                    />

                    <div
                      className={`glass-panel rounded-2xl overflow-hidden transition-all ${
                        isOpen
                          ? 'border-violet-400/50 dark:border-violet-500/45 shadow-lg shadow-violet-950/10'
                          : 'hover:border-slate-300 dark:hover:border-white/20'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedId(isOpen ? null : item.id)
                        }
                        className="w-full text-left p-4 sm:p-6 flex items-start justify-between gap-3"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-600 dark:text-violet-300 break-words">
                              <Briefcase className="w-3.5 h-3.5 flex-shrink-0" />
                              {item.company}
                            </span>
                            {item.current && (
                              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                                Current
                              </span>
                            )}
                          </div>
                          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                            {item.role}
                          </h3>
                          <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5" />
                              {item.period}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5" />
                              {item.location}
                            </span>
                          </div>
                        </div>

                        <ChevronDown
                          className={`w-5 h-5 flex-shrink-0 text-slate-400 transition-transform duration-200 ${
                            isOpen ? 'rotate-180 text-violet-500' : ''
                          }`}
                        />
                      </button>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.25 }}
                            className="overflow-hidden"
                          >
                            <div className="px-5 sm:px-6 pb-6 pt-1 border-t border-slate-200/70 dark:border-white/10 space-y-4">
                              <p className="text-sm text-slate-600 dark:text-slate-300 pt-3">
                                {item.summary}
                              </p>

                              {item.highlights.map((block, idx) => (
                                <div key={idx} className="space-y-1.5">
                                  <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                                    {block.project}
                                  </h4>
                                  <ul className="space-y-1.5 pl-4 list-disc text-sm text-slate-600 dark:text-slate-400">
                                    {block.points.map((pt, pIdx) => (
                                      <li key={pIdx}>{pt}</li>
                                    ))}
                                  </ul>
                                </div>
                              ))}

                              {item.subtleNote && (
                                <p className="pt-2 border-t border-dashed border-slate-300/70 dark:border-white/10 text-xs italic text-slate-500 dark:text-slate-400 flex items-start gap-1.5">
                                  <Sparkles className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-violet-400/70" />
                                  <span>{item.subtleNote}</span>
                                </p>
                              )}

                              <div className="flex flex-wrap gap-1.5 pt-1">
                                {item.tags.map((tag) => (
                                  <span
                                    key={tag}
                                    className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/10"
                                  >
                                    {tag}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Education Column */}
            <div className="lg:col-span-4 min-w-0 space-y-4">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white mb-2">
                <GraduationCap className="w-4 h-4 text-cyan-500" />
                Education
              </div>

              {EDUCATION.map((edu, idx) => (
                <div key={idx} className="glass-panel rounded-2xl p-5 space-y-1.5">
                  <div className="font-mono text-[11px] text-cyan-600 dark:text-cyan-400">
                    {edu.period}
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {edu.degree}
                  </h3>
                  <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    {edu.school}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {edu.location}
                  </p>
                  <p className="pt-1 text-[11px] text-slate-500 dark:text-slate-400 italic">
                    {edu.highlight}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
