import express from 'express';
import multer from 'multer';
import { createRequire } from 'module';
import { z } from 'zod';
import { optionalAuth } from '../middleware/auth.js';
import { aiLimiter } from '../middleware/rateLimiter.js';
import { searchAcademicLiterature } from '../services/researchService.js';
import { runGeminiJSON } from '../services/geminiService.js';
import { dbService } from '../services/dbService.js';

const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse');

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === 'application/pdf' || file.originalname.toLowerCase().endsWith('.pdf')) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files up to 10MB are allowed.'));
    }
  },
});

router.get('/search', aiLimiter, optionalAuth, async (req, res) => {
  const start = Date.now();
  const q = String(req.query.q || '').trim();
  if (q.length < 2) {
    return res.status(400).json({ error: 'Search query must be at least 2 characters.' });
  }

  const data = await searchAcademicLiterature(q);
  await dbService.logUsage({
    userId: req.user?.uid || 'guest',
    module: 'research-assistant',
    action: 'search_literature',
    sourceMode: data.verifiedSourcesAvailable ? 'external-academic-apis' : 'offline-no-results',
    durationMs: Date.now() - start,
  });

  return res.json(data);
});

router.post('/analyze-pdf', aiLimiter, optionalAuth, async (req, res, next) => {
  const sysConfig = req.systemConfig || (await dbService.getSystemConfig());
  if (sysConfig && sysConfig.allowPdfUploads === false) {
    return res.status(403).json({ error: 'PDF uploads are currently disabled by the administrator.' });
  }
  req.maxPdfSizeBytes = Math.max(1, Number(sysConfig?.maxPdfSizeMb || 10)) * 1024 * 1024;
  upload.single('file')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message || 'Invalid file upload' });
    }
    next();
  });
}, async (req, res) => {
  const start = Date.now();
  if (!req.file) {
    return res.status(400).json({ error: 'Please upload a PDF file.' });
  }
  if (req.maxPdfSizeBytes && req.file.size > req.maxPdfSizeBytes) {
    const maxMb = Math.round(req.maxPdfSizeBytes / (1024 * 1024));
    return res.status(400).json({ error: `PDF exceeds maximum configured size of ${maxMb}MB.` });
  }

  try {
    const parsedPdf = await pdfParse(req.file.buffer);
    const extractedText = (parsedPdf.text || '').replace(/\s+/g, ' ').trim();
    if (!extractedText) {
      return res.status(400).json({ error: 'Could not extract readable text from this PDF (it may be scanned images).' });
    }

    const excerpt = extractedText.slice(0, 12000);
    const fallbackBuilder = () => {
      const sentences = extractedText.split(/(?<=[.!?])\s+/).filter((s) => s.length > 30);
      return {
        filename: req.file.originalname,
        pageCount: parsedPdf.numpages || 1,
        summary: sentences.slice(0, 4).join(' ') || excerpt.slice(0, 500),
        researchObjectives: [
          sentences.find((s) => /aim|objective|propose|investigate|study/i.test(s)) ||
            'Extracted from uploaded document introduction (review full PDF to confirm exact objectives).',
        ],
        methodologies: [
          sentences.find((s) => /method|approach|model|dataset|experiment|algorithm/i.test(s)) ||
            'Document describes domain-specific analytical or experimental methodology.',
        ],
        possibleResearchGaps: [
          sentences.find((s) => /limit|future|challenge|gap|however/i.test(s)) ||
            'Check discussion/limitations section of the uploaded PDF for explicit future work.',
        ],
        keyTakeaways: sentences.slice(4, 7),
      };
    };

    const result = await runGeminiJSON({
      systemInstruction: `Analyze ONLY the text extracted from the user's uploaded PDF paper. Never invent authors, DOIs, or external citations not present in the text. Return strictly valid JSON:
{
  "filename": "string",
  "pageCount": number,
  "summary": "string",
  "researchObjectives": ["string"],
  "methodologies": ["string"],
  "possibleResearchGaps": ["string"],
  "keyTakeaways": ["string"]
}`,
      prompt: `Filename: ${req.file.originalname}\nPages: ${parsedPdf.numpages}\nExtracted Text Excerpt:\n${excerpt}`,
      fallbackBuilder,
    });

    await dbService.logUsage({
      userId: req.user?.uid || 'guest',
      module: 'research-assistant',
      action: 'analyze_pdf',
      sourceMode: result.sourceMode,
      durationMs: Date.now() - start,
    });

    return res.json({
      ...result.data,
      filename: req.file.originalname,
      pageCount: parsedPdf.numpages || 1,
      sourceMode: result.sourceMode,
      warning: result.warning || null,
    });
  } catch (err) {
    console.error('[PDF Analyze Error]', err);
    return res.status(500).json({ error: 'Failed to parse PDF document.' });
  }
});

const synthesizeSchema = z.object({
  topic: z.string().min(2).max(200),
  papers: z.array(z.any()).min(1, 'At least one retrieved paper is required for synthesis').max(10),
});

router.post('/synthesize', aiLimiter, optionalAuth, async (req, res) => {
  const parsed = synthesizeSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.errors[0]?.message || 'Invalid synthesis request' });
  }
  const { topic, papers } = parsed.data;

  const fallbackBuilder = () => ({
    topic,
    comparativeSummary: `Synthesizing ${papers.length} retrieved works related to "${topic}". Common themes include applied modeling, workflow automation, and domain-specific evaluation.`,
    commonMethodologies: ['Empirical benchmarking', 'Domain-specific feature modeling', 'Iterative user/system validation'],
    identifiedResearchGaps: [
      'Need for lightweight, reproducible prototypes accessible to resource-constrained institutions',
      'Limited cross-study standardization across heterogeneous evaluation datasets',
    ],
    verifiedCitations: papers.map((p) => ({
      title: p.title,
      authors: p.authors || [],
      year: p.year || null,
      doi: p.doi || null,
      url: p.url || null,
      source: p.source || 'External Index',
    })),
  });

  const result = await runGeminiJSON({
    systemInstruction: `Synthesize research themes, methodologies, and gaps STRICTLY from the provided verified papers list. Do NOT invent any new papers, authors, DOIs, or links. Return strictly valid JSON:
{
  "topic": "string",
  "comparativeSummary": "string",
  "commonMethodologies": ["string"],
  "identifiedResearchGaps": ["string"],
  "verifiedCitations": [{ "title": "string", "authors": ["string"], "year": "number|null", "doi": "string|null", "url": "string|null", "source": "string" }]
}`,
    prompt: `Topic: ${topic}\nVerified Papers:\n${JSON.stringify(papers, null, 2)}`,
    fallbackBuilder,
  });

  return res.json({
    ...result.data,
    sourceMode: result.sourceMode,
    warning: result.warning || null,
  });
});

export default router;
