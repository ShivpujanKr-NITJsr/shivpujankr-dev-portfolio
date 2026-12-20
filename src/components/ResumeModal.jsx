import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Printer, X } from 'lucide-react';
import {
  ACHIEVEMENTS,
  EDUCATION,
  EXPERIENCE,
  PROFILE,
} from '../data/portfolioData';

export default function ResumeModal({ open, onClose }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm p-3 sm:p-6 flex items-center justify-center overflow-y-auto"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 14 }}
            onClick={(e) => e.stopPropagation()}
            className="print-resume w-full max-w-3xl max-h-[92dvh] overflow-y-auto custom-scrollbar rounded-2xl bg-white dark:bg-[#0f1320] text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-white/15 shadow-2xl"
          >
            <div className="no-print sticky top-0 z-10 flex items-center justify-between gap-2 px-4 sm:px-6 py-3 bg-white/95 dark:bg-[#0f1320]/95 backdrop-blur-md border-b border-slate-200 dark:border-white/10">
              <span className="font-semibold text-xs sm:text-sm truncate min-w-0">
                Resume — {PROFILE.name}
              </span>
              <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-violet-600 hover:bg-violet-500"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print / Save PDF
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10"
                  aria-label="Close resume"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-4 sm:p-8 space-y-6 text-sm">
              {/* Header */}
              <div className="border-b border-slate-200 dark:border-white/10 pb-4">
                <h2 className="text-2xl font-extrabold">{PROFILE.name}</h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                  {PROFILE.email} · {PROFILE.phone} · {PROFILE.location}
                </p>
                <p className="text-xs text-violet-600 dark:text-violet-400 mt-1">
                  GitHub: ShivpujanKr-NITJsr · LinkedIn: shiv-p-kumar-008003198
                </p>
              </div>

              {/* Experience */}
              <div className="space-y-4">
                <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-violet-600 dark:text-violet-400">
                  Work Experience
                </h3>
                {EXPERIENCE.map((exp) => (
                  <div key={exp.id} className="space-y-1">
                    <div className="flex flex-wrap justify-between gap-1 font-bold">
                      <span>
                        {exp.company} — {exp.role}
                      </span>
                      <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                        {exp.period}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {exp.location}
                    </p>
                    <ul className="pl-4 list-disc text-xs text-slate-700 dark:text-slate-300 space-y-1 pt-1">
                      {exp.highlights.flatMap((h) => h.points).slice(0, 4).map((pt, idx) => (
                        <li key={idx}>{pt}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              {/* Education */}
              <div className="space-y-2 border-t border-slate-200 dark:border-white/10 pt-4">
                <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-violet-600 dark:text-violet-400">
                  Education
                </h3>
                {EDUCATION.map((edu, i) => (
                  <div key={i} className="flex flex-wrap justify-between gap-1 text-xs">
                    <span>
                      <strong>{edu.degree}</strong> — {edu.school}
                    </span>
                    <span className="font-mono text-slate-500">{edu.period}</span>
                  </div>
                ))}
              </div>

              {/* Achievements */}
              <div className="space-y-2 border-t border-slate-200 dark:border-white/10 pt-4">
                <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-violet-600 dark:text-violet-400">
                  Achievements
                </h3>
                <ul className="pl-4 list-disc text-xs text-slate-700 dark:text-slate-300 space-y-1">
                  {ACHIEVEMENTS.map((a) => (
                    <li key={a.title}>
                      <strong>{a.title}:</strong> {a.detail}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
