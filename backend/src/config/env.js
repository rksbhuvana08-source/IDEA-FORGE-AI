import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootEnvPath = path.resolve(__dirname, '../../../.env');
const backendEnvPath = path.resolve(__dirname, '../../.env');

dotenv.config({ path: rootEnvPath });
dotenv.config({ path: backendEnvPath });

export const env = {
  port: Number(process.env.PORT) || 5001,
  nodeEnv: process.env.NODE_ENV || 'development',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  jwtSecret: process.env.JWT_SECRET || 'idea-forge-dev-secret-change-in-production',
  adminEmails: (process.env.ADMIN_EMAILS || 'admin@ideaforge.ai')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean),
  geminiApiKey: (process.env.GEMINI_API_KEY || '').trim(),
  geminiModel: (process.env.GEMINI_MODEL || 'gemini-2.5-flash').trim(),
  firebaseProjectId: (process.env.FIREBASE_PROJECT_ID || '').trim(),
  firebaseClientEmail: (process.env.FIREBASE_CLIENT_EMAIL || '').trim(),
  firebasePrivateKey: (process.env.FIREBASE_PRIVATE_KEY || '').replace(/\\n/g, '\n').trim(),
  serperApiKey: (process.env.SERPER_API_KEY || '').trim(),
};

export const capabilities = {
  hasGemini: Boolean(env.geminiApiKey && env.geminiApiKey !== 'your_gemini_api_key_here'),
  hasFirebaseAdmin: Boolean(
    env.firebaseProjectId && env.firebaseClientEmail && env.firebasePrivateKey
  ),
};
