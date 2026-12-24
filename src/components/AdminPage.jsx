import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Briefcase,
  Download,
  Eye,
  EyeOff,
  FileText,
  FolderGit2,
  Loader2,
  Lock,
  LogOut,
  Pencil,
  Plus,
  Printer,
  Save,
  Trash2,
  Upload,
  User,
  X,
} from 'lucide-react';
import { FOCUS_TRACKS, PROFILE } from '../data/portfolioData';
import { matchesTrack, ResumeDocument } from './ResumeModal';
import { downloadResumePdf } from '../utils/generateResumePdf';
import {
  resolveProjectImage,
  resolveProjectVideo,
  usePortfolioData,
} from '../context/PortfolioDataContext';

const TRACK_OPTIONS = [
  { id: 'golang', label: 'Golang' },
  { id: 'mern', label: 'MERN' },
  { id: 'java', label: 'Java' },
  { id: 'blockchain', label: 'Blockchain' },
];

const PROJECT_CATEGORY_LIST = [
  'Blockchain & Go',
  'Full Stack',
  'Tools & npm',
  'Mobile & Java',
];

const LINK_TYPES = [
  { value: 'github', label: 'GitHub' },
  { value: 'live', label: 'Live (No icon)' },
  { value: 'npm', label: 'npm' },
  { value: 'playstore', label: 'Play Store' },
  { value: 'demo', label: 'Demo' },
  { value: 'custom', label: 'Custom (No icon)' },
];

const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

