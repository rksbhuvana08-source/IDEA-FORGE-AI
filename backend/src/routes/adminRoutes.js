import express from 'express';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import {
  getOverview,
  listUsers,
  updateUser,
  listModerationProjects,
  moderateProject,
  updateConfig,
  setGeminiKey,
} from '../controllers/adminController.js';

const router = express.Router();

router.use(requireAuth, requireAdmin);

router.get('/overview', getOverview);
router.get('/users', listUsers);
router.patch('/users/:uid', updateUser);
router.get('/projects', listModerationProjects);
router.patch('/projects/:id/moderate', moderateProject);
router.patch('/config', updateConfig);
router.post('/gemini-key', setGeminiKey);

export default router;
