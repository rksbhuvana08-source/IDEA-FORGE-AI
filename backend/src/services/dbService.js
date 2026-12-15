import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { firestoreDb } from '../config/firebase.js';
import { env } from '../config/env.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../../data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

const DEFAULT_SYSTEM_CONFIG = {
  maxIdeasPerRequest: 3,
  allowPdfUploads: true,
  maxPdfSizeMb: 10,
  maintenanceMode: false,
  announcementBanner: '',
};

function ensureLocalStore() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const adminHash = bcrypt.hashSync('Admin@1234', 10);
    const demoHash = bcrypt.hashSync('Student@1234', 10);
    const now = new Date().toISOString();
    const initialData = {
      users: [
        {
          uid: 'usr_admin_01',
          email: 'admin@ideaforge.ai',
          name: 'Dr. Elena Vance (Lab Admin)',
          role: 'admin',
          institution: 'Idea Forge Research Institute',
          department: 'AI Systems & Innovation',
          passwordHash: adminHash,
          disabled: false,
          createdAt: now,
          lastLoginAt: now,
        },
        {
          uid: 'usr_student_01',
          email: 'student@ideaforge.ai',
          name: 'Alex Rivera',
          role: 'student',
          institution: 'MIT Innovation Lab',
          department: 'Computer Science & AI',
          passwordHash: demoHash,
          disabled: false,
          createdAt: now,
          lastLoginAt: now,
        },
      ],
      projects: [],
      usageLogs: [],
      systemConfig: DEFAULT_SYSTEM_CONFIG,
    };
    fs.writeFileSync(STORE_PATH, JSON.stringify(initialData, null, 2), 'utf-8');
  }
}

function readLocalStore() {
  ensureLocalStore();
  const raw = fs.readFileSync(STORE_PATH, 'utf-8');
  const parsed = JSON.parse(raw);
  if (!parsed.systemConfig) {
    parsed.systemConfig = { ...DEFAULT_SYSTEM_CONFIG };
  }
  return parsed;
}

function writeLocalStore(data) {
  ensureLocalStore();
  const tmpPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmpPath, STORE_PATH);
}

export function isUsingFirestore() {
  return Boolean(firestoreDb);
}

export function generateId(prefix = 'id') {
  return `${prefix}_${crypto.randomBytes(8).toString('hex')}`;
}

