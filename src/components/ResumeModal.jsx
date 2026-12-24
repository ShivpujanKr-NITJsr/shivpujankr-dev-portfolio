import React, { useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Printer, Download, Loader2, X } from 'lucide-react';
import {
  ACHIEVEMENTS,
  EDUCATION,
  FOCUS_TRACKS,
  SKILLS,
} from '../data/portfolioData';
import { usePortfolioData } from '../context/PortfolioDataContext';
import {
  downloadResumePdf,
  normalizeTelHref,
  normalizeUrl,
} from '../utils/generateResumePdf';

export function formatExperienceForTrack(exp, track) {
  if (!track || track.id !== 'golang') return exp;
  if (exp.id !== 'gbtech' && !String(exp.company || '').toLowerCase().includes('gbtech')) {
    return exp;
  }
  return {
    ...exp,
    role: 'Full Stack Developer',
    highlights: (exp.highlights || []).map((h) => ({
      ...h,
      project: String(h.project || '')
        .replace(/\s*[—-]\s*TypeScript,\s*NestJS/i, '')
        .replace(/\s*\(TypeScript\)/i, ''),
    })),
  };
}

export function matchesTrack(item, track) {
  if (!track || track.id === 'all') return true;
  if (Array.isArray(item.tracks) && item.tracks.length > 0) {
    return item.tracks.includes(track.id);
  }
  const blob = JSON.stringify(item).toLowerCase();
  return track.keywords.some((kw) => blob.includes(kw));
}

function scoreItemRelevance(item, track) {
  if (!track || track.id === 'all') return 0;
  let score = 0;
  if (Array.isArray(item.tracks) && item.tracks.includes(track.id)) score += 10;
  const blob = JSON.stringify(item).toLowerCase();
  for (const kw of track.keywords) {
    if (blob.includes(kw)) score += 1;
  }
  return score;
}

