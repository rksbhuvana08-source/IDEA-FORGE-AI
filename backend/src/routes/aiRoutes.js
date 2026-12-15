import express from 'express';
import { z } from 'zod';
import { optionalAuth } from '../middleware/auth.js';
import { aiLimiter } from '../middleware/rateLimiter.js';
import { runGeminiJSON, runGeminiChat } from '../services/geminiService.js';
import { searchExistingSolutions } from '../services/researchService.js';
import { dbService } from '../services/dbService.js';
import {
  buildIdeaFallback,
  buildProblemDiscoveryFallback,
  buildInnovationCheckFallback,
  buildArchitectureFallback,
  buildPrototypeFallback,
  buildComparisonFallback,
} from '../services/innovationFallbacks.js';

const router = express.Router();

const ideaSchema = z.object({
  problemStatement: z.string().min(8, 'Please describe the problem in at least 8 characters').max(2000),
  domain: z.string().min(2).max(100).default('General Innovation'),
  targetAudience: z.string().max(200).optional().default('College students & early adopters'),
  preferredTech: z.string().max(250).optional().default('React, Node.js, Gemini AI'),
  budgetRange: z.string().max(100).optional().default('Low / Student Prototype ($0-$100)'),
  developmentTime: z.string().max(100).optional().default('4-6 weeks'),
  difficultyLevel: z.string().max(60).optional().default('Intermediate'),
  count: z.number().int().min(1).max(3).optional().default(2),
});

router.post('/ideas', aiLimiter, optionalAuth, async (req, res) => {
  const start = Date.now();
  const parsed = ideaSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.errors[0]?.message || 'Invalid idea parameters' });
  }
  const sysConfig = req.systemConfig || (await dbService.getSystemConfig());
  const maxAllowed = Math.max(1, Math.min(3, Number(sysConfig?.maxIdeasPerRequest || 3)));
  const input = {
    ...parsed.data,
    count: Math.min(parsed.data.count, maxAllowed),
  };

  const systemInstruction = `You are IDEA FORGE AI's Chief Innovation Architect. Generate realistic, technically sound project concepts for college students and researchers. Do NOT invent fake statistics, fake research papers, or fake patents. Return strictly valid JSON matching:
{
  "ideas": [
    {
      "id": "string",
      "projectTitle": "string",
      "tagline": "string",
      "problemStatement": "string",
      "existingProblemAnalysis": "string",
      "proposedSolution": "string",
      "innovationAndUSP": "string",
      "targetUsers": ["string"],
      "keyFeatures": ["string"],
      "aiTechnologiesInvolved": ["string"],
      "suggestedTechnologyStack": {
        "frontend": ["string"],
        "backend": ["string"],
        "database": ["string"],
        "ai": ["string"]
      },
      "implementationRoadmap": [
        { "phase": "string", "duration": "string", "tasks": ["string"] }
      ],
      "estimatedComplexity": "string",
      "prototypeDemonstrationPlan": "string",
      "potentialLimitations": ["string"]
    }
  ]
}`;

  const prompt = `Generate ${input.count} distinct, practical project ideas for:
- Problem Statement: ${input.problemStatement}
- Domain/Industry: ${input.domain}
- Target Audience: ${input.targetAudience}
- Preferred Technology: ${input.preferredTech}
- Budget Range: ${input.budgetRange}
- Development Time: ${input.developmentTime}
- Difficulty Level: ${input.difficultyLevel}`;

  const result = await runGeminiJSON({
    systemInstruction,
    prompt,
    fallbackBuilder: () => buildIdeaFallback(input),
  });

  await dbService.logUsage({
    userId: req.user?.uid || 'guest',
    module: 'idea-generator',
    action: `generate_${input.count}_ideas`,
    sourceMode: result.sourceMode,
    durationMs: Date.now() - start,
  });

  return res.json({
    ideas: result.data?.ideas || buildIdeaFallback(input).ideas,
    sourceMode: result.sourceMode,
    warning: result.warning || null,
  });
});

