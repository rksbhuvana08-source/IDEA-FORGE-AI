import { z } from 'zod';
import { dbService } from '../services/dbService.js';

const createProjectSchema = z.object({
  title: z.string().min(2).max(200),
  tagline: z.string().max(400).optional(),
  folder: z.string().max(80).optional(),
  domain: z.string().max(100).optional(),
  status: z.enum(['Ideation', 'Research', 'Architecture', 'Prototyping', 'Completed']).optional(),
  progress: z.number().min(0).max(100).optional(),
  ideaData: z.any().optional(),
  architectureData: z.any().optional(),
  prototypeData: z.any().optional(),
  innovationCheckData: z.any().optional(),
  milestones: z.array(z.any()).optional(),
  researchNotes: z.string().max(15000).optional(),
  references: z.array(z.any()).optional(),
});

export async function listProjects(req, res) {
  try {
    const projects = await dbService.listProjectsByUser(req.user.uid);
    return res.json({ projects });
  } catch (err) {
    console.error('[Projects List Error]', err);
    return res.status(500).json({ error: 'Failed to load workspace projects.' });
  }
}

export async function createProject(req, res) {
  try {
    const parsed = createProjectSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.errors[0]?.message || 'Invalid project data' });
    }
    const project = await dbService.createProject(req.user.uid, parsed.data);
    await dbService.logUsage({
      userId: req.user.uid,
      module: 'workspace',
      action: 'create_project',
    });
    return res.status(201).json({ project });
  } catch (err) {
    console.error('[Project Create Error]', err);
    return res.status(500).json({ error: 'Failed to save project.' });
  }
}

export async function getProject(req, res) {
  const project = await dbService.getProjectById(req.params.id);
  if (!project) {
    return res.status(404).json({ error: 'Project not found.' });
  }
  if (project.userId !== req.user.uid && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Access denied to private project.' });
  }
  return res.json({ project });
}

export async function updateProject(req, res) {
  try {
    const existing = await dbService.getProjectById(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: 'Project not found.' });
    }
    if (existing.userId !== req.user.uid) {
      return res.status(403).json({ error: 'Only the project owner can edit this project.' });
    }

    const allowedFields = [
      'title',
      'tagline',
      'folder',
      'domain',
      'status',
      'progress',
      'ideaData',
      'architectureData',
      'prototypeData',
      'innovationCheckData',
      'milestones',
      'researchNotes',
      'references',
    ];
    const updates = {};
    for (const key of allowedFields) {
      if (req.body[key] !== undefined) {
        updates[key] = req.body[key];
      }
    }

    const project = await dbService.updateProject(req.params.id, updates);
    return res.json({ project });
  } catch (err) {
    console.error('[Project Update Error]', err);
    return res.status(500).json({ error: 'Failed to update project.' });
  }
}

export async function deleteProject(req, res) {
  const existing = await dbService.getProjectById(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: 'Project not found.' });
  }
  if (existing.userId !== req.user.uid) {
    return res.status(403).json({ error: 'Only the project owner can delete this project.' });
  }
  await dbService.deleteProject(req.params.id);
  return res.json({ deleted: true });
}