export const dbService = {
  // ---------------- USERS ----------------
  async getUserByEmail(email) {
    const normalized = email.trim().toLowerCase();
    if (firestoreDb) {
      const snap = await firestoreDb
        .collection('users')
        .where('email', '==', normalized)
        .limit(1)
        .get();
      if (snap.empty) return null;
      return { uid: snap.docs[0].id, ...snap.docs[0].data() };
    }
    const store = readLocalStore();
    return store.users.find((u) => u.email.toLowerCase() === normalized) || null;
  },

  async getUserById(uid) {
    if (firestoreDb) {
      const doc = await firestoreDb.collection('users').doc(uid).get();
      if (!doc.exists) return null;
      return { uid: doc.id, ...doc.data() };
    }
    const store = readLocalStore();
    return store.users.find((u) => u.uid === uid) || null;
  },

  async createUser(userObj) {
    const now = new Date().toISOString();
    const role = env.adminEmails.includes(userObj.email.toLowerCase())
      ? 'admin'
      : userObj.role || 'student';
    const record = {
      uid: userObj.uid || generateId('usr'),
      email: userObj.email.trim().toLowerCase(),
      name: userObj.name.trim(),
      role,
      institution: userObj.institution || 'Independent Innovator',
      department: userObj.department || 'General Innovation',
      passwordHash: userObj.passwordHash || null,
      disabled: false,
      createdAt: now,
      lastLoginAt: now,
    };
    if (firestoreDb) {
      await firestoreDb.collection('users').doc(record.uid).set(record);
      return record;
    }
    const store = readLocalStore();
    store.users.push(record);
    writeLocalStore(store);
    return record;
  },

  async updateUser(uid, updates) {
    if (firestoreDb) {
      await firestoreDb.collection('users').doc(uid).set(updates, { merge: true });
      const doc = await firestoreDb.collection('users').doc(uid).get();
      return doc.exists ? { uid: doc.id, ...doc.data() } : null;
    }
    const store = readLocalStore();
    const idx = store.users.findIndex((u) => u.uid === uid);
    if (idx === -1) return null;
    store.users[idx] = { ...store.users[idx], ...updates };
    writeLocalStore(store);
    return store.users[idx];
  },

  async listUsers() {
    if (firestoreDb) {
      const snap = await firestoreDb.collection('users').orderBy('createdAt', 'desc').get();
      return snap.docs.map((d) => {
        const data = d.data();
        delete data.passwordHash;
        return { uid: d.id, ...data };
      });
    }
    const store = readLocalStore();
    return store.users.map(({ passwordHash, ...safe }) => safe);
  },

  // ---------------- PROJECTS ----------------
  async createProject(userId, payload) {
    const now = new Date().toISOString();
    const project = {
      id: generateId('prj'),
      userId,
      folder: payload.folder || 'General Lab',
      title: payload.title || 'Untitled Innovation',
      tagline: payload.tagline || '',
      domain: payload.domain || 'General',
      status: payload.status || 'Ideation',
      progress: typeof payload.progress === 'number' ? payload.progress : 15,
      flagged: false,
      moderationNote: '',
      ideaData: payload.ideaData || null,
      architectureData: payload.architectureData || null,
      prototypeData: payload.prototypeData || null,
      innovationCheckData: payload.innovationCheckData || null,
      milestones: Array.isArray(payload.milestones) ? payload.milestones : [],
      researchNotes: payload.researchNotes || '',
      references: Array.isArray(payload.references) ? payload.references : [],
      createdAt: now,
      updatedAt: now,
    };

    if (firestoreDb) {
      await firestoreDb.collection('projects').doc(project.id).set(project);
      return project;
    }
    const store = readLocalStore();
    store.projects.unshift(project);
    writeLocalStore(store);
    return project;
  },

  async listProjectsByUser(userId) {
    if (firestoreDb) {
      const snap = await firestoreDb
        .collection('projects')
        .where('userId', '==', userId)
        .orderBy('updatedAt', 'desc')
        .get();
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    }
    const store = readLocalStore();
    return store.projects
      .filter((p) => p.userId === userId)
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  },

  async listAllProjects() {
    if (firestoreDb) {
      const snap = await firestoreDb.collection('projects').orderBy('updatedAt', 'desc').get();
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    }
    const store = readLocalStore();
    return [...store.projects].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  },

  async getProjectById(projectId) {
    if (firestoreDb) {
      const doc = await firestoreDb.collection('projects').doc(projectId).get();
      return doc.exists ? { id: doc.id, ...doc.data() } : null;
    }
    const store = readLocalStore();
    return store.projects.find((p) => p.id === projectId) || null;
  },

  async updateProject(projectId, updates) {
    const patch = { ...updates, updatedAt: new Date().toISOString() };
    if (firestoreDb) {
      await firestoreDb.collection('projects').doc(projectId).set(patch, { merge: true });
      const doc = await firestoreDb.collection('projects').doc(projectId).get();
      return doc.exists ? { id: doc.id, ...doc.data() } : null;
    }
    const store = readLocalStore();
    const idx = store.projects.findIndex((p) => p.id === projectId);
    if (idx === -1) return null;
    store.projects[idx] = { ...store.projects[idx], ...patch };
    writeLocalStore(store);
    return store.projects[idx];
  },

  async deleteProject(projectId) {
    if (firestoreDb) {
      await firestoreDb.collection('projects').doc(projectId).delete();
      return true;
    }
    const store = readLocalStore();
    const prevLen = store.projects.length;
    store.projects = store.projects.filter((p) => p.id !== projectId);
    writeLocalStore(store);
    return store.projects.length < prevLen;
  },

  // ---------------- USAGE LOGS ----------------
  async logUsage({ userId = 'anonymous', module, action, sourceMode = 'system', durationMs = 0 }) {
    const entry = {
      id: generateId('log'),
      userId,
      module,
      action,
      sourceMode,
      durationMs,
      timestamp: new Date().toISOString(),
    };
    if (firestoreDb) {
      await firestoreDb.collection('usageLogs').doc(entry.id).set(entry);
      return entry;
    }
    const store = readLocalStore();
    store.usageLogs.unshift(entry);
    if (store.usageLogs.length > 500) {
      store.usageLogs = store.usageLogs.slice(0, 500);
    }
    writeLocalStore(store);
    return entry;
  },

  async listUsageLogs(limit = 100) {
    if (firestoreDb) {
      const snap = await firestoreDb
        .collection('usageLogs')
        .orderBy('timestamp', 'desc')
        .limit(limit)
        .get();
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    }
    const store = readLocalStore();
    return store.usageLogs.slice(0, limit);
  },

  // ---------------- SYSTEM CONFIG ----------------
  async getSystemConfig() {
    if (firestoreDb) {
      const doc = await firestoreDb.collection('systemConfig').doc('global').get();
      return doc.exists ? { ...DEFAULT_SYSTEM_CONFIG, ...doc.data() } : { ...DEFAULT_SYSTEM_CONFIG };
    }
    const store = readLocalStore();
    return { ...DEFAULT_SYSTEM_CONFIG, ...(store.systemConfig || {}) };
  },

  async updateSystemConfig(updates) {
    if (firestoreDb) {
      await firestoreDb.collection('systemConfig').doc('global').set(updates, { merge: true });
      return this.getSystemConfig();
    }
    const store = readLocalStore();
    store.systemConfig = { ...DEFAULT_SYSTEM_CONFIG, ...(store.systemConfig || {}), ...updates };
    writeLocalStore(store);
    return store.systemConfig;
  },
};
