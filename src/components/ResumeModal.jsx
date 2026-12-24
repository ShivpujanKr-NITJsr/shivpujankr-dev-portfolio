import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Printer, X } from 'lucide-react';
import {
  ACHIEVEMENTS,
  EDUCATION,
  EXPERIENCE,
  PROFILE,
  PROJECTS,
  SKILLS,
} from '../data/portfolioData';

const SKILL_GROUPS = [
  'Languages',
  'Backend',
  'Frontend',
  'Blockchain',
  'Databases',
  'DevOps & Cloud',
  'CS Core',
];

const FEATURED_RESUME_PROJECT_IDS = [
  'land-registry-hlf',
  'yojan-router',
  'smart-notes-ai',
  'notes-you-make',
  'group-chat-app',
  'next-ts-project',
];

function ResumeDocument() {
  const resumeProjects = FEATURED_RESUME_PROJECT_IDS.map((id) =>
    PROJECTS.find((p) => p.id === id)
  ).filter(Boolean);

  return (
    <article className="resume-sheet">
      {/* Header */}
      <header className="resume-header">
        <div>
          <h1 className="resume-name">{PROFILE.name}</h1>
          <p className="resume-headline">
            Software Engineer &nbsp;|&nbsp; Golang &bull; MERN Stack &bull; Java &amp; Spring Boot &bull; Hyperledger Fabric
          </p>
        </div>
        <div className="resume-contact">
          <div>
            <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
            <span> &bull; </span>
            <a href={`tel:${PROFILE.phone.replace(/[^+\d]/g, '')}`}>
              {PROFILE.phone}
            </a>
          </div>
          <div>
            <a
              href={PROFILE.socials.linkedin}
              target="_blank"
              rel="noopener noreferrer"
            >
              linkedin.com/in/shiv-p-kumar-008003198
            </a>
            <span> &bull; </span>
            <a
              href={PROFILE.socials.github}
              target="_blank"
              rel="noopener noreferrer"
            >
              github.com/ShivpujanKr-NITJsr
            </a>
          </div>
          <div>
            <span>{PROFILE.location}</span>
            <span> &bull; </span>
            <a
              href="https://shivpujankr-dev-portfolio.vercel.app"
              target="_blank"
              rel="noopener noreferrer"
            >
              shivpujankr-dev-portfolio.vercel.app
            </a>
          </div>
        </div>
      </header>

      {/* Summary */}
      <section className="resume-section">
        <h2 className="resume-section-title">Summary</h2>
        <p className="resume-summary">{PROFILE.summary}</p>
      </section>

      {/* Experience */}
      <section className="resume-section">
        <h2 className="resume-section-title">Work Experience</h2>
        <div className="resume-stack">
          {EXPERIENCE.map((exp) => (
            <div key={exp.id} className="resume-block">
              <div className="resume-row-between">
                <div className="resume-item-title">
                  <strong>{exp.company}</strong>
                  <span className="resume-sep"> | </span>
                  <span className="resume-role">{exp.role}</span>
                </div>
                <div className="resume-meta">{exp.period}</div>
              </div>
              <div className="resume-submeta">{exp.location}</div>

              {exp.highlights.map((group, gIdx) => (
                <div key={gIdx} className="resume-subblock">
                  <div className="resume-project-label">{group.project}</div>
                  <ul className="resume-bullets">
                    {group.points.map((pt, pIdx) => (
                      <li key={pIdx}>{pt}</li>
                    ))}
                  </ul>
                </div>
              ))}

              {exp.subtleNote && (
                <p className="resume-note">{exp.subtleNote}</p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Projects */}
      <section className="resume-section">
        <h2 className="resume-section-title">Key Projects</h2>
        <div className="resume-stack-tight">
          {resumeProjects.map((proj) => (
            <div key={proj.id} className="resume-block">
              <div className="resume-row-between">
                <div className="resume-item-title">
                  <strong>{proj.title}</strong>
                </div>
                <div className="resume-links">
                  {proj.links.map((link, idx) => (
                    <React.Fragment key={link.url}>
                      {idx > 0 && <span> | </span>}
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {link.label}
                      </a>
                    </React.Fragment>
                  ))}
                </div>
              </div>
              <p className="resume-proj-desc">{proj.shortDesc}</p>
              <div className="resume-tech-line">
                <strong>Tech:</strong> {proj.tags.join(', ')}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Technical Skills */}
      <section className="resume-section resume-block">
        <h2 className="resume-section-title">Technical Skills</h2>
        <div className="resume-skills-grid">
          {SKILL_GROUPS.map((group) => {
            const items = SKILLS.filter((s) => s.category === group).map(
              (s) => s.name
            );
            if (!items.length) return null;
            return (
              <div key={group} className="resume-skill-row">
                <strong>{group}:</strong> {items.join(', ')}
              </div>
            );
          })}
        </div>
      </section>

      {/* Education */}
      <section className="resume-section resume-block">
        <h2 className="resume-section-title">Education</h2>
        <div className="resume-stack-tight">
          {EDUCATION.map((edu, idx) => (
            <div key={idx} className="resume-row-between">
              <div className="resume-edu-left">
                <strong>{edu.degree}</strong> — {edu.school} ({edu.location})
              </div>
              <div className="resume-meta">{edu.period}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Achievements */}
      <section className="resume-section resume-block">
        <h2 className="resume-section-title">Awards &amp; Achievements</h2>
        <ul className="resume-bullets resume-bullets-2col">
          {ACHIEVEMENTS.map((a) => (
            <li key={a.title}>
              <strong>{a.title}:</strong> {a.detail}
            </li>
          ))}
        </ul>
      </section>

      {/* Hobbies */}
      <section className="resume-section resume-block">
        <h2 className="resume-section-title">Hobbies &amp; Interests</h2>
        <p className="resume-summary">
          {PROFILE.hobbies.map((h) => h.name).join('  •  ')}
        </p>
      </section>
    </article>
  );
}

export default function ResumeModal({ open, onClose }) {
  useEffect(() => {
    if (!open) return;
    document.body.classList.add('resume-print-active');
    return () => {
      document.body.classList.remove('resume-print-active');
    };
  }, [open]);

  const handlePrint = () => {
    const previousTitle = document.title;
    document.title = 'Shivpujan_Kumar_Resume';
    window.print();
    setTimeout(() => {
      document.title = previousTitle;
    }, 500);
  };

  return (
    <>
      {/* Dedicated print-only portal mounted directly under <body> so nothing gets duplicated or clipped */}
      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <div id="print-resume-portal">
            <ResumeDocument />
          </div>,
          document.body
        )}

      {/* On-screen modal preview (hidden completely when printing) */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="no-print fixed inset-0 z-50 bg-black/75 backdrop-blur-sm p-2 sm:p-6 flex items-center justify-center overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 14 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[850px] max-h-[92dvh] flex flex-col rounded-2xl overflow-hidden bg-slate-100 border border-slate-300 dark:border-white/20 shadow-2xl"
            >
              <div className="flex items-center justify-between gap-2 px-4 sm:px-6 py-3 bg-white border-b border-slate-200 text-slate-900 flex-shrink-0">
                <div className="min-w-0">
                  <span className="font-semibold text-xs sm:text-sm truncate block">
                    Resume Preview — {PROFILE.name}
                  </span>
                  <span className="text-[11px] text-slate-500 hidden sm:block">
                    Formatted for A4 PDF (clean 2-page ATS layout)
                  </span>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    type="button"
                    onClick={handlePrint}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white bg-violet-600 hover:bg-violet-500 shadow-sm transition-colors"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Print / Save PDF
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                    aria-label="Close resume"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="overflow-y-auto custom-scrollbar p-3 sm:p-6 bg-slate-200/80 flex-1">
                <div className="mx-auto max-w-[210mm] bg-white shadow-lg rounded-sm p-5 sm:p-9 border border-slate-200">
                  <ResumeDocument />
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
