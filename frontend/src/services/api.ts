const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

let authToken: string | null = localStorage.getItem('ideaforge_token');

export function setApiToken(token: string | null) {
  authToken = token;
  if (token) {
    localStorage.setItem('ideaforge_token', token);
  } else {
    localStorage.removeItem('ideaforge_token');
  }
}

export function getApiToken() {
  return authToken;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (authToken) {
    headers.set('Authorization', `Bearer ${authToken}`);
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  health: () =>
    request<{
      status: string;
      geminiConnected: boolean;
      databaseMode: string;
      systemConfig?: {
        maxIdeasPerRequest?: number;
        allowPdfUploads?: boolean;
        maxPdfSizeMb?: number;
        maintenanceMode?: boolean;
        announcementBanner?: string;
      } | null;
    }>('/health'),

  // Auth
  register: (payload: {
    name: string;
    email: string;
    password: string;
    institution?: string;
    department?: string;
  }) => request<{ token: string; user: any }>('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),

  login: (payload: { email: string; password: string }) =>
    request<{ token: string; user: any }>('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),

  firebaseSync: (payload: { name?: string; institution?: string; department?: string }) =>
    request<{ user: any }>('/auth/firebase-sync', { method: 'POST', body: JSON.stringify(payload) }),

  me: () => request<{ user: any; capabilities: any }>('/auth/me'),

  // AI Innovation Modules
  generateIdeas: (payload: {
    problemStatement: string;
    domain: string;
    targetAudience: string;
    preferredTech: string;
    budgetRange: string;
    developmentTime: string;
    difficultyLevel: string;
    count: number;
  }) => request<{ ideas: any[]; sourceMode: string; warning?: string | null }>('/ai/ideas', {
    method: 'POST',
    body: JSON.stringify(payload),
  }),

  discoverProblems: (payload: { domain: string; focusArea?: string }) =>
    request<any>('/ai/discovery', { method: 'POST', body: JSON.stringify(payload) }),

  innovationCheck: (payload: {
    title: string;
    description: string;
    domain?: string;
    targetAudience?: string;
  }) => request<any>('/ai/innovation-check', { method: 'POST', body: JSON.stringify(payload) }),

  generateArchitecture: (idea: any) =>
    request<any>('/ai/architecture', { method: 'POST', body: JSON.stringify({ idea }) }),

  generatePrototype: (idea: any) =>
    request<any>('/ai/prototype', { method: 'POST', body: JSON.stringify({ idea }) }),

  compareIdeas: (ideas: any[]) =>
    request<any>('/ai/compare', { method: 'POST', body: JSON.stringify({ ideas }) }),

  assistantChat: (payload: {
    message: string;
    history: Array<{ role: 'user' | 'assistant'; content: string }>;
    activeProject?: any;
  }) => request<{ reply: string; sourceMode: string }>('/ai/assistant', {
    method: 'POST',
    body: JSON.stringify(payload),
  }),

  // Research Assistant
  searchResearch: (query: string) =>
    request<any>(`/research/search?q=${encodeURIComponent(query)}`),

  analyzePdf: (file: File) => {
    const form = new FormData();
    form.append('file', file);
    return request<any>('/research/analyze-pdf', { method: 'POST', body: form });
  },

  synthesizeResearch: (topic: string, papers: any[]) =>
    request<any>('/research/synthesize', {
      method: 'POST',
      body: JSON.stringify({ topic, papers }),
    }),

  // Projects Workspace
  listProjects: () => request<{ projects: any[] }>('/projects'),
  createProject: (payload: any) =>
    request<{ project: any }>('/projects', { method: 'POST', body: JSON.stringify(payload) }),
  updateProject: (id: string, payload: any) =>
    request<{ project: any }>(`/projects/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteProject: (id: string) =>
    request<{ deleted: boolean }>(`/projects/${id}`, { method: 'DELETE' }),

  // Admin Dashboard
  adminOverview: () => request<any>('/admin/overview'),
  adminUsers: () => request<{ users: any[] }>('/admin/users'),
  adminUpdateUser: (uid: string, payload: { role?: string; disabled?: boolean }) =>
    request<{ user: any }>(`/admin/users/${uid}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  adminProjects: () => request<{ projects: any[] }>('/admin/projects'),
  adminModerateProject: (id: string, payload: { flagged?: boolean; moderationNote?: string }) =>
    request<{ project: any }>(`/admin/projects/${id}/moderate`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  adminUpdateConfig: (payload: any) =>
    request<{ systemConfig: any }>('/admin/config', { method: 'PATCH', body: JSON.stringify(payload) }),
  adminSetGeminiKey: (payload: { apiKey: string; model?: string }) =>
    request<{ geminiConnected: boolean; model: string }>('/admin/gemini-key', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
