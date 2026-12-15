import { dbService, isUsingFirestore } from '../services/dbService.js';
import { capabilities } from '../config/env.js';
import { configureGeminiKey } from '../services/geminiService.js';

export async function getOverview(_req, res) {
  const [users, projects, logs, systemConfig] = await Promise.all([
    dbService.listUsers(),
    dbService.listAllProjects(),
    dbService.listUsageLogs(120),
    dbService.getSystemConfig(),
  ]);

  const moduleCounts = {};
  for (const log of logs) {
    moduleCounts[log.module] = (moduleCounts[log.module] || 0) + 1;
  }

  return res.json({
    stats: {
      totalUsers: users.length,
      activeUsers: users.filter((u) => !u.disabled).length,
      totalProjects: projects.length,
      flaggedProjects: projects.filter((p) => p.flagged).length,
      recentEvents: logs.length,
    },
    moduleUsage: Object.entries(moduleCounts).map(([module, count]) => ({ module, count })),
    recentLogs: logs.slice(0, 30),
    systemConfig,
    runtimeStatus: {
      geminiConnected: capabilities.hasGemini,
      databaseMode: isUsingFirestore() ? 'firebase-firestore' : 'local-persistent-store',
    },
  });
}

export async function listUsers(_req, res) {
  const users = await dbService.listUsers();
  return res.json({ users });
}

export async function updateUser(req, res) {
  const { role, disabled } = req.body || {};
  const updates = {};
  if (role === 'student' || role === 'admin') updates.role = role;
  if (typeof disabled === 'boolean') updates.disabled = disabled;

  const updated = await dbService.updateUser(req.params.uid, updates);
  if (!updated) {
    return res.status(404).json({ error: 'User not found.' });
  }
  const { passwordHash: _ph, ...safeUser } = updated;
  return res.json({ user: safeUser });
}

export async function listModerationProjects(_req, res) {
  const projects = await dbService.listAllProjects();
  const moderationView = projects.map((p) => ({
    id: p.id,
    userId: p.userId,
    title: p.title,
    domain: p.domain,
    status: p.status,
    progress: p.progress,
    flagged: Boolean(p.flagged),
    moderationNote: p.moderationNote || '',
    updatedAt: p.updatedAt,
  }));
  return res.json({ projects: moderationView });
}

export async function moderateProject(req, res) {
  const { flagged, moderationNote } = req.body || {};
  const updates = {};
  if (typeof flagged === 'boolean') updates.flagged = flagged;
  if (typeof moderationNote === 'string') updates.moderationNote = moderationNote.slice(0, 500);

  const project = await dbService.updateProject(req.params.id, updates);
  if (!project) {
    return res.status(404).json({ error: 'Project not found.' });
  }
  return res.json({ project });
}

export async function updateConfig(req, res) {
  const allowed = ['maxIdeasPerRequest', 'allowPdfUploads', 'maxPdfSizeMb', 'maintenanceMode', 'announcementBanner'];
  const updates = {};
  for (const key of allowed) {
    if (req.body[key] !== undefined) updates[key] = req.body[key];
  }
  const config = await dbService.updateSystemConfig(updates);
  return res.json({ systemConfig: config });
}

export async function setGeminiKey(req, res) {
  try {
    const { apiKey, model } = req.body || {};
    const status = await configureGeminiKey(apiKey, model);
    return res.json(status);
  } catch (err) {
    return res.status(400).json({ error: err.message || 'Failed to verify Gemini API key.' });
  }
}
