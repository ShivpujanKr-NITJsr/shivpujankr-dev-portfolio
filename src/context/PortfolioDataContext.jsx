import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { EXPERIENCE, PROFILE, PROJECTS } from '../data/portfolioData';

export function resolveProjectImage(project) {
  if (!project) return '';
  if (project.imagePath) {
    return `/api/portfolio?media=1&path=${encodeURIComponent(project.imagePath)}`;
  }
  return project.imageSrc || '';
}

export function resolveProjectVideo(project) {
  if (!project) return '';
  if (project.videoPath) {
    return `/api/portfolio?media=1&path=${encodeURIComponent(project.videoPath)}`;
  }
  return project.videoSrc || '';
}

function mergeProfile(overrides) {
  if (!overrides) return PROFILE;
  return {
    ...PROFILE,
    headline: overrides.headline || PROFILE.headline,
    availability: overrides.availability || PROFILE.availability,
    location: overrides.location || PROFILE.location,
    email: overrides.email || PROFILE.email,
    phone: overrides.phone || PROFILE.phone,
    summary: overrides.summary || PROFILE.summary,
    socials: {
      ...PROFILE.socials,
      linkedin: overrides.linkedin || PROFILE.socials.linkedin,
      github: overrides.github || PROFILE.socials.github,
      npm: overrides.npm || PROFILE.socials.npm,
    },
  };
}

const PortfolioDataContext = createContext({
  profile: PROFILE,
  resumeOverrides: {},
  experience: EXPERIENCE,
  projects: PROJECTS,
  loading: false,
  refreshPortfolio: async () => {},
});

export function PortfolioDataProvider({ children }) {
  const [state, setState] = useState({
    profile: PROFILE,
    resumeOverrides: {},
    experience: EXPERIENCE,
    projects: PROJECTS,
  });
  const [loading, setLoading] = useState(true);

  const refreshPortfolio = useCallback(async () => {
    try {
      const res = await fetch(`/api/portfolio?_t=${Date.now()}`, {
        cache: 'no-store',
      });
      if (!res.ok) return;
      const data = await res.json();
      setState({
        profile: mergeProfile(data.profileOverrides),
        resumeOverrides:
          data.resumeOverrides && typeof data.resumeOverrides === 'object'
            ? data.resumeOverrides
            : {},
        experience: Array.isArray(data.experience) ? data.experience : EXPERIENCE,
        projects: Array.isArray(data.projects) ? data.projects : PROJECTS,
      });
    } catch (_err) {
      // Offline / local Vite dev fallback to bundled static defaults.
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshPortfolio();
  }, [refreshPortfolio]);

  return (
    <PortfolioDataContext.Provider value={{ ...state, loading, refreshPortfolio }}>
      {children}
    </PortfolioDataContext.Provider>
  );
}

export function usePortfolioData() {
  return useContext(PortfolioDataContext);
}