const discoverySchema = z.object({
  domain: z.string().min(2).max(100),
  focusArea: z.string().max(250).optional().default(''),
});

router.post('/discovery', aiLimiter, optionalAuth, async (req, res) => {
  const start = Date.now();
  const parsed = discoverySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Valid domain is required' });
  }
  const { domain, focusArea } = parsed.data;

  const systemInstruction = `You are a Problem Discovery Engine for student innovators. Identify realistic, observable problems in the given domain. Do NOT invent numerical statistics, percentages, or fake studies. Return strictly valid JSON:
{
  "domain": "string",
  "disclaimer": "string",
  "problems": [
    {
      "title": "string",
      "problemDescription": "string",
      "peopleAffected": "string",
      "currentLimitations": "string",
      "possibleAIApplications": ["string"],
      "potentialImpact": "string",
      "prototypeFeasibility": "string"
    }
  ]
}`;

  const prompt = `Identify 4 practical, high-value problem opportunities in the "${domain}" domain${
    focusArea ? ` focusing on "${focusArea}"` : ''
  }. Ensure prototype feasibility is realistic for college students.`;

  const result = await runGeminiJSON({
    systemInstruction,
    prompt,
    fallbackBuilder: () => buildProblemDiscoveryFallback(domain),
  });

  await dbService.logUsage({
    userId: req.user?.uid || 'guest',
    module: 'problem-discovery',
    action: `discover_${domain}`,
    sourceMode: result.sourceMode,
    durationMs: Date.now() - start,
  });

  return res.json({
    ...result.data,
    sourceMode: result.sourceMode,
    warning: result.warning || null,
  });
});

const innovationCheckSchema = z.object({
  title: z.string().min(3).max(200),
  description: z.string().min(15).max(3000),
  domain: z.string().max(100).optional().default('Technology'),
  targetAudience: z.string().max(200).optional().default('General Users'),
});

router.post('/innovation-check', aiLimiter, optionalAuth, async (req, res) => {
  const start = Date.now();
  const parsed = innovationCheckSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.errors[0]?.message || 'Invalid submission' });
  }
  const ideaInput = parsed.data;
  const searchQuery = `${ideaInput.title} ${ideaInput.domain}`;
  const verifiedSearch = await searchExistingSolutions(searchQuery);

  const systemInstruction = `You are an Innovation Comparison Analyst. Compare the proposed idea against the VERIFIED external search results provided.
CRITICAL RULES:
1. NEVER claim the idea is completely original, novel, patentable, or legally cleared.
2. Explicitly state this is preliminary innovation research, NOT a formal patentability assessment.
3. Only cite URLs/papers from the provided verifiedSearch payload; never invent papers, DOIs, or links.
Return strictly valid JSON:
{
  "proposedIdeaSummary": "string",
  "disclaimer": "string",
  "similarExistingSolutions": [{ "name": "string", "category": "string", "summary": "string", "url": "string|null" }],
  "sharedFeatures": ["string"],
  "differentiatingOpportunities": ["string"],
  "suggestedImprovements": ["string"],
  "researchReferences": [{ "title": "string", "source": "string", "url": "string", "year": "number|null", "doi": "string|null" }]
}`;

  const prompt = `Proposed Idea:
Title: ${ideaInput.title}
Domain: ${ideaInput.domain}
Target Audience: ${ideaInput.targetAudience}
Description: ${ideaInput.description}

Verified External Search Results:
${JSON.stringify(verifiedSearch, null, 2)}`;

  const result = await runGeminiJSON({
    systemInstruction,
    prompt,
    fallbackBuilder: () => buildInnovationCheckFallback(ideaInput, verifiedSearch),
  });

  await dbService.logUsage({
    userId: req.user?.uid || 'guest',
    module: 'innovation-check',
    action: 'compare_innovation',
    sourceMode: result.sourceMode,
    durationMs: Date.now() - start,
  });

  return res.json({
    ...result.data,
    verifiedSearchMeta: {
      verifiedSourcesAvailable: verifiedSearch.verifiedSourcesAvailable,
      errors: verifiedSearch.errors,
    },
    sourceMode: result.sourceMode,
    warning: result.warning || null,
  });
});

