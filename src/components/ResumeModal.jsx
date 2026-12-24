import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Printer, X, Filter } from 'lucide-react';
import {
  ACHIEVEMENTS,
  EDUCATION,
  FOCUS_TRACKS,
  SKILLS,
} from '../data/portfolioData';
import { usePortfolioData } from '../context/PortfolioDataContext';

function matchesTrack(item, track) {
  if (!track || track.id === 'all') return true;
  if (Array.isArray(item.tracks) && item.tracks.length > 0) {
    return item.tracks.includes(track.id);
  }
  // Fallback keyword matching for custom admin entries with no explicit track tags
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

function ResumeDocument({ profile, experience, projects, track }) {
  const filteredExperience = useMemo(() => {
    const matched = experience.filter((exp) => matchesTrack(exp, track));
    const list = matched.length > 0 ? matched : experience;
    return list.map((exp) => {
      if (track.id === 'all') return exp;
      const scoredHighlights = [...(exp.highlights || [])].sort(
        (a, b) => scoreItemRelevance(b, track) - scoreItemRelevance(a, track)
      );
      return { ...exp, highlights: scoredHighlights };
    });
  }, [experience, track]);

  const filteredProjects = useMemo(() => {
    const matched = projects.filter((proj) => matchesTrack(proj, track));
    const list = matched.length > 0 ? matched : projects;
    const sorted =
      track.id === 'all'
        ? list
        : [...list].sort(
            (a, b) => scoreItemRelevance(b, track) - scoreItemRelevance(a, track)
          );
    return sorted.slice(0, track.id === 'all' ? 6 : 6);
  }, [projects, track]);

  const orderedSkillGroups = useMemo(() => {
    return track.skillOrder || FOCUS_TRACKS[0].skillOrder;
  }, [track]);

  return (
    <article className="resume-sheet">
      {/* Header */}
      <header className="resume-header">
        <div>
          <h1 className="resume-name">{profile.name}</h1>
          <p className="resume-headline">{track.headline}</p>
        </div>
        <div className="resume-contact">
          <div>
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
            <span> &bull; </span>
            <a href={`tel:${profile.phone.replace(/[^+\d]/g, '')}`}>
              {profile.phone}
            </a>
          </div>
          <div>
            <a
              href={profile.socials.linkedin}
              target="_blank"
              rel="noopener noreferrer"
            >
              {profile.socials.linkedin.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}
            </a>
            <span> &bull; </span>
            <a
              href={profile.socials.github}
              target="_blank"
              rel="noopener noreferrer"
            >
              {profile.socials.github.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}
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
        <p className="resume-summary">
          {track.id === 'all' ? profile.summary : track.summary}
        </p>
      </section>

      {/* Technical Skills — placed higher when role-focused so recruiters see match immediately */}
      {track.id !== 'all' && (
        <section className="resume-section resume-block">
          <h2 className="resume-section-title">
            Technical Skills ({track.label} Focus)
          </h2>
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
        <h2 className="resume-section-title">
          {track.id === 'all' ? 'Key Projects' : `${track.label} Projects`}
        </h2>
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
              {proj.tags?.length > 0 && (
                <div className="resume-tech-line">
                  <strong>Tech:</strong> {proj.tags.join(', ')}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Technical Skills (for All/Full Stack track) */}
      {track.id === 'all' && (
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

export default function ResumeModal({ open, onClose }) {
  const { profile, experience, projects } = usePortfolioData();
  const [selectedTrackId, setSelectedTrackId] = useState('all');

  const activeTrack =
    FOCUS_TRACKS.find((t) => t.id === selectedTrackId) || FOCUS_TRACKS[0];

  useEffect(() => {
    if (!open) return;
    document.body.classList.add('resume-print-active');
    return () => {
      document.body.classList.remove('resume-print-active');
    };
  }, [open]);

  const handlePrint = () => {
    const previousTitle = document.title;
    document.title = `Shivpujan_Kumar_Resume_${activeTrack.fileSuffix}`;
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
              track={activeTrack}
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
              {/* Top Bar */}
              <div className="bg-white border-b border-slate-200 text-slate-900 flex-shrink-0">
                <div className="flex items-center justify-between gap-2 px-4 sm:px-6 py-3">
                  <div className="min-w-0">
                    <span className="font-semibold text-xs sm:text-sm truncate block">
                      Role-Focused Resume — {activeTrack.label}
                    </span>
                    <span className="text-[11px] text-slate-500 hidden sm:block">
                      File name: Shivpujan_Kumar_Resume_{activeTrack.fileSuffix}.pdf
                    </span>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      type="button"
                      onClick={handlePrint}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white bg-violet-600 hover:bg-violet-500 shadow-sm transition-colors"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      Download / Print PDF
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

                {/* Focus Track Switcher */}
                <div className="px-4 sm:px-6 pb-3 flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 mr-1">
                    <Filter className="w-3 h-3" /> Focus:
                  </span>
                  {FOCUS_TRACKS.map((track) => {
                    const active = selectedTrackId === track.id;
                    return (
                      <button
                        key={track.id}
                        type="button"
                        onClick={() => setSelectedTrackId(track.id)}
                        className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-all border ${
                          active
                            ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                            : 'bg-slate-100 text-slate-700 border-slate-300 hover:border-violet-400'
                        }`}
                      >
                        {track.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* A4 Sheet Preview */}
              <div className="overflow-y-auto custom-scrollbar p-3 sm:p-6 bg-slate-200/80 flex-1">
                <div className="mx-auto max-w-[210mm] bg-white shadow-lg rounded-sm p-5 sm:p-9 border border-slate-200">
                  <ResumeDocument
                    profile={profile}
                    experience={experience}
                    projects={projects}
                    track={activeTrack}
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