function formatBytes(bytes) {
  if (!bytes) return '0 KB';
  return bytes < 1024 * 1024
    ? `${(bytes / 1024).toFixed(1)} KB`
    : `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function emptyCompany() {
  return {
    id: null,
    company: '',
    role: '',
    period: '',
    location: '',
    type: 'Full-time',
    current: true,
    visible: true,
    summary: '',
    subtleNote: '',
    tagsText: '',
    tracks: ['golang', 'mern'],
    highlights: [{ project: '', pointsText: '' }],
    position: 'top',
  };
}

function emptyProject() {
  return {
    id: null,
    title: '',
    category: 'Full Stack',
    featured: false,
    visible: true,
    mediaType: 'image',
    videoPlayMode: 'loop',
    imageSrc: '',
    imagePath: '',
    imageSha: '',
    videoSrc: '',
    videoPath: '',
    videoSha: '',
    shortDesc: '',
    description: '',
    highlightsText: '',
    tagsText: '',
    tracks: ['mern'],
    links: [{ type: 'github', label: 'GitHub', url: '' }],
    position: 'top',
  };
}

export default function AdminPage({ onNavigateHome }) {
  const { refreshPortfolio } = usePortfolioData();
  const [checking, setChecking] = useState(true);
  const [authConfigured, setAuthConfigured] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [email, setEmail] = useState('');

  // Login
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Admin state
  const [tab, setTab] = useState('companies'); // companies | projects | resumes | profile
  const [storageConfigured, setStorageConfigured] = useState(true);
  const [profileForm, setProfileForm] = useState({});
  const [resumeOverrides, setResumeOverrides] = useState({});
  const [selectedResumeTrack, setSelectedResumeTrack] = useState('golang');
  const [resumeEdit, setResumeEdit] = useState({ headline: '', summary: '' });
  const [companies, setCompanies] = useState([]);
  const [projects, setProjects] = useState([]);
  const [orderDirty, setOrderDirty] = useState({ company: false, project: false });
  const [banner, setBanner] = useState({ type: '', text: '' });
  const [busy, setBusy] = useState(false);

  // Editors
  const [companyForm, setCompanyForm] = useState(null);
  const [projectForm, setProjectForm] = useState(null);
  const [mediaFile, setMediaFile] = useState(null);
  const [mediaError, setMediaError] = useState('');
  const mediaInputRef = useRef(null);

  const showMsg = (type, text) => setBanner({ type, text });

  const applyData = useCallback((data) => {
    setProfileForm(data.profileOverrides || {});
    setResumeOverrides(
      data.resumeOverrides && typeof data.resumeOverrides === 'object'
        ? data.resumeOverrides
        : {}
    );
    setCompanies(Array.isArray(data.experience) ? data.experience : []);
    setProjects(Array.isArray(data.projects) ? data.projects : []);
    setStorageConfigured(Boolean(data.storageConfigured));
    setOrderDirty({ company: false, project: false });
  }, []);

  useEffect(() => {
    const track =
      FOCUS_TRACKS.find((t) => t.id === selectedResumeTrack) || FOCUS_TRACKS[0];
    const saved = resumeOverrides?.[track.id] || {};
    setResumeEdit({
      headline: saved.headline || '',
      summary: saved.summary || '',
    });
  }, [selectedResumeTrack, resumeOverrides]);

  useEffect(() => {
    if (authenticated && tab === 'resumes') {
      document.body.classList.add('resume-print-active');
      return () => document.body.classList.remove('resume-print-active');
    }
    document.body.classList.remove('resume-print-active');
  }, [authenticated, tab]);

  const loadContent = useCallback(async () => {
    const res = await fetch(`/api/admin/content?_t=${Date.now()}`, {
      credentials: 'same-origin',
      cache: 'no-store',
    });
    if (res.status === 401) {
      setAuthenticated(false);
      return;
    }
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to load content.');
    applyData(data);
  }, [applyData]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch(`/api/admin/auth?_t=${Date.now()}`, {
          credentials: 'same-origin',
          cache: 'no-store',
        });
        const data = await res.json();
        if (!active) return;
        setAuthConfigured(data.authConfigured !== false);
        if (data.authenticated) {
          setAuthenticated(true);
          setEmail(data.email || '');
          await loadContent();
        }
      } catch (_err) {
        if (active) setLoginError('Unable to reach /api/admin/auth.');
      } finally {
        if (active) setChecking(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [loadContent]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginBusy(true);
    setLoginError('');
    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          action: 'login',
          email: loginEmail.trim(),
          password: loginPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.error || 'Login failed.');
        return;
      }
      setAuthenticated(true);
      setEmail(data.email || loginEmail.trim());
      setLoginPassword('');
      await loadContent();
    } catch (_err) {
      setLoginError('Network error while signing in.');
    } finally {
      setLoginBusy(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({ action: 'logout' }),
    }).catch(() => {});
    setAuthenticated(false);
    setCompanyForm(null);
    setProjectForm(null);
    showMsg('', '');
  };

  const callContentApi = async (method, body, query = '') => {
    const res = await fetch(`/api/admin/content${query}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      credentials: 'same-origin',
      body: body ? JSON.stringify(body) : undefined,
    });
    if (res.status === 401) {
      setAuthenticated(false);
      throw new Error('Session expired. Please log in again.');
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
    applyData(data);
    await refreshPortfolio();
    return data;
  };

  const toggleTrack = (currentTracks, trackId) =>
    currentTracks.includes(trackId)
      ? currentTracks.filter((t) => t !== trackId)
      : [...currentTracks, trackId];

  // --- Profile ---
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setBusy(true);
    showMsg('', '');
    try {
      await callContentApi('PUT', { entity: 'profile', item: profileForm });
      showMsg('success', 'Profile & links updated globally across your portfolio!');
    } catch (err) {
      showMsg('error', err.message);
    } finally {
      setBusy(false);
    }
  };

  // --- Companies ---
  const openEditCompany = (c) => {
    setCompanyForm({
      id: c.id,
      company: c.company || '',
      role: c.role || '',
      period: c.period || '',
      location: c.location || '',
      type: c.type || 'Full-time',
      current: Boolean(c.current),
      visible: c.visible !== false,
      summary: c.summary || '',
      subtleNote: c.subtleNote || '',
      tagsText: (c.tags || []).join(', '),
      tracks: Array.isArray(c.tracks) ? [...c.tracks] : [],
      highlights: (c.highlights?.length ? c.highlights : [{ project: '', points: [] }]).map((h) => ({
        project: h.project || '',
        pointsText: (h.points || []).join('\n'),
      })),
      position: 'top',
    });
  };

  const handleSaveCompany = async (e) => {
    e.preventDefault();
    setBusy(true);
    showMsg('', '');
    try {
      const payload = {
        id: companyForm.id || undefined,
        company: companyForm.company,
        role: companyForm.role,
        period: companyForm.period,
        location: companyForm.location,
        type: companyForm.type,
        current: companyForm.current,
        visible: companyForm.visible,
        summary: companyForm.summary,
        subtleNote: companyForm.subtleNote,
        tags: companyForm.tagsText.split(',').map((s) => s.trim()).filter(Boolean),
        tracks: companyForm.tracks,
        highlights: companyForm.highlights
          .map((h) => ({
            project: h.project.trim() || 'Key Contributions',
            points: h.pointsText.split('\n').map((s) => s.trim()).filter(Boolean),
          }))
          .filter((h) => h.points.length > 0),
      };
      await callContentApi(companyForm.id ? 'PUT' : 'POST', {
        entity: 'company',
        position: companyForm.position,
        item: payload,
      });
      setCompanyForm(null);
      showMsg('success', 'Company experience saved and updated live!');
    } catch (err) {
      showMsg('error', err.message);
    } finally {
      setBusy(false);
    }
  };

  // --- Projects ---
  const openEditProject = (p) => {
    setMediaFile(null);
    setMediaError('');
    if (mediaInputRef.current) mediaInputRef.current.value = '';
    setProjectForm({
      id: p.id,
      title: p.title || '',
      category: p.category || 'Full Stack',
      featured: Boolean(p.featured),
      visible: p.visible !== false,
      mediaType: p.mediaType || 'image',
      videoPlayMode: p.videoPlayMode || 'loop',
      imageSrc: p.imageSrc || '',
      imagePath: p.imagePath || '',
      imageSha: '',
      videoSrc: p.videoSrc || '',
      videoPath: p.videoPath || '',
      videoSha: '',
      shortDesc: p.shortDesc || '',
      description: p.description || '',
      highlightsText: (p.highlights || []).join('\n'),
      tagsText: (p.tags || []).join(', '),
      tracks: Array.isArray(p.tracks) ? [...p.tracks] : [],
      links: p.links?.length ? p.links.map((l) => ({ ...l })) : [],
      position: 'top',
    });
  };

  const handleMediaSelect = (e) => {
    const file = e.target.files?.[0];
    setMediaError('');
    if (!file) return;
    if (file.size > MAX_UPLOAD_BYTES) {
      setMediaError(
        `"${file.name}" is ${formatBytes(file.size)} (max 4 MB for direct Vercel upload). Compress it or paste an external URL instead.`
      );
      e.target.value = '';
      return;
    }
    setMediaFile(file);
  };

  const handleSaveProject = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMediaError('');
    showMsg('', '');
    try {
      let { imagePath, imageSha, videoPath, videoSha, imageSrc, videoSrc } = projectForm;
      if (mediaFile) {
        const upRes = await fetch('/api/admin/media', {
          method: 'POST',
          credentials: 'same-origin',
          headers: {
            'Content-Type': mediaFile.type || 'application/octet-stream',
            'X-Filename': encodeURIComponent(mediaFile.name),
          },
          body: mediaFile,
        });
        const upData = await upRes.json().catch(() => ({}));
        if (!upRes.ok) {
          throw new Error(upData.error || `Upload failed (${upRes.status})`);
        }
        if (upData.kind === 'video') {
          videoPath = upData.path;
          videoSha = upData.sha || '';
          videoSrc = '';
        } else {
          imagePath = upData.path;
          imageSha = upData.sha || '';
          imageSrc = '';
        }
      }

      const payload = {
        id: projectForm.id || undefined,
        title: projectForm.title,
        category: projectForm.category,
        featured: projectForm.featured,
        visible: projectForm.visible,
        mediaType: projectForm.mediaType,
        videoPlayMode: projectForm.videoPlayMode,
        imageSrc,
        imagePath,
        imageSha,
        videoSrc,
        videoPath,
        videoSha,
        shortDesc: projectForm.shortDesc,
        description: projectForm.description || projectForm.shortDesc,
        highlights: projectForm.highlightsText.split('\n').map((s) => s.trim()).filter(Boolean),
        tags: projectForm.tagsText.split(',').map((s) => s.trim()).filter(Boolean),
        tracks: projectForm.tracks,
        links: projectForm.links.filter((l) => String(l.url || '').trim()),
      };

      await callContentApi(projectForm.id ? 'PUT' : 'POST', {
        entity: 'project',
        position: projectForm.position,
        item: payload,
      });
      setProjectForm(null);
      setMediaFile(null);
      showMsg('success', 'Project saved and updated live across portfolio & resumes!');
    } catch (err) {
      setMediaError(err.message);
      showMsg('error', err.message);
    } finally {
      setBusy(false);
    }
  };

  const moveItem = (entity, index, dir) => {
    const list = entity === 'company' ? [...companies] : [...projects];
    const target = index + dir;
    if (target < 0 || target >= list.length) return;
    const [moved] = list.splice(index, 1);
    list.splice(target, 0, moved);
    if (entity === 'company') setCompanies(list);
    else setProjects(list);
    setOrderDirty((prev) => ({ ...prev, [entity]: true }));
  };

  const saveOrder = async (entity) => {
    setBusy(true);
    try {
      const list = entity === 'company' ? companies : projects;
      await callContentApi('PATCH', {
        entity,
        orderedIds: list.map((i) => i.id),
      });
      showMsg('success', `Saved ${entity} display order!`);
    } catch (err) {
      showMsg('error', err.message);
    } finally {
      setBusy(false);
    }
  };

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 dark:bg-obsidian text-slate-500">
        <Loader2 className="w-5 h-5 animate-spin mr-2" /> Checking session...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 dark:bg-obsidian p-4">
        <div className="w-full max-w-md glass-panel rounded-2xl p-7">
          <div className="flex items-center gap-2.5 mb-2">
            <span className="p-2 rounded-xl bg-violet-600/15 text-violet-600 dark:text-violet-300">
              <Lock className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              Admin Login
            </h1>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">
            Sign in to add/edit companies, projects, media, and profile links across your live portfolio and role-focused resumes.
          </p>

          {!authConfigured && (
            <div className="mb-4 p-3 rounded-xl text-xs bg-amber-500/15 border border-amber-500/30 text-amber-800 dark:text-amber-200">
              Set <code className="font-mono">ADMIN_EMAIL</code>,{' '}
              <code className="font-mono">ADMIN_PASSWORD</code>, and{' '}
              <code className="font-mono">AUTH_SECRET</code> in Vercel Environment Variables first.
            </div>
          )}

          {loginError && (
            <div className="mb-4 p-3 rounded-xl text-xs bg-rose-500/15 border border-rose-500/30 text-rose-700 dark:text-rose-200">
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5 text-slate-700 dark:text-slate-300">
                Email
              </label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-black/30 border border-slate-300 dark:border-white/15 focus:outline-none focus:border-violet-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5 text-slate-700 dark:text-slate-300">
                Password
              </label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50 dark:bg-black/30 border border-slate-300 dark:border-white/15 focus:outline-none focus:border-violet-500"
              />
            </div>
            <button
              type="submit"
              disabled={loginBusy || !authConfigured}
              className="w-full py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 disabled:opacity-50"
            >
              {loginBusy ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <button
            type="button"
            onClick={onNavigateHome}
            className="mt-5 w-full inline-flex items-center justify-center gap-1.5 text-xs font-medium text-violet-600 dark:text-violet-400 hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Portfolio
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-obsidian text-slate-900 dark:text-slate-100 py-8 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-300 dark:border-white/10">
          <div>
            <h1 className="text-2xl font-extrabold">Portfolio Admin Dashboard</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Signed in as {email} &middot; Persisted to <code className="font-mono">portfolio-data/config.json</code> on <code className="font-mono">main</code>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onNavigateHome}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-white/10 border border-slate-300 dark:border-white/15"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> View Live Site
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-rose-600/10 text-rose-700 dark:text-rose-300 border border-rose-500/30"
            >
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          </div>
        </header>

        {!storageConfigured && (
          <div className="p-3.5 rounded-xl text-xs bg-amber-500/15 border border-amber-500/35 text-amber-800 dark:text-amber-200">
            GitHub storage is not connected yet. Add <code className="font-mono">GITHUB_TOKEN</code> (Contents: Read &amp; write) in Vercel Environment Variables to save changes.
          </div>
        )}

        {banner.text && (
          <div
            className={`p-3.5 rounded-xl text-xs sm:text-sm font-medium border ${
              banner.type === 'error'
                ? 'bg-rose-500/10 border-rose-500/35 text-rose-700 dark:text-rose-200'
                : 'bg-emerald-500/10 border-emerald-500/35 text-emerald-700 dark:text-emerald-200'
            }`}
          >
            {banner.text}
          </div>
        )}

        {/* Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'companies', label: `Companies (${companies.length})`, icon: Briefcase },
            { id: 'projects', label: `Projects (${projects.length})`, icon: FolderGit2 },
            { id: 'resumes', label: 'Role Resumes', icon: FileText },
            { id: 'profile', label: 'Profile & Links', icon: User },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all border ${
                tab === id
                  ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-900'
                  : 'bg-white dark:bg-white/5 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-white/10'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>

        {/* ===== TAB 1: COMPANIES ===== */}
        {tab === 'companies' && (
          <section className="glass-panel rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold">Companies &amp; Experience</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Add a new company when you join one, assign focus tracks (Golang / MERN / Java / Blockchain), or reorder.
                </p>
              </div>
              <div className="flex gap-2">
                {orderDirty.company && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => saveOrder('company')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-emerald-600"
                  >
                    <Save className="w-3.5 h-3.5" /> Save Order
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setCompanyForm(emptyCompany())}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-violet-600 hover:bg-violet-500"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Company
                </button>
              </div>
            </div>

            {companyForm && (
              <form
                onSubmit={handleSaveCompany}
                className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-black/30 border border-slate-300 dark:border-white/15 space-y-4"
              >
                <div className="flex justify-between items-center">
                  <h3 className="font-bold text-sm">
                    {companyForm.id ? 'Edit Company' : 'Add New Company'}
                  </h3>
                  <button type="button" onClick={() => setCompanyForm(null)}>
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  <input required placeholder="Company Name *" value={companyForm.company} onChange={(e) => setCompanyForm((f) => ({ ...f, company: e.target.value }))} className="px-3 py-2 rounded-xl text-sm bg-white dark:bg-obsidian border border-slate-300 dark:border-white/15" />
                  <input required placeholder="Role / Job Title *" value={companyForm.role} onChange={(e) => setCompanyForm((f) => ({ ...f, role: e.target.value }))} className="px-3 py-2 rounded-xl text-sm bg-white dark:bg-obsidian border border-slate-300 dark:border-white/15" />
                  <input required placeholder="Period (e.g. Jan 2027 — Present) *" value={companyForm.period} onChange={(e) => setCompanyForm((f) => ({ ...f, period: e.target.value }))} className="px-3 py-2 rounded-xl text-sm bg-white dark:bg-obsidian border border-slate-300 dark:border-white/15" />
                  <input placeholder="Location" value={companyForm.location} onChange={(e) => setCompanyForm((f) => ({ ...f, location: e.target.value }))} className="px-3 py-2 rounded-xl text-sm bg-white dark:bg-obsidian border border-slate-300 dark:border-white/15" />
                </div>

                <textarea rows={2} placeholder="Short summary" value={companyForm.summary} onChange={(e) => setCompanyForm((f) => ({ ...f, summary: e.target.value }))} className="w-full px-3 py-2 rounded-xl text-sm bg-white dark:bg-obsidian border border-slate-300 dark:border-white/15" />

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold">Projects &amp; Contributions</span>
                    <button
                      type="button"
                      onClick={() =>
                        setCompanyForm((f) => ({
                          ...f,
                          highlights: [...f.highlights, { project: '', pointsText: '' }],
                        }))
                      }
                      className="text-xs font-semibold text-violet-600 dark:text-violet-400"
                    >
                      + Add Project Block
                    </button>
                  </div>
                  {companyForm.highlights.map((h, i) => (
                    <div key={i} className="p-3 rounded-xl bg-white dark:bg-obsidian border border-slate-200 dark:border-white/10 space-y-2">
                      <div className="flex gap-2">
                        <input
                          placeholder="Project / Workstream name"
                          value={h.project}
                          onChange={(e) => {
                            const next = [...companyForm.highlights];
                            next[i] = { ...next[i], project: e.target.value };
                            setCompanyForm((f) => ({ ...f, highlights: next }));
                          }}
                          className="flex-1 px-3 py-1.5 rounded-lg text-xs bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10"
                        />
                        {companyForm.highlights.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setCompanyForm((f) => ({
                                ...f,
                                highlights: f.highlights.filter((_, idx) => idx !== i),
                              }))
                            }
                            className="p-1.5 text-rose-500"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                      <textarea
                        rows={3}
                        placeholder="One bullet point per line..."
                        value={h.pointsText}
                        onChange={(e) => {
                          const next = [...companyForm.highlights];
                          next[i] = { ...next[i], pointsText: e.target.value };
                          setCompanyForm((f) => ({ ...f, highlights: next }));
                        }}
                        className="w-full px-3 py-1.5 rounded-lg text-xs bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10"
                      />
                    </div>
                  ))}
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  <input placeholder="Tags (comma-separated)" value={companyForm.tagsText} onChange={(e) => setCompanyForm((f) => ({ ...f, tagsText: e.target.value }))} className="px-3 py-2 rounded-xl text-xs bg-white dark:bg-obsidian border border-slate-300 dark:border-white/15" />
                  <input placeholder="Subtle note (optional)" value={companyForm.subtleNote} onChange={(e) => setCompanyForm((f) => ({ ...f, subtleNote: e.target.value }))} className="px-3 py-2 rounded-xl text-xs bg-white dark:bg-obsidian border border-slate-300 dark:border-white/15" />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold mr-1">Resume Focus Tracks:</span>
                  {TRACK_OPTIONS.map((t) => {
                    const active = companyForm.tracks.includes(t.id);
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() =>
                          setCompanyForm((f) => ({
                            ...f,
                            tracks: toggleTrack(f.tracks, t.id),
                          }))
                        }
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${
                          active
                            ? 'bg-violet-600 text-white border-violet-600'
                            : 'bg-white dark:bg-white/5 border-slate-300 dark:border-white/15'
                        }`}
                      >
                        {t.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs">
                  <label className="inline-flex items-center gap-1.5">
                    <input type="checkbox" checked={companyForm.current} onChange={(e) => setCompanyForm((f) => ({ ...f, current: e.target.checked }))} />
                    Current role
                  </label>
                  <label className="inline-flex items-center gap-1.5">
                    <input type="checkbox" checked={companyForm.visible} onChange={(e) => setCompanyForm((f) => ({ ...f, visible: e.target.checked }))} />
                    Show live
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={busy || !storageConfigured}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-violet-600 hover:bg-violet-500 disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5" /> {busy ? 'Saving...' : 'Save Company'}
                </button>
              </form>
            )}

            <div className="space-y-3">
              {companies.map((c, idx) => (
                <div
                  key={c.id}
                  className={`p-4 rounded-xl border flex flex-wrap items-center justify-between gap-3 ${
                    c.visible === false
                      ? 'bg-slate-50/60 dark:bg-white/[0.02] border-dashed border-slate-300 dark:border-white/15 opacity-75'
                      : 'bg-white dark:bg-black/25 border-slate-200 dark:border-white/10'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="flex flex-col gap-0.5">
                      <button type="button" disabled={idx === 0} onClick={() => moveItem('company', idx, -1)} className="p-0.5 disabled:opacity-30"><ArrowUp className="w-3.5 h-3.5" /></button>
                      <button type="button" disabled={idx === companies.length - 1} onClick={() => moveItem('company', idx, 1)} className="p-0.5 disabled:opacity-30"><ArrowDown className="w-3.5 h-3.5" /></button>
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-sm flex flex-wrap items-center gap-2">
                        <span>{c.company}</span>
                        {c.current && <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">Current</span>}
                        {c.visible === false && <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300">Hidden</span>}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {c.role} &middot; {c.period}
                      </div>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {(c.tracks || []).map((t) => (
                          <span key={t} className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-violet-500/10 text-violet-700 dark:text-violet-300">
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => callContentApi('PUT', { entity: 'company', item: { id: c.id, visible: c.visible === false } }).then(() => showMsg('success', 'Visibility updated!')).catch((err) => showMsg('error', err.message))}
                      className="p-2 rounded-lg border border-slate-300 dark:border-white/15"
                      title={c.visible === false ? 'Show live' : 'Hide'}
                    >
                      {c.visible === false ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    </button>
                    <button type="button" onClick={() => openEditCompany(c)} className="p-2 rounded-lg border border-slate-300 dark:border-white/15"><Pencil className="w-3.5 h-3.5" /></button>
                    <button
                      type="button"
                      onClick={() => {
                        if (!window.confirm(`Delete "${c.company}"?`)) return;
                        callContentApi('DELETE', null, `?entity=company&id=${encodeURIComponent(c.id)}`).then(() => showMsg('success', 'Company deleted.')).catch((err) => showMsg('error', err.message));
                      }}
                      className="p-2 rounded-lg border border-rose-500/30 text-rose-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ===== TAB 2: PROJECTS ===== */}
        {tab === 'projects' && (
          <section className="glass-panel rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold">Projects Manager</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Add, edit, upload images/videos (max 4 MB), attach links, tag focus tracks, and reorder live display.
                </p>
              </div>
              <div className="flex gap-2">
                {orderDirty.project && (
                  <button type="button" disabled={busy} onClick={() => saveOrder('project')} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-emerald-600">
                    <Save className="w-3.5 h-3.5" /> Save Order
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMediaFile(null);
                    setMediaError('');
                    setProjectForm(emptyProject());
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-violet-600 hover:bg-violet-500"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Project
                </button>
              </div>
            </div>

            {projectForm && (
              <form
                onSubmit={handleSaveProject}
                className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-black/30 border border-slate-300 dark:border-white/15 space-y-4"
              >
                <div className="flex justify-between items-center">
                  <h3 className="font-bold text-sm">{projectForm.id ? 'Edit Project' : 'Add New Project'}</h3>
                  <button type="button" onClick={() => setProjectForm(null)}><X className="w-4 h-4" /></button>
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  <input required placeholder="Project Title *" value={projectForm.title} onChange={(e) => setProjectForm((f) => ({ ...f, title: e.target.value }))} className="px-3 py-2 rounded-xl text-sm bg-white dark:bg-obsidian border border-slate-300 dark:border-white/15" />
                  <select value={projectForm.category} onChange={(e) => setProjectForm((f) => ({ ...f, category: e.target.value }))} className="px-3 py-2 rounded-xl text-sm bg-white dark:bg-obsidian border border-slate-300 dark:border-white/15">
                    {PROJECT_CATEGORY_LIST.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>

                <textarea required rows={2} placeholder="Short summary (shown on card & resume) *" value={projectForm.shortDesc} onChange={(e) => setProjectForm((f) => ({ ...f, shortDesc: e.target.value }))} className="w-full px-3 py-2 rounded-xl text-sm bg-white dark:bg-obsidian border border-slate-300 dark:border-white/15" />
                <textarea rows={3} placeholder="Detailed description (shown in modal)" value={projectForm.description} onChange={(e) => setProjectForm((f) => ({ ...f, description: e.target.value }))} className="w-full px-3 py-2 rounded-xl text-sm bg-white dark:bg-obsidian border border-slate-300 dark:border-white/15" />
                <input placeholder="Tech tags (comma-separated)" value={projectForm.tagsText} onChange={(e) => setProjectForm((f) => ({ ...f, tagsText: e.target.value }))} className="w-full px-3 py-2 rounded-xl text-xs bg-white dark:bg-obsidian border border-slate-300 dark:border-white/15" />

                {/* Media */}
                <div className="p-3 rounded-xl bg-white dark:bg-obsidian border border-slate-200 dark:border-white/10 space-y-2">
                  <div className="flex flex-wrap gap-2 text-xs">
                    {['image', 'video'].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setProjectForm((f) => ({ ...f, mediaType: m }))}
                        className={`px-3 py-1 rounded-full font-semibold border ${
                          projectForm.mediaType === m ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' : 'border-slate-300 dark:border-white/15'
                        }`}
                      >
                        {m === 'image' ? 'Image' : 'Video'}
                      </button>
                    ))}
                    {projectForm.mediaType === 'video' && (
                      <>
                        <button type="button" onClick={() => setProjectForm((f) => ({ ...f, videoPlayMode: 'loop' }))} className={`px-2.5 py-1 rounded-full border ${projectForm.videoPlayMode === 'loop' ? 'bg-violet-600 text-white' : 'border-slate-300 dark:border-white/15'}`}>Loop</button>
                        <button type="button" onClick={() => setProjectForm((f) => ({ ...f, videoPlayMode: 'click' }))} className={`px-2.5 py-1 rounded-full border ${projectForm.videoPlayMode === 'click' ? 'bg-violet-600 text-white' : 'border-slate-300 dark:border-white/15'}`}>Click to Watch</button>
                      </>
                    )}
                  </div>
                  <input
                    placeholder={projectForm.mediaType === 'video' ? 'Video URL (or upload below)' : 'Image URL (or upload below)'}
                    value={projectForm.mediaType === 'video' ? projectForm.videoSrc : projectForm.imageSrc}
                    onChange={(e) =>
                      setProjectForm((f) =>
                        f.mediaType === 'video'
                          ? { ...f, videoSrc: e.target.value }
                          : { ...f, imageSrc: e.target.value }
                      )
                    }
                    className="w-full px-3 py-1.5 rounded-lg text-xs bg-slate-50 dark:bg-white/5 border border-slate-300 dark:border-white/10"
                  />
                  <input
                    ref={mediaInputRef}
                    type="file"
                    accept={projectForm.mediaType === 'video' ? 'video/mp4,video/webm,video/quicktime' : 'image/png,image/jpeg,image/webp,image/gif'}
                    onChange={handleMediaSelect}
                    className="w-full text-xs"
                  />
                  {mediaFile && (
                    <div className="text-xs text-emerald-600 dark:text-emerald-300 flex items-center gap-1">
                      <Upload className="w-3.5 h-3.5" /> Selected: {mediaFile.name} ({formatBytes(mediaFile.size)})
                    </div>
                  )}
                  {mediaError && <div className="text-xs text-rose-600 dark:text-rose-300">{mediaError}</div>}
                </div>

                {/* Links */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-semibold">Links</span>
                    <button
                      type="button"
                      onClick={() => setProjectForm((f) => ({ ...f, links: [...f.links, { type: 'live', label: 'Live', url: '' }] }))}
                      className="text-xs font-semibold text-violet-600 dark:text-violet-400"
                    >
                      + Add Link
                    </button>
                  </div>
                  {projectForm.links.map((l, i) => (
                    <div key={i} className="grid sm:grid-cols-12 gap-2">
                      <select
                        value={l.type}
                        onChange={(e) => {
                          const next = [...projectForm.links];
                          next[i] = { ...next[i], type: e.target.value };
                          setProjectForm((f) => ({ ...f, links: next }));
                        }}
                        className="sm:col-span-3 px-2 py-1.5 rounded-lg text-xs bg-white dark:bg-obsidian border border-slate-300 dark:border-white/15"
                      >
                        {LINK_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                      </select>
                      <input
                        placeholder="Label"
                        value={l.label}
                        onChange={(e) => {
                          const next = [...projectForm.links];
                          next[i] = { ...next[i], label: e.target.value };
                          setProjectForm((f) => ({ ...f, links: next }));
                        }}
                        className="sm:col-span-3 px-2 py-1.5 rounded-lg text-xs bg-white dark:bg-obsidian border border-slate-300 dark:border-white/15"
                      />
                      <input
                        placeholder="https://..."
                        value={l.url}
                        onChange={(e) => {
                          const next = [...projectForm.links];
                          next[i] = { ...next[i], url: e.target.value };
                          setProjectForm((f) => ({ ...f, links: next }));
                        }}
                        className="sm:col-span-5 px-2 py-1.5 rounded-lg text-xs bg-white dark:bg-obsidian border border-slate-300 dark:border-white/15"
                      />
                      <button
                        type="button"
                        onClick={() => setProjectForm((f) => ({ ...f, links: f.links.filter((_, idx) => idx !== i) }))}
                        className="sm:col-span-1 p-1.5 text-rose-500 flex justify-center"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Tracks */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold mr-1">Resume Focus Tracks:</span>
                  {TRACK_OPTIONS.map((t) => {
                    const active = projectForm.tracks.includes(t.id);
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setProjectForm((f) => ({ ...f, tracks: toggleTrack(f.tracks, t.id) }))}
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${
                          active ? 'bg-violet-600 text-white border-violet-600' : 'bg-white dark:bg-white/5 border-slate-300 dark:border-white/15'
                        }`}
                      >
                        {t.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs">
                  <label className="inline-flex items-center gap-1.5">
                    <input type="checkbox" checked={projectForm.featured} onChange={(e) => setProjectForm((f) => ({ ...f, featured: e.target.checked }))} />
                    Featured badge
                  </label>
                  <label className="inline-flex items-center gap-1.5">
                    <input type="checkbox" checked={projectForm.visible} onChange={(e) => setProjectForm((f) => ({ ...f, visible: e.target.checked }))} />
                    Show live
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={busy || !storageConfigured}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-violet-600 hover:bg-violet-500 disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5" /> {busy ? 'Saving...' : 'Save Project'}
                </button>
              </form>
            )}

            <div className="space-y-3">
              {projects.map((p, idx) => {
                const img = resolveProjectImage(p);
                const vid = resolveProjectVideo(p);
                return (
                  <div
                    key={p.id}
                    className={`p-3.5 rounded-xl border flex flex-wrap items-center justify-between gap-3 ${
                      p.visible === false
                        ? 'bg-slate-50/60 dark:bg-white/[0.02] border-dashed border-slate-300 dark:border-white/15 opacity-75'
                        : 'bg-white dark:bg-black/25 border-slate-200 dark:border-white/10'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="flex flex-col gap-0.5">
                        <button type="button" disabled={idx === 0} onClick={() => moveItem('project', idx, -1)} className="p-0.5 disabled:opacity-30"><ArrowUp className="w-3.5 h-3.5" /></button>
                        <button type="button" disabled={idx === projects.length - 1} onClick={() => moveItem('project', idx, 1)} className="p-0.5 disabled:opacity-30"><ArrowDown className="w-3.5 h-3.5" /></button>
                      </div>
                      {p.mediaType === 'video' && vid ? (
                        <video src={vid} muted className="w-16 h-11 rounded-lg object-cover bg-black flex-shrink-0" />
                      ) : img ? (
                        <img src={img} alt={p.title} className="w-16 h-11 rounded-lg object-cover flex-shrink-0" />
                      ) : (
                        <div className="w-16 h-11 rounded-lg bg-slate-200 dark:bg-white/10 flex-shrink-0" />
                      )}
                      <div className="min-w-0">
                        <div className="font-bold text-sm flex flex-wrap items-center gap-2">
                          <span className="truncate">{p.title}</span>
                          {p.visible === false && <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300">Hidden</span>}
                        </div>
                        <div className="flex flex-wrap gap-1 mt-1">
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/10">{p.category}</span>
                          {(p.tracks || []).map((t) => (
                            <span key={t} className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-violet-500/10 text-violet-700 dark:text-violet-300">{t}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => callContentApi('PUT', { entity: 'project', item: { id: p.id, visible: p.visible === false } }).then(() => showMsg('success', 'Visibility updated!')).catch((err) => showMsg('error', err.message))}
                        className="p-2 rounded-lg border border-slate-300 dark:border-white/15"
                      >
                        {p.visible === false ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      </button>
                      <button type="button" onClick={() => openEditProject(p)} className="p-2 rounded-lg border border-slate-300 dark:border-white/15"><Pencil className="w-3.5 h-3.5" /></button>
                      <button
                        type="button"
                        onClick={() => {
                          if (!window.confirm(`Delete project "${p.title}"?`)) return;
                          callContentApi('DELETE', null, `?entity=project&id=${encodeURIComponent(p.id)}`).then(() => showMsg('success', 'Project deleted.')).catch((err) => showMsg('error', err.message));
                        }}
                        className="p-2 rounded-lg border border-rose-500/30 text-rose-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* ===== TAB 3: ROLE-BASED RESUMES (Admin Only) ===== */}
        {tab === 'resumes' && (() => {
          const activeTrack =
            FOCUS_TRACKS.find((t) => t.id === selectedResumeTrack) || FOCUS_TRACKS[0];
          const adminProfile = {
            ...PROFILE,
            headline: profileForm.headline || PROFILE.headline,
            availability: profileForm.availability || PROFILE.availability,
            location: profileForm.location || PROFILE.location,
            email: profileForm.email || PROFILE.email,
            phone: profileForm.phone || PROFILE.phone,
            summary: profileForm.summary || PROFILE.summary,
            socials: {
              ...PROFILE.socials,
              linkedin: profileForm.linkedin || PROFILE.socials.linkedin,
              github: profileForm.github || PROFILE.socials.github,
              npm: profileForm.npm || PROFILE.socials.npm,
            },
          };
          const liveOverride = {
            headline: resumeEdit.headline,
            summary: resumeEdit.summary,
          };
          const includedCompanies = companies
            .filter((e) => e.visible !== false)
            .filter((e) => matchesTrack(e, activeTrack));
          const includedProjects = projects
            .filter((p) => p.visible !== false)
            .filter((p) => matchesTrack(p, activeTrack));

          const handleDownloadRolePdf = async () => {
            setBusy(true);
            try {
              await downloadResumePdf({
                profile: adminProfile,
                experience: companies,
                projects,
                track: activeTrack,
                override: liveOverride,
                filename: `Shivpujan_Kumar_Resume_${activeTrack.fileSuffix}.pdf`,
              });
              showMsg(
                'success',
                `Downloaded clickable PDF: Shivpujan_Kumar_Resume_${activeTrack.fileSuffix}.pdf`
              );
            } catch (err) {
              showMsg('error', err.message || 'Failed to generate PDF.');
            } finally {
              setBusy(false);
            }
          };

          const handlePrintRoleResume = () => {
            const prevTitle = document.title;
            document.title = `Shivpujan_Kumar_Resume_${activeTrack.fileSuffix}`;
            window.print();
            setTimeout(() => {
              document.title = prevTitle;
            }, 500);
          };

          const handleSaveRoleResume = async (e) => {
            e.preventDefault();
            setBusy(true);
            showMsg('', '');
            try {
              await callContentApi('PUT', {
                entity: 'resume',
                item: {
                  trackId: activeTrack.id,
                  headline: resumeEdit.headline,
                  summary: resumeEdit.summary,
                },
              });
              showMsg(
                'success',
                `Saved ${activeTrack.label} resume headline & summary!`
              );
            } catch (err) {
              showMsg('error', err.message);
            } finally {
              setBusy(false);
            }
          };

          return (
            <>
              {typeof document !== 'undefined' &&
                createPortal(
                  <div id="print-resume-portal">
                    <ResumeDocument
                      profile={adminProfile}
                      experience={companies}
                      projects={projects}
                      track={activeTrack}
                      override={liveOverride}
                    />
                  </div>,
                  document.body
                )}

              <section className="glass-panel rounded-2xl p-5 sm:p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold">Role-Based Resumes (Admin Only)</h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Public visitors only see the common <strong>Full Stack (All)</strong> resume. Here you can customize and download focused resumes for Golang, MERN, Java, or Blockchain — projects &amp; companies update automatically based on their selected tracks.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleDownloadRolePdf}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-violet-600 hover:bg-violet-500 shadow-sm disabled:opacity-60"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download {activeTrack.label} PDF
                    </button>
                    <button
                      type="button"
                      onClick={handlePrintRoleResume}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-white/10 border border-slate-300 dark:border-white/15"
                      title="Use 'Save as PDF' in print dialog to keep links clickable"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      Print
                    </button>
                  </div>
                </div>

                {/* Track Selector */}
                <div className="flex flex-wrap gap-2">
                  {FOCUS_TRACKS.map((track) => {
                    const active = track.id === selectedResumeTrack;
                    return (
                      <button
                        key={track.id}
                        type="button"
                        onClick={() => setSelectedResumeTrack(track.id)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                          active
                            ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-900'
                            : 'bg-white dark:bg-white/5 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-white/15 hover:border-violet-400'
                        }`}
                      >
                        {track.label}
                      </button>
                    );
                  })}
                </div>

                {/* Auto-included counts */}
                <div className="grid sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-black/25 border border-slate-200 dark:border-white/10">
                    <div className="font-bold text-slate-800 dark:text-slate-100 mb-1">
                      Included Companies ({includedCompanies.length})
                    </div>
                    <div className="text-slate-500 dark:text-slate-400">
                      {includedCompanies.length
                        ? includedCompanies.map((c) => c.company).join(', ')
                        : 'All live companies (fallback)'}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-black/25 border border-slate-200 dark:border-white/10">
                    <div className="font-bold text-slate-800 dark:text-slate-100 mb-1">
                      Included Projects ({includedProjects.length})
                    </div>
                    <div className="text-slate-500 dark:text-slate-400">
                      {includedProjects.length
                        ? includedProjects.map((p) => p.title).join(', ')
                        : 'All live projects (fallback)'}
                    </div>
                  </div>
                </div>

                {/* Optional Override Form */}
                <form
                  onSubmit={handleSaveRoleResume}
                  className="p-4 rounded-xl bg-slate-50 dark:bg-black/30 border border-slate-300 dark:border-white/15 space-y-3"
                >
                  <div className="text-xs font-bold">
                    Customize {activeTrack.label} Headline &amp; Summary{' '}
                    <span className="font-normal text-slate-500">
                      (leave blank to use smart default)
                    </span>
                  </div>
                  <input
                    value={resumeEdit.headline}
                    onChange={(e) =>
                      setResumeEdit((r) => ({ ...r, headline: e.target.value }))
                    }
                    placeholder={activeTrack.headline}
                    className="w-full px-3 py-2 rounded-xl text-xs bg-white dark:bg-obsidian border border-slate-300 dark:border-white/15"
                  />
                  <textarea
                    rows={3}
                    value={resumeEdit.summary}
                    onChange={(e) =>
                      setResumeEdit((r) => ({ ...r, summary: e.target.value }))
                    }
                    placeholder={
                      activeTrack.id === 'all'
                        ? adminProfile.summary
                        : activeTrack.summary
                    }
                    className="w-full px-3 py-2 rounded-xl text-xs bg-white dark:bg-obsidian border border-slate-300 dark:border-white/15"
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="submit"
                      disabled={busy || !storageConfigured}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-violet-600 hover:bg-violet-500 disabled:opacity-50"
                    >
                      <Save className="w-3.5 h-3.5" />
                      {busy ? 'Saving...' : `Save ${activeTrack.label} Resume`}
                    </button>
                    <span className="text-[11px] font-mono text-slate-500">
                      PDF: Shivpujan_Kumar_Resume_{activeTrack.fileSuffix}.pdf
                    </span>
                  </div>
                </form>

                {/* Live A4 Preview */}
                <div className="rounded-xl bg-slate-200/80 p-3 sm:p-6 overflow-x-auto">
                  <div className="mx-auto max-w-[210mm] bg-white shadow-lg rounded-sm p-5 sm:p-9 border border-slate-200">
                    <ResumeDocument
                      profile={adminProfile}
                      experience={companies}
                      projects={projects}
                      track={activeTrack}
                      override={liveOverride}
                    />
                  </div>
                </div>
              </section>
            </>
          );
        })()}

        {/* ===== TAB 4: PROFILE & LINKS ===== */}
        {tab === 'profile' && (
          <form onSubmit={handleSaveProfile} className="glass-panel rounded-2xl p-5 sm:p-6 space-y-4">
            <h2 className="text-lg font-bold">Profile &amp; Global Social Links</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Changes immediately update Hero, About, Contact, Command Palette, and Resume headers.
            </p>
            <div className="grid sm:grid-cols-2 gap-3">
              {[
                ['headline', 'Headline'],
                ['availability', 'Availability Badge'],
                ['location', 'Location'],
                ['email', 'Contact Email'],
                ['phone', 'Phone'],
                ['linkedin', 'LinkedIn URL'],
                ['github', 'GitHub URL'],
                ['npm', 'npm Package URL'],
              ].map(([key, label]) => (
                <div key={key}>
                  <label className="block text-xs font-semibold mb-1">{label}</label>
                  <input
                    value={profileForm[key] || ''}
                    onChange={(e) => setProfileForm((p) => ({ ...p, [key]: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl text-sm bg-white dark:bg-obsidian border border-slate-300 dark:border-white/15"
                  />
                </div>
              ))}
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Summary</label>
              <textarea
                rows={4}
                value={profileForm.summary || ''}
                onChange={(e) => setProfileForm((p) => ({ ...p, summary: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl text-sm bg-white dark:bg-obsidian border border-slate-300 dark:border-white/15"
              />
            </div>
            <button
              type="submit"
              disabled={busy || !storageConfigured}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-violet-600 hover:bg-violet-500 disabled:opacity-50"
            >
              <Save className="w-4 h-4" /> {busy ? 'Saving...' : 'Save Profile & Links'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