const ideaPayloadSchema = z.object({
  idea: z.object({
    projectTitle: z.string().min(2),
    tagline: z.string().optional(),
    problemStatement: z.string().optional(),
    proposedSolution: z.string().optional(),
    aiTechnologiesInvolved: z.array(z.string()).optional(),
    suggestedTechnologyStack: z.any().optional(),
  }),
});

router.post('/architecture', aiLimiter, optionalAuth, async (req, res) => {
  const start = Date.now();
  const parsed = ideaPayloadSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Valid selected idea object is required' });
  }
  const { idea } = parsed.data;

  const systemInstruction = `You are a Principal Systems Architect. Generate a comprehensive technical blueprint and valid Mermaid.js diagrams (flowchart LR and sequenceDiagram) for the selected project idea. Ensure Mermaid syntax uses quoted labels ["..."] for nodes with parentheses or special characters and contains no HTML tags. Return strictly valid JSON:
{
  "projectTitle": "string",
  "systemArchitecture": "string",
  "applicationWorkflow": ["string"],
  "frontendArchitecture": { "framework": "string", "styling": "string", "visualization": "string", "stateAndServices": "string" },
  "backendArchitecture": { "runtime": "string", "middleware": ["string"], "services": ["string"] },
  "databaseSchema": [{ "collection": "string", "fields": ["string"] }],
  "apiDesign": [{ "method": "string", "path": "string", "purpose": "string" }],
  "aiModelRequirements": { "primaryModel": "string", "contextNeeds": "string", "guardrails": "string" },
  "requiredDatasets": ["string"],
  "thirdPartyIntegrations": ["string"],
  "securityRequirements": ["string"],
  "testingStrategy": ["string"],
  "deploymentStrategy": ["string"],
  "mermaidArchitecture": "string",
  "mermaidWorkflow": "string"
}`;

  const prompt = `Design the complete technical project blueprint for:\n${JSON.stringify(idea, null, 2)}`;

  const result = await runGeminiJSON({
    systemInstruction,
    prompt,
    fallbackBuilder: () => buildArchitectureFallback(idea),
  });

  await dbService.logUsage({
    userId: req.user?.uid || 'guest',
    module: 'project-architect',
    action: 'generate_architecture',
    sourceMode: result.sourceMode,
    durationMs: Date.now() - start,
  });

  return res.json({
    ...result.data,
    sourceMode: result.sourceMode,
    warning: result.warning || null,
  });
});

router.post('/prototype', aiLimiter, optionalAuth, async (req, res) => {
  const start = Date.now();
  const parsed = ideaPayloadSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Valid selected idea object is required' });
  }
  const { idea } = parsed.data;

  const systemInstruction = `You are a Senior Prototype Engineer. Convert the project idea into an organized, copyable prototype build plan. Never claim code has been executed or tested. Return strictly valid JSON:
{
  "projectTitle": "string",
  "disclaimer": "string",
  "folderStructure": "string",
  "requiredFiles": [{ "path": "string", "purpose": "string" }],
  "installationInstructions": ["string"],
  "developmentMilestones": [{ "milestone": "string", "deliverables": "string" }],
  "sampleApiContracts": [{ "endpoint": "string", "requestExample": "string", "responseExample": "string" }],
  "starterCode": [{ "title": "string", "language": "string", "code": "string" }],
  "testingInstructions": ["string"],
  "deploymentGuide": ["string"]
}`;

  const prompt = `Generate a practical prototype plan and starter code for:\n${JSON.stringify(idea, null, 2)}`;

  const result = await runGeminiJSON({
    systemInstruction,
    prompt,
    fallbackBuilder: () => buildPrototypeFallback(idea),
  });

  await dbService.logUsage({
    userId: req.user?.uid || 'guest',
    module: 'prototype-builder',
    action: 'generate_prototype',
    sourceMode: result.sourceMode,
    durationMs: Date.now() - start,
  });

  return res.json({
    ...result.data,
    sourceMode: result.sourceMode,
    warning: result.warning || null,
  });
});

