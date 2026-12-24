import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowUpRight,
  Code2,
  ExternalLink,
  Github,
  Package,
  Play,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { PROJECT_CATEGORIES } from '../data/portfolioData';
import {
  resolveProjectImage,
  resolveProjectVideo,
  usePortfolioData,
} from '../context/PortfolioDataContext';

const CATEGORY_GRADIENTS = {
  'Blockchain & Go': 'from-violet-600/30 via-indigo-600/20 to-cyan-500/25',
  'Tools & npm': 'from-rose-500/25 via-orange-500/20 to-amber-500/25',
  'Full Stack': 'from-cyan-500/25 via-blue-600/20 to-violet-600/25',
  'Mobile & Java': 'from-emerald-500/25 via-teal-500/20 to-cyan-500/25',
};

function renderLinkButton(link, compact = false) {
  const baseClass = compact
    ? 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all'
    : 'inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all';

  if (link.type === 'github') {
    return (
      <a
        key={link.url}
        href={link.url}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => e.stopPropagation()}
        className={`${baseClass} bg-slate-900 text-white dark:bg-white/10 dark:text-white border border-transparent dark:border-white/15 hover:bg-slate-700 dark:hover:bg-white/20`}
      >
        <Github className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
        {link.label || 'GitHub'}
      </a>
    );
  }

  if (link.type === 'npm') {
    return (
      <a
        key={link.url}
        href={link.url}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => e.stopPropagation()}
        className={`${baseClass} bg-rose-600/15 text-rose-700 dark:text-rose-300 border border-rose-500/30 hover:bg-rose-600/25`}
      >
        <Package className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
        {link.label || 'npm'}
      </a>
    );
  }

  if (link.type === 'playstore') {
    return (
      <a
        key={link.url}
        href={link.url}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => e.stopPropagation()}
        className={`${baseClass} bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 hover:bg-emerald-600/25`}
      >
        <Play className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
        {link.label || 'Play Store'}
      </a>
    );
  }

  // Live link: clean text with NO leading GitHub/package icon
  return (
    <a
      key={link.url}
      href={link.url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => e.stopPropagation()}
      className={`${baseClass} bg-gradient-to-r from-violet-600 to-indigo-600 text-white hover:from-violet-500 hover:to-indigo-500 shadow-sm`}
    >
      {link.label || 'Live'}
    </a>
  );
}

