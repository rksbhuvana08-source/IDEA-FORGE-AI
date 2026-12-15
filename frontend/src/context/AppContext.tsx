import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api, getApiToken, setApiToken } from '../services/api';
import {
  IdeaConcept,
  SavedProject,
  User,
  ArchitectureBlueprint,
  PrototypePlan,
  InnovationCheckResult,
} from '../types';

interface SystemConfig {
  maxIdeasPerRequest?: number;
  allowPdfUploads?: boolean;
  maxPdfSizeMb?: number;
  maintenanceMode?: boolean;
  announcementBanner?: string;
}

interface AppContextValue {
  user: User | null;
  authLoading: boolean;
  capabilities: { geminiConnected: boolean; databaseMode: string } | null;
  systemConfig: SystemConfig | null;
  refreshCapabilities: () => Promise<void>;
  login: (email: string, password: string) => Promise<User>;
  register: (payload: {
    name: string;
    email: string;
    password: string;
    institution?: string;
    department?: string;
  }) => Promise<User>;
  logout: () => void;

  // Shared innovation session state across modules
  generatedIdeas: IdeaConcept[];
  setGeneratedIdeas: React.Dispatch<React.SetStateAction<IdeaConcept[]>>;
  activeIdea: IdeaConcept | null;
  setActiveIdea: React.Dispatch<React.SetStateAction<IdeaConcept | null>>;
  comparisonQueue: IdeaConcept[];
  toggleComparisonIdea: (idea: IdeaConcept) => void;
  activeArchitecture: ArchitectureBlueprint | null;
  setActiveArchitecture: React.Dispatch<React.SetStateAction<ArchitectureBlueprint | null>>;
  activePrototype: PrototypePlan | null;
  setActivePrototype: React.Dispatch<React.SetStateAction<PrototypePlan | null>>;
  activeInnovationCheck: InnovationCheckResult | null;
  setActiveInnovationCheck: React.Dispatch<React.SetStateAction<InnovationCheckResult | null>>;

  // Saved projects
  projects: SavedProject[];
  activeProject: SavedProject | null;
  setActiveProject: React.Dispatch<React.SetStateAction<SavedProject | null>>;
  refreshProjects: () => Promise<void>;
  saveIdeaToWorkspace: (idea: IdeaConcept, extras?: Partial<SavedProject>) => Promise<SavedProject>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [capabilities, setCapabilities] = useState<{ geminiConnected: boolean; databaseMode: string } | null>(null);
  const [systemConfig, setSystemConfig] = useState<SystemConfig | null>(null);

  const [generatedIdeas, setGeneratedIdeas] = useState<IdeaConcept[]>([]);
  const [activeIdea, setActiveIdea] = useState<IdeaConcept | null>(null);
  const [comparisonQueue, setComparisonQueue] = useState<IdeaConcept[]>([]);
  const [activeArchitecture, setActiveArchitecture] = useState<ArchitectureBlueprint | null>(null);
  const [activePrototype, setActivePrototype] = useState<PrototypePlan | null>(null);
  const [activeInnovationCheck, setActiveInnovationCheck] = useState<InnovationCheckResult | null>(null);

  const [projects, setProjects] = useState<SavedProject[]>([]);
  const [activeProject, setActiveProject] = useState<SavedProject | null>(null);

  const refreshCapabilities = useCallback(async () => {
    try {
      const health = await api.health();
      setCapabilities({
        geminiConnected: health.geminiConnected,
        databaseMode: health.databaseMode,
      });
      if (health.systemConfig) setSystemConfig(health.systemConfig);
    } catch {
      // ignore
    }
  }, []);

  const refreshProjects = useCallback(async () => {
    if (!getApiToken()) {
      setProjects([]);
      return;
    }
    try {
      const res = await api.listProjects();
      setProjects(res.projects || []);
    } catch {
      // ignore if unauthenticated
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    const init = async () => {
      try {
        const health = await api.health();
        if (mounted) {
          setCapabilities({
            geminiConnected: health.geminiConnected,
            databaseMode: health.databaseMode,
          });
          if (health.systemConfig) setSystemConfig(health.systemConfig);
        }
      } catch {
        // backend may still be booting
      }

      if (getApiToken()) {
        try {
          const me = await api.me();
          if (mounted) {
            setUser(me.user);
            if (me.capabilities) setCapabilities(me.capabilities);
          }
          await refreshProjects();
        } catch {
          setApiToken(null);
          if (mounted) setUser(null);
        }
      }
      if (mounted) setAuthLoading(false);
    };
    init();
    return () => {
      mounted = false;
    };
  }, [refreshProjects]);

  const login = async (email: string, password: string) => {
    const res = await api.login({ email, password });
    setApiToken(res.token);
    setUser(res.user);
    await refreshProjects();
    return res.user;
  };

  const register = async (payload: {
    name: string;
    email: string;
    password: string;
    institution?: string;
    department?: string;
  }) => {
    const res = await api.register(payload);
    setApiToken(res.token);
    setUser(res.user);
    await refreshProjects();
    return res.user;
  };

  const logout = () => {
    setApiToken(null);
    setUser(null);
    setProjects([]);
    setActiveProject(null);
  };

  const toggleComparisonIdea = (idea: IdeaConcept) => {
    setComparisonQueue((prev) => {
      const exists = prev.some((i) => i.id === idea.id || i.projectTitle === idea.projectTitle);
      if (exists) {
        return prev.filter((i) => i.id !== idea.id && i.projectTitle !== idea.projectTitle);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), idea];
      }
      return [...prev, idea];
    });
  };

  const saveIdeaToWorkspace = async (idea: IdeaConcept, extras: Partial<SavedProject> = {}) => {
    const payload = {
      title: idea.projectTitle,
      tagline: idea.tagline,
      domain: extras.domain || 'AI Innovation',
      folder: extras.folder || 'AI Concepts',
      status: extras.status || 'Ideation',
      progress: extras.progress ?? 20,
      ideaData: idea,
      architectureData: extras.architectureData || activeArchitecture || null,
      prototypeData: extras.prototypeData || activePrototype || null,
      innovationCheckData: extras.innovationCheckData || activeInnovationCheck || null,
      milestones:
        extras.milestones ||
        (idea.implementationRoadmap || []).map((r, idx) => ({
          id: `ms_${idx}_${Date.now()}`,
          title: `${r.phase} (${r.duration})`,
          done: false,
        })),
      researchNotes: extras.researchNotes || '',
      references: extras.references || [],
    };
    const res = await api.createProject(payload);
    setProjects((prev) => [res.project, ...prev]);
    setActiveProject(res.project);
    return res.project;
  };

  return (
    <AppContext.Provider
      value={{
        user,
        authLoading,
        capabilities,
        systemConfig,
        refreshCapabilities,
        login,
        register,
        logout,
        generatedIdeas,
        setGeneratedIdeas,
        activeIdea,
        setActiveIdea,
        comparisonQueue,
        toggleComparisonIdea,
        activeArchitecture,
        setActiveArchitecture,
        activePrototype,
        setActivePrototype,
        activeInnovationCheck,
        setActiveInnovationCheck,
        projects,
        activeProject,
        setActiveProject,
        refreshProjects,
        saveIdeaToWorkspace,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