const compareSchema = z.object({
  ideas: z.array(z.any()).min(2, 'Select at least 2 ideas to compare').max(3, 'Maximum 3 ideas can be compared'),
});

router.post('/compare', aiLimiter, optionalAuth, async (req, res) => {
  const start = Date.now();
  const parsed = compareSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.errors[0]?.message || 'Invalid comparison input' });
  }
  const { ideas } = parsed.data;

  const systemInstruction = `You are an Innovation Evaluation Panel. Compare up to 3 ideas across:
- Innovation potential
- Problem importance
- Technical feasibility
- Estimated development effort
- AI involvement
- Prototype feasibility
- Potential real-world impact

Use transparent QUALITATIVE ratings ("High", "Moderate-High", "Moderate", "Low-Moderate") with explanations—NOT fake scientific percentages. Return strictly valid JSON:
{
  "disclaimer": "string",
  "categories": ["string"],
  "evaluations": [
    {
      "ideaId": "string",
      "title": "string",
      "scores": {
        "Innovation potential": { "tier": "string", "explanation": "string" }
      },
      "overallRecommendation": "string"
    }
  ],
  "summaryRecommendation": "string"
}`;

  const prompt = `Compare these ideas:\n${JSON.stringify(ideas, null, 2)}`;

  const result = await runGeminiJSON({
    systemInstruction,
    prompt,
    fallbackBuilder: () => buildComparisonFallback(ideas),
  });

  await dbService.logUsage({
    userId: req.user?.uid || 'guest',
    module: 'comparison-lab',
    action: `compare_${ideas.length}_ideas`,
    sourceMode: result.sourceMode,
    durationMs: Date.now() - start,
  });

  return res.json({
    ...result.data,
    sourceMode: result.sourceMode,
    warning: result.warning || null,
  });
});

const assistantSchema = z.object({
  message: z.string().min(1).max(2000),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string(),
      })
    )
    .optional()
    .default([]),
  activeProject: z.any().optional().nullable(),
});

router.post('/assistant', aiLimiter, optionalAuth, async (req, res) => {
  const start = Date.now();
  const parsed = assistantSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Message is required' });
  }
  const { message, history, activeProject } = parsed.data;

  const projectContextStr = activeProject
    ? `Active Project Context:
Title: ${activeProject.projectTitle || activeProject.title || 'Untitled'}
Domain: ${activeProject.domain || 'General'}
Problem: ${activeProject.problemStatement || activeProject.ideaData?.problemStatement || 'N/A'}
Solution: ${activeProject.proposedSolution || activeProject.ideaData?.proposedSolution || 'N/A'}`
    : 'No active project is currently selected.';

  const systemInstruction = `You are NOVA, the 3D AI Innovation Assistant inside IDEA FORGE AI.
Help college students refine ideas, spot technical risks, design prototypes, and formulate next steps.
Be concise, practical, encouraging, and honest (never invent citations or claim patentability).
${projectContextStr}`;

  const result = await runGeminiChat({
    systemInstruction,
    history,
    message,
    fallbackReply: (errReason) => {
      const ctxTitle = activeProject?.projectTitle || activeProject?.title;
      const prefix = ctxTitle ? `Regarding "${ctxTitle}": ` : '';
      const note = errReason ? ' (Gemini API unavailable; responding via local guidance)' : '';
      return `${prefix}To strengthen this innovation around "${message.slice(0, 80)}", focus on three concrete steps: (1) validate the exact user pain point with 5 target users, (2) build a minimal end-to-end prototype demonstrating the core AI input-to-output loop, and (3) define measurable success criteria such as task completion time or user accuracy.${note} What aspect would you like to refine next—architecture, differentiation, or demo plan?`;
    },
  });

  await dbService.logUsage({
    userId: req.user?.uid || 'guest',
    module: 'ai-assistant',
    action: 'chat_turn',
    sourceMode: result.sourceMode,
    durationMs: Date.now() - start,
  });

  return res.json(result);
});

export default router;
