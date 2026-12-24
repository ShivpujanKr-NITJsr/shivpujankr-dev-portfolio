import React, { useState } from 'react';
import {
  Award,
  Check,
  Copy,
  Github,
  Heart,
  Linkedin,
  Loader2,
  Mail,
  Package,
  Phone,
  Send,
} from 'lucide-react';
import { ACHIEVEMENTS } from '../data/portfolioData';
import { usePortfolioData } from '../context/PortfolioDataContext';

export default function AchievementsContact({ onNotify }) {
  const { profile: PROFILE } = usePortfolioData();
  const [copied, setCopied] = useState(false);
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState({ type: '', text: '' });
  const [formState, setFormState] = useState({
    name: '',
    email: '',
    message: '',
    botcheck: '',
  });

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      onNotify?.(`Copied ${PROFILE.email}`);
      setTimeout(() => setCopied(false), 2000);
    } catch (_err) {
      onNotify?.(PROFILE.email);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formState.botcheck) return; // Honeypot spam check

    setSending(true);
    setStatus({ type: '', text: '' });

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: formState.name.trim(),
          email: formState.email.trim(),
          message: formState.message.trim(),
          botcheck: formState.botcheck,
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (response.ok && data.success) {
        const msg = 'Message sent successfully! I will get back to you soon.';
        setStatus({ type: 'success', text: msg });
        onNotify?.('Message sent!');
        setFormState({ name: '', email: '', message: '', botcheck: '' });
      } else {
        const msg =
          data.message ||
          `Could not send right now. Please try again or email ${PROFILE.email}.`;
        setStatus({ type: 'error', text: msg });
        onNotify?.('Failed to send message');
      }
    } catch (_err) {
      const msg = `Network error. Please try again or email ${PROFILE.email}.`;
      setStatus({ type: 'error', text: msg });
      onNotify?.('Network error');
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      {/* Achievements & Hobbies */}
      <section id="achievements" className="py-12 sm:py-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="mb-8 sm:mb-10">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-violet-600 dark:text-violet-400">
              05 / Highlights
            </p>
            <h2 className="mt-2 text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
              Awards &amp; Achievements
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
            {ACHIEVEMENTS.map((item) => (
              <div
                key={item.title}
                className="glass-panel rounded-2xl p-5 hover:border-violet-400/50 transition-all hover:-translate-y-0.5"
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="p-2 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-300 border border-amber-500/20">
                    <Award className="w-4 h-4" />
                  </span>
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-violet-500/10 text-violet-700 dark:text-violet-300">
                    {item.badge}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>

          {/* Beyond Code / Hobbies */}
          <div className="mt-8 glass-panel rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-sm font-bold text-slate-900 dark:text-white">
              <Heart className="w-4 h-4 text-rose-500" />
              Beyond Code
            </div>
            <div className="flex flex-wrap gap-2">
              {PROFILE.hobbies.map((hobby) => (
                <span
                  key={hobby.name}
                  className="px-3 py-1.5 rounded-full text-xs bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/10"
                >
                  <strong className="text-slate-900 dark:text-white">
                    {hobby.name}
                  </strong>{' '}
                  <span className="text-slate-500 dark:text-slate-400">
                    · {hobby.category}
                  </span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-12 sm:py-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="glass-panel rounded-2xl sm:rounded-3xl p-5 sm:p-10 lg:p-12 overflow-hidden relative">
            <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-violet-600/20 blur-[90px]" />

            <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 relative">
              <div className="lg:col-span-5 min-w-0 space-y-5 sm:space-y-6">
                <div>
                  <p className="font-mono text-xs font-semibold uppercase tracking-widest text-violet-600 dark:text-violet-400">
                    06 / Contact
                  </p>
                  <h2 className="mt-2 text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
                    Let&apos;s build something great together.
                  </h2>
                  <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
                    Whether it&apos;s a Golang backend role, full-stack product, Hyperledger Fabric solution, or freelance collaboration — my inbox is always open.
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 p-3 sm:p-3.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 min-w-0">
                    <a
                      href={`mailto:${PROFILE.email}`}
                      className="flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-100 min-w-0 flex-1 hover:text-violet-600 dark:hover:text-violet-300"
                    >
                      <Mail className="w-4 h-4 text-violet-500 flex-shrink-0" />
                      <span className="truncate">{PROFILE.email}</span>
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-white dark:bg-white/10 border border-slate-200 dark:border-white/15 hover:border-violet-400 transition-colors flex-shrink-0"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>

                  <a
                    href={`tel:${PROFILE.phone.replace(/[^+\d]/g, '')}`}
                    className="flex items-center gap-2.5 p-3.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-sm font-medium text-slate-800 dark:text-slate-100 hover:border-violet-400 transition-colors"
                  >
                    <Phone className="w-4 h-4 text-cyan-500" />
                    {PROFILE.phone}
                  </a>
                </div>

                <div className="flex flex-wrap gap-2.5 pt-2">
                  <a
                    href={PROFILE.socials.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-blue-600/10 text-blue-700 dark:text-blue-300 border border-blue-500/25 hover:bg-blue-600/20 transition-colors"
                  >
                    <Linkedin className="w-4 h-4" />
                    LinkedIn
                  </a>
                  <a
                    href={PROFILE.socials.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-slate-900 text-white dark:bg-white/10 border border-transparent dark:border-white/15 hover:opacity-90 transition-opacity"
                  >
                    <Github className="w-4 h-4" />
                    GitHub
                  </a>
                  <a
                    href={PROFILE.socials.npm}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-rose-600/10 text-rose-700 dark:text-rose-300 border border-rose-500/25 hover:bg-rose-600/20 transition-colors"
                  >
                    <Package className="w-4 h-4" />
                    npm (yojan)
                  </a>
                </div>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="lg:col-span-7 min-w-0 space-y-4">
                {/* Honeypot anti-spam field */}
                <input
                  type="checkbox"
                  name="botcheck"
                  checked={Boolean(formState.botcheck)}
                  onChange={(e) =>
                    setFormState((s) => ({
                      ...s,
                      botcheck: e.target.checked ? '1' : '',
                    }))
                  }
                  className="hidden"
                  tabIndex={-1}
                  autoComplete="off"
                />
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      Your Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={formState.name}
                      onChange={(e) =>
                        setFormState((s) => ({ ...s, name: e.target.value }))
                      }
                      placeholder="Recruiter / Hiring Manager"
                      className="w-full px-4 py-2.5 rounded-xl text-sm bg-slate-50/70 dark:bg-black/30 border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white focus:bg-white focus:outline-none focus:border-violet-500"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      Your Email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={formState.email}
                      onChange={(e) =>
                        setFormState((s) => ({ ...s, email: e.target.value }))
                      }
                      placeholder="name@company.com"
                      className="w-full px-4 py-2.5 rounded-xl text-sm bg-slate-50/70 dark:bg-black/30 border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white focus:bg-white focus:outline-none focus:border-violet-500"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    required
                    value={formState.message}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, message: e.target.value }))
                    }
                    placeholder="Tell me about the role, project, or opportunity..."
                    className="w-full px-4 py-2.5 rounded-xl text-sm bg-slate-50/70 dark:bg-black/30 border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white focus:bg-white focus:outline-none focus:border-violet-500 resize-none"
                  />
                </div>

                {status.text && (
                  <div
                    role="status"
                    className={`px-4 py-3 rounded-xl text-xs sm:text-sm font-medium border ${
                      status.type === 'success'
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                        : 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300'
                    }`}
                  >
                    {status.text}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={sending}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 shadow-lg shadow-violet-500/25 transition-all hover:-translate-y-0.5 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                >
                  {sending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      Send Message
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="no-print py-8 border-t border-slate-200/80 dark:border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <p>
            © {new Date().getFullYear()} {PROFILE.name}.
          </p>
          <p className="font-mono">
            Press <kbd className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-white/10">Ctrl</kbd> +{' '}
            <kbd className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-white/10">K</kbd> for quick navigation
          </p>
        </div>
      </footer>
    </>
  );
}
