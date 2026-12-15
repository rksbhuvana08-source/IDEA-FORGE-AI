import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env, capabilities } from './config/env.js';
import { apiLimiter } from './middleware/rateLimiter.js';
import { isUsingFirestore } from './services/dbService.js';
import authRoutes from './routes/authRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import researchRoutes from './routes/researchRoutes.js';
import projectRoutes from './routes/projectRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import { dbService } from './services/dbService.js';
import { optionalAuth } from './middleware/auth.js';

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: [env.frontendUrl, 'http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));
app.use('/api', apiLimiter);

async function enforceMaintenanceMode(req, res, next) {
  try {
    const config = await dbService.getSystemConfig();
    if (config.maintenanceMode && req.user?.role !== 'admin') {
      return res.status(503).json({
        error: 'Platform is temporarily in maintenance mode. Please try again shortly.',
      });
    }
    req.systemConfig = config;
    next();
  } catch (err) {
    next(err);
  }
}

app.get('/api/health', async (_req, res) => {
  const systemConfig = await dbService.getSystemConfig().catch(() => null);
  res.json({
    status: 'ok',
    service: 'IDEA FORGE AI Backend',
    geminiConnected: capabilities.hasGemini,
    databaseMode: isUsingFirestore() ? 'firebase-firestore' : 'local-persistent-store',
    systemConfig,
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/ai', optionalAuth, enforceMaintenanceMode, aiRoutes);
app.use('/api/research', optionalAuth, enforceMaintenanceMode, researchRoutes);
app.use('/api/projects', optionalAuth, enforceMaintenanceMode, projectRoutes);
app.use('/api/admin', adminRoutes);

app.use((err, _req, res, _next) => {
  console.error('[Unhandled Server Error]', err);
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
});

app.listen(env.port, () => {
  console.log(`\n🚀 IDEA FORGE AI Backend listening on http://localhost:${env.port}`);
  console.log(`   Gemini AI Mode : ${capabilities.hasGemini ? 'LIVE GEMINI API' : 'Offline Synthesizer (set GEMINI_API_KEY in .env for live Gemini)'}`);
  console.log(`   Persistence    : ${isUsingFirestore() ? 'Firebase Firestore' : 'Local Persistent Store (backend/data/store.json)'}\n`);
});
