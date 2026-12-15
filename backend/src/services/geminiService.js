import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { env, capabilities } from '../config/env.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_ENV_PATH = path.resolve(__dirname, '../../../.env');

let aiClient = null;
if (capabilities.hasGemini) {
  try {
    aiClient = new GoogleGenAI({ apiKey: env.geminiApiKey });
    console.log('[Gemini Service] Initialized with model:', env.geminiModel);
  } catch (err) {
    console.warn('[Gemini Service] Failed to initialize GoogleGenAI:', err.message);
  }
} else {
  console.log('[Gemini Service] GEMINI_API_KEY not set — operating in structured local synthesizer mode until key is provided');
}

function persistEnvVars(updates) {
  let content = fs.existsSync(ROOT_ENV_PATH) ? fs.readFileSync(ROOT_ENV_PATH, 'utf-8') : '';
  for (const [key, value] of Object.entries(updates)) {
    const line = `${key}=${value}`;
    const regex = new RegExp(`^${key}=.*$`, 'm');
    if (regex.test(content)) {
      content = content.replace(regex, line);
    } else {
      content = `${content.trimEnd()}\n${line}\n`;
    }
  }
  fs.writeFileSync(ROOT_ENV_PATH, content, 'utf-8');
}

export async function configureGeminiKey(apiKey, model) {
  const cleanKey = (apiKey || '').trim();
  if (!cleanKey || cleanKey.length < 15) {
    throw new Error('Please provide a valid Gemini API key.');
  }
  const targetModel = (model || env.geminiModel || 'gemini-2.5-flash').trim();
  const testClient = new GoogleGenAI({ apiKey: cleanKey });

  // Verify key works with a minimal request before activating
  await testClient.models.generateContent({
    model: targetModel,
    contents: 'Reply with OK',
  });

  aiClient = testClient;
  env.geminiApiKey = cleanKey;
  env.geminiModel = targetModel;
  capabilities.hasGemini = true;
  persistEnvVars({ GEMINI_API_KEY: cleanKey, GEMINI_MODEL: targetModel });

  return { geminiConnected: true, model: targetModel };
}

function extractJsonBlock(text) {
  if (!text) return null;
  const fenced = text.match(/```json\s*([\s\S]*?)```/i) || text.match(/```\s*([\s\S]*?)```/i);
  const raw = fenced ? fenced[1].trim() : text.trim();
  try {
    return JSON.parse(raw);
  } catch {
    const firstBrace = raw.indexOf('{');
    const lastBrace = raw.lastIndexOf('}');
    const firstBracket = raw.indexOf('[');
    const lastBracket = raw.lastIndexOf(']');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      try {
        return JSON.parse(raw.slice(firstBrace, lastBrace + 1));
      } catch {
        // continue
      }
    }
    if (firstBracket !== -1 && lastBracket > firstBracket) {
      try {
        return JSON.parse(raw.slice(firstBracket, lastBracket + 1));
      } catch {
        // continue
      }
    }
    return null;
  }
}

export async function runGeminiJSON({ systemInstruction, prompt, fallbackBuilder }) {
  if (aiClient) {
    try {
      const response = await aiClient.models.generateContent({
        model: env.geminiModel,
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          temperature: 0.45,
        },
      });
      const text = response?.text || '';
      const parsed = extractJsonBlock(text);
      if (parsed) {
        return { data: parsed, sourceMode: 'gemini-api', model: env.geminiModel };
      }
    } catch (err) {
      console.warn('[Gemini Service] API call failed, using structured fallback:', err.message);
      const fallback = fallbackBuilder();
      return {
        data: fallback,
        sourceMode: 'local-synthesizer-fallback',
        warning: `Gemini API call failed (${err.message}). Showing structured local synthesis instead.`,
      };
    }
  }

  return {
    data: fallbackBuilder(),
    sourceMode: 'local-synthesizer',
    warning:
      'GEMINI_API_KEY is not configured on the backend. Running in transparent offline synthesizer mode.',
  };
}

export async function runGeminiChat({ systemInstruction, history = [], message, fallbackReply }) {
  if (aiClient) {
    try {
      const formattedHistory = history
        .slice(-10)
        .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`)
        .join('\n');
      const fullPrompt = formattedHistory
        ? `Previous conversation:\n${formattedHistory}\n\nUser: ${message}`
        : message;

      const response = await aiClient.models.generateContent({
        model: env.geminiModel,
        contents: fullPrompt,
        config: {
          systemInstruction,
          temperature: 0.55,
        },
      });
      const reply = (response?.text || '').trim();
      if (reply) {
        return { reply, sourceMode: 'gemini-api', model: env.geminiModel };
      }
    } catch (err) {
      console.warn('[Gemini Chat] API error:', err.message);
      return {
        reply: fallbackReply(err.message),
        sourceMode: 'local-synthesizer-fallback',
      };
    }
  }

  return {
    reply: fallbackReply(),
    sourceMode: 'local-synthesizer',
  };
}