export function ResumeDocument({
  profile,
  experience,
  projects,
  track,
  override = null,
}) {
  const effectiveTrack = track || FOCUS_TRACKS[0];
  const effectiveHeadline =
    (override?.headline && override.headline.trim()) || effectiveTrack.headline;
  const effectiveSummary =
    (override?.summary && override.summary.trim()) ||
    (effectiveTrack.id === 'all' ? profile.summary : effectiveTrack.summary);

  const filteredExperience = useMemo(() => {
    const visibleExp = (experience || []).filter((e) => e.visible !== false);
    const matched = visibleExp.filter((exp) => matchesTrack(exp, effectiveTrack));
    const list = matched.length > 0 ? matched : visibleExp;
    return list.map((rawExp) => {
      const exp = formatExperienceForTrack(rawExp, effectiveTrack);
      if (effectiveTrack.id === 'all') return exp;
      const scoredHighlights = [...(exp.highlights || [])].sort(
        (a, b) =>
          scoreItemRelevance(b, effectiveTrack) -
          scoreItemRelevance(a, effectiveTrack)
      );
      return { ...exp, highlights: scoredHighlights };
    });
  }, [experience, effectiveTrack]);

  const filteredProjects = useMemo(() => {
    const visibleProj = (projects || []).filter((p) => p.visible !== false);
    const matched = visibleProj.filter((proj) =>
      matchesTrack(proj, effectiveTrack)
    );
    const list = matched.length > 0 ? matched : visibleProj;
    const sorted =
      effectiveTrack.id === 'all'
        ? list
        : [...list].sort(
            (a, b) =>
              scoreItemRelevance(b, effectiveTrack) -
              scoreItemRelevance(a, effectiveTrack)
          );
    return sorted.slice(0, 6);
  }, [projects, effectiveTrack]);

  const orderedSkillGroups = useMemo(
    () => effectiveTrack.skillOrder || FOCUS_TRACKS[0].skillOrder,
    [effectiveTrack]
  );

  return (
    <article className="resume-sheet">
      {/* Header */}
      <header className="resume-header">
        <div>
          <h1 className="resume-name">{profile.name}</h1>
          <p className="resume-headline">{effectiveHeadline}</p>
        </div>
        <div className="resume-contact">
          <div>
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
            <span> &bull; </span>
            <a href={normalizeTelHref(profile.phone)}>{profile.phone}</a>
          </div>
          <div>
            <a
              href={normalizeUrl(profile.socials.linkedin)}
              target="_blank"
              rel="noopener noreferrer"
            >
              {profile.socials.linkedin
                .replace(/^https?:\/\/(www\.)?/, '')
                .replace(/\/$/, '')}
            </a>
            <span> &bull; </span>
            <a
              href={normalizeUrl(profile.socials.github)}
              target="_blank"
              rel="noopener noreferrer"
            >
              {profile.socials.github
                .replace(/^https?:\/\/(www\.)?/, '')
                .replace(/\/$/, '')}
            </a>
          </div>
          <div>
            <span>{profile.location}</span>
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
        <p className="resume-summary">{effectiveSummary}</p>
      </section>

      {/* Skills placed higher for role-focused resumes inside /admin */}
      {effectiveTrack.id !== 'all' && (
        <section className="resume-section resume-block">
          <h2 className="resume-section-title">Technical Skills</h2>
          <div className="resume-skills-grid">
            {orderedSkillGroups.map((group) => {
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
      )}

      {/* Experience */}
      <section className="resume-section">
        <h2 className="resume-section-title">Work Experience</h2>
        <div className="resume-stack">
          {filteredExperience.map((exp) => (
            <div key={exp.id} className="resume-block">
              <div className="resume-row-between">
                <div className="resume-item-title">
                  <strong>{exp.company}</strong>
                  <span className="resume-sep"> | </span>
                  <span className="resume-role">{exp.role}</span>
                </div>
                <div className="resume-meta">{exp.period}</div>
              </div>
              {exp.location && (
                <div className="resume-submeta">{exp.location}</div>
              )}

              {(exp.highlights || []).map((group, gIdx) => (
                <div key={gIdx} className="resume-subblock">
                  <div className="resume-project-label">{group.project}</div>
                  <ul className="resume-bullets">
                    {(group.points || []).map((pt, pIdx) => (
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
          {filteredProjects.map((proj) => (
            <div key={proj.id} className="resume-block">
              <div className="resume-row-between">
                <div className="resume-item-title">
                  <strong>{proj.title}</strong>
                </div>
                <div className="resume-links">
                  {(proj.links || []).map((link, idx) => (
                    <React.Fragment key={link.url}>
                      {idx > 0 && <span> | </span>}
                      <a
                        href={normalizeUrl(link.url)}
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
              {proj.tags?.length > 0 && (
                <div className="resume-tech-line">
                  <strong>Tech:</strong> {proj.tags.join(', ')}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Skills at standard bottom slot for common public resume */}
      {effectiveTrack.id === 'all' && (
        <section className="resume-section resume-block">
          <h2 className="resume-section-title">Technical Skills</h2>
          <div className="resume-skills-grid">
            {orderedSkillGroups.map((group) => {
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
      )}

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
          {profile.hobbies.map((h) => h.name).join('  •  ')}
        </p>
      </section>
    </article>
  );
}

// Public Resume Modal — ONE clean common resume (role-specific resumes live inside /admin)
export default function ResumeModal({ open, onClose }) {
  const { profile, resumeOverrides, experience, projects } = usePortfolioData();
  const [downloading, setDownloading] = React.useState(false);
  const commonTrack = FOCUS_TRACKS[0];
  const commonOverride = resumeOverrides?.all || null;

  useEffect(() => {
    if (!open) return;
    document.body.classList.add('resume-print-active');
    return () => {
      document.body.classList.remove('resume-print-active');
    };
  }, [open]);

  const handleDownloadPdf = async () => {
    setDownloading(true);
    try {
      await downloadResumePdf({
        profile,
        experience,
        projects,
        track: commonTrack,
        override: commonOverride,
        filename: 'Shivpujan_Kumar_Resume.pdf',
      });
    } finally {
      setDownloading(false);
    }
  };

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
      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <div id="print-resume-portal">
            <ResumeDocument
              profile={profile}
              experience={experience}
              projects={projects}
              track={commonTrack}
              override={commonOverride}
            />
          </div>,
          document.body
        )}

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
              className="w-full max-w-[880px] max-h-[92dvh] flex flex-col rounded-2xl overflow-hidden bg-slate-100 border border-slate-300 dark:border-white/20 shadow-2xl"
            >
              <div className="flex items-center justify-between gap-2 px-4 sm:px-6 py-3 bg-white border-b border-slate-200 text-slate-900 flex-shrink-0">
                <div className="min-w-0">
                  <span className="font-semibold text-xs sm:text-sm truncate block">
                    Resume — {profile.name}
                  </span>
                  <span className="text-[11px] text-slate-500 hidden sm:block">
                    Formatted for A4 PDF (clean ATS layout)
                  </span>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    type="button"
                    disabled={downloading}
                    onClick={handleDownloadPdf}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white bg-violet-600 hover:bg-violet-500 shadow-sm transition-colors disabled:opacity-60"
                  >
                    {downloading ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Download className="w-3.5 h-3.5" />
                    )}
                    Download PDF
                  </button>
                  <button
                    type="button"
                    onClick={handlePrint}
                    className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 bg-slate-100 border border-slate-300 hover:bg-slate-200 transition-colors"
                    title="Select 'Save as PDF' to keep links clickable"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Print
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
                  <ResumeDocument
                    profile={profile}
                    experience={experience}
                    projects={projects}
                    track={commonTrack}
                    override={commonOverride}
                  />
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