export default function ProjectsSection({ externalQuery = '' }) {
  const { projects: PROJECTS } = usePortfolioData();
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [selectedProject, setSelectedProject] = useState(null);
  const [videoModalProject, setVideoModalProject] = useState(null);

  useEffect(() => {
    if (externalQuery) {
      setQuery(externalQuery);
    }
  }, [externalQuery]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setVideoModalProject(null);
        setSelectedProject(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const filtered = PROJECTS.filter((proj) => {
    const matchesCat = category === 'All' || proj.category === category;
    const q = query.trim().toLowerCase();
    const matchesQ =
      !q ||
      proj.title.toLowerCase().includes(q) ||
      proj.shortDesc.toLowerCase().includes(q) ||
      proj.tags.some((t) => t.toLowerCase().includes(q));
    return matchesCat && matchesQ;
  });

  return (
    <section id="projects" className="py-12 sm:py-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-8 sm:mb-10">
          <div className="min-w-0">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-violet-600 dark:text-violet-400">
              04 / Selected Work
            </p>
            <h2 className="mt-2 text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
              Featured Projects
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-xl">
              Production apps, open-source npm tooling, Go microservices, and Hyperledger Fabric blockchain systems.
            </p>
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by tech or title..."
              className="w-full pl-9 pr-8 py-2 rounded-xl text-sm bg-white dark:bg-white/5 border border-slate-300 dark:border-white/10 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-violet-500 shadow-sm shadow-slate-900/[0.03] dark:shadow-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2 mb-8">
          {PROJECT_CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  active
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-sm'
                    : 'bg-white dark:bg-white/5 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-white/10 hover:border-violet-400/70'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {filtered.length === 0 ? (
          <div className="glass-panel rounded-2xl p-12 text-center text-slate-500 dark:text-slate-400">
            No projects match &ldquo;{query}&rdquo;. Try clearing the filter.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {filtered.map((project) => {
              const videoSrc = resolveProjectVideo(project);
              const imageSrc = resolveProjectImage(project);
              const isVideo = project.mediaType === 'video' && Boolean(videoSrc);
              const gradient =
                CATEGORY_GRADIENTS[project.category] ||
                'from-violet-600/25 to-cyan-500/25';

              return (
                <motion.article
                  layout
                  key={project.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28 }}
                  onClick={() => setSelectedProject(project)}
                  className="group glass-panel rounded-2xl overflow-hidden flex flex-col cursor-pointer hover:border-violet-400/60 transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-violet-950/15 min-w-0"
                >
                  {/* Media */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-900">
                    {isVideo ? (
                      <>
                        <video
                          src={videoSrc}
                          autoPlay
                          loop
                          muted
                          playsInline
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                        />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setVideoModalProject(project);
                          }}
                          className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold bg-black/75 text-white border border-white/20 hover:bg-violet-600 transition-colors backdrop-blur-sm"
                        >
                          <Play className="w-3 h-3 fill-current" />
                          Watch Full Demo
                        </button>
                      </>
                    ) : imageSrc ? (
                      <img
                        src={imageSrc}
                        alt={project.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div
                        className={`w-full h-full bg-gradient-to-br ${gradient} flex flex-col items-center justify-center p-6 text-center relative`}
                      >
                        <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center mb-3">
                          {project.category === 'Tools & npm' ? (
                            <Package className="w-6 h-6 text-rose-300" />
                          ) : (
                            <Code2 className="w-6 h-6 text-cyan-200" />
                          )}
                        </div>
                        <span className="font-mono text-xs uppercase tracking-widest text-white/80">
                          {project.category}
                        </span>
                      </div>
                    )}

                    {project.featured && (
                      <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-black/65 text-violet-200 border border-violet-400/35 backdrop-blur-sm">
                        <Sparkles className="w-3 h-3" />
                        Featured
                      </span>
                    )}
                  </div>

                  {/* Body */}
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-violet-600 dark:group-hover:text-violet-300 transition-colors">
                        {project.title}
                      </h3>
                      <ArrowUpRight className="w-4 h-4 flex-shrink-0 text-slate-400 group-hover:text-violet-500 transition-colors" />
                    </div>

                    <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-3">
                      {project.shortDesc}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {project.tags.slice(0, 4).map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-0.5 rounded-md text-[10px] font-mono bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-white/10"
                        >
                          {tag}
                        </span>
                      ))}
                      {project.tags.length > 4 && (
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-mono text-slate-400">
                          +{project.tags.length - 4}
                        </span>
                      )}
                    </div>

                    <div className="mt-auto pt-4 flex flex-wrap items-center gap-2 border-t border-slate-200/60 dark:border-white/10 mt-5">
                      {project.links.map((link) => renderLinkButton(link, true))}
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>

      {/* Case Study Modal */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedProject(null)}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm p-4 sm:p-6 flex items-center justify-center overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl max-h-[92dvh] overflow-y-auto custom-scrollbar rounded-2xl bg-white dark:bg-[#0f1320] border border-slate-200 dark:border-white/15 shadow-2xl"
            >
              <div className="sticky top-0 z-10 flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 sm:py-4 bg-white/95 dark:bg-[#0f1320]/95 backdrop-blur-md border-b border-slate-200 dark:border-white/10">
                <div className="min-w-0">
                  <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-violet-600 dark:text-violet-400">
                    {selectedProject.category}
                  </p>
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white break-words">
                    {selectedProject.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  className="p-2 flex-shrink-0 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10"
                  aria-label="Close modal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-4 sm:p-6 space-y-5">
                {selectedProject.mediaType === 'video' &&
                resolveProjectVideo(selectedProject) ? (
                  <div className="rounded-xl overflow-hidden bg-black aspect-video">
                    <video
                      src={resolveProjectVideo(selectedProject)}
                      controls
                      autoPlay
                      playsInline
                      className="w-full h-full object-contain"
                    />
                  </div>
                ) : (
                  resolveProjectImage(selectedProject) && (
                    <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-white/10">
                      <img
                        src={resolveProjectImage(selectedProject)}
                        alt={selectedProject.title}
                        className="w-full object-cover max-h-72"
                      />
                    </div>
                  )
                )}

                <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">
                  {selectedProject.description}
                </p>

                {selectedProject.highlights?.length > 0 && (
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-2">
                      Key Highlights
                    </h4>
                    <ul className="space-y-1.5 pl-4 list-disc text-sm text-slate-600 dark:text-slate-300">
                      {selectedProject.highlights.map((h, i) => (
                        <li key={i}>{h}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="flex flex-wrap gap-1.5">
                  {selectedProject.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-1 rounded-full text-xs font-mono bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-white/10"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="pt-4 flex flex-wrap gap-2.5 border-t border-slate-200 dark:border-white/10">
                  {selectedProject.links.map((link) =>
                    renderLinkButton(link, false)
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fullscreen Video Demo Modal */}
      <AnimatePresence>
        {videoModalProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setVideoModalProject(null)}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm p-4 flex items-center justify-center"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-4xl rounded-2xl overflow-hidden bg-[#0c0f1a] border border-white/15 shadow-2xl"
            >
              <div className="flex items-center justify-between px-5 py-3 border-b border-white/10 text-white">
                <span className="font-semibold text-sm flex items-center gap-2">
                  <ExternalLink className="w-4 h-4 text-violet-400" />
                  {videoModalProject.title} — Full Demo
                </span>
                <button
                  type="button"
                  onClick={() => setVideoModalProject(null)}
                  className="p-1.5 rounded-lg hover:bg-white/10"
                  aria-label="Close video"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="aspect-video bg-black">
                <video
                  src={resolveProjectVideo(videoModalProject)}
                  controls
                  autoPlay
                  playsInline
                  className="w-full h-full object-contain"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
