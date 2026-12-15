// Deterministic structured synthesizers used ONLY when GEMINI_API_KEY is not configured
// or unreachable. Strictly avoids inventing academic citations, DOIs, or fake statistics.

export function buildIdeaFallback(input) {
  const {
    problemStatement,
    domain = 'General Innovation',
    targetAudience = 'College students & researchers',
    preferredTech = 'React, Node.js, Gemini AI',
    budgetRange = 'Low / Student Prototype ($0 - $100)',
    developmentTime = '4-6 weeks',
    difficultyLevel = 'Intermediate',
    count = 2,
  } = input;

  const cleanTopic = problemStatement.trim().slice(0, 70);
  const templates = [
    {
      titlePrefix: 'Adaptive Intelligence Layer for',
      tagline: 'Context-aware AI triage and decision support built for rapid campus deployment.',
      aiTech: ['LLM Reasoning & Structured Extraction', 'Retrieval-Augmented Generation (RAG)', 'Anomaly & Priority Scoring'],
      stack: {
        frontend: ['React', 'TypeScript', 'Tailwind CSS'],
        backend: ['Node.js', 'Express.js', preferredTech],
        database: ['Firebase Firestore'],
        ai: ['Gemini API (via backend proxy)'],
      },
      complexity: difficultyLevel,
    },
    {
      titlePrefix: 'Collaborative Sensing & Workflow Hub for',
      tagline: 'Lightweight human-in-the-loop automation reducing manual friction.',
      aiTech: ['Multimodal Document & Signal Parsing', 'Semantic Clustering', 'Automated Feedback Routing'],
      stack: {
        frontend: ['React', 'TypeScript', 'Recharts'],
        backend: ['Node.js', 'Express.js'],
        database: ['Firebase Firestore', 'Firebase Auth'],
        ai: ['Gemini API', 'Embeddings / Cosine Similarity'],
      },
      complexity: difficultyLevel === 'Beginner' ? 'Beginner' : 'Intermediate-Advanced',
    },
    {
      titlePrefix: 'Autonomous Edge-Cloud Companion for',
      tagline: 'Offline-resilient micro-assistant engineered for constrained environments.',
      aiTech: ['Hybrid On-Device Heuristics + Cloud LLM', 'Predictive Bottleneck Alerts', 'Natural Language Querying'],
      stack: {
        frontend: ['React', 'PWA / Responsive Web', 'Tailwind CSS'],
        backend: ['Node.js', 'REST API'],
        database: ['Firestore + Local IndexedDB Cache'],
        ai: ['Gemini Flash API'],
      },
      complexity: 'Advanced',
    },
  ];

  return {
    ideas: templates.slice(0, Math.min(3, Math.max(1, count))).map((tpl, idx) => ({
      id: `idea_${Date.now()}_${idx + 1}`,
      projectTitle: `${tpl.titlePrefix} ${domain}: ${cleanTopic.split(' ').slice(0, 5).join(' ')}`,
      tagline: tpl.tagline,
      problemStatement,
      existingProblemAnalysis: `Current workflows addressing "${cleanTopic}" for ${targetAudience} rely heavily on fragmented manual processes, static spreadsheets, or disconnected tools, leading to high coordination overhead and delayed feedback loops.`,
      proposedSolution: `A unified web platform tailored to ${targetAudience} that ingests domain context, structures bottlenecks using AI reasoning, and delivers actionable workflows within a ${budgetRange} budget.`,
      innovationAndUSP: `Combines domain-specific structured pipelines with human-in-the-loop verification rather than generic chat prompts, tailored specifically for ${developmentTime} student execution.`,
      targetUsers: [targetAudience, `${domain} coordinators`, 'Pilot test evaluators'],
      keyFeatures: [
        'Structured problem intake and context normalization',
        'AI-assisted priority ranking and workflow recommendations',
        'Interactive analytics dashboard and exportable reports',
        'Role-aware collaboration and audit trail',
      ],
      aiTechnologiesInvolved: tpl.aiTech,
      suggestedTechnologyStack: tpl.stack,
      implementationRoadmap: [
        { phase: 'Phase 1: Discovery & Schema', duration: 'Week 1', tasks: ['Finalize user interviews', 'Define Firestore data models & API contracts'] },
        { phase: 'Phase 2: Core AI Engine', duration: 'Weeks 2-3', tasks: ['Implement backend Gemini proxy & input validation', 'Build core UI views'] },
        { phase: 'Phase 3: Testing & Demo', duration: `Remaining (${developmentTime})`, tasks: ['Run end-to-end user tests', 'Prepare live prototype demonstration'] },
      ],
      estimatedComplexity: tpl.complexity,
      prototypeDemonstrationPlan: `Demonstrate an end-to-end live scenario in ${domain}: input a realistic problem case, trigger AI analysis via backend API, inspect generated workflow & metrics, and export a summary report.`,
      potentialLimitations: [
        'Requires domain expert validation before high-stakes real-world deployment',
        'LLM outputs need deterministic schema checks and human review',
        `Scope constrained to ${budgetRange} and ${developmentTime}`,
      ],
    })),
  };
}

export function buildProblemDiscoveryFallback(domain) {
  const catalog = {
    Education: [
      {
        title: 'Fragmented Lab & Project Mentorship Feedback',
        problemDescription: 'Students in large engineering cohorts often wait weeks for structured feedback on project proposals, architecture drafts, and experimental designs.',
        peopleAffected: 'Undergraduate & graduate students, faculty advisors, teaching assistants',
        currentLimitations: 'Office hours are capacity-constrained and static rubrics do not adapt to diverse project domains.',
        possibleAIApplications: ['Structured rubric-aligned proposal review', 'Prerequisite gap detection', 'Milestone risk summarization'],
        potentialImpact: 'Faster iteration cycles during early project scoping and clearer alignment with course learning outcomes.',
        prototypeFeasibility: 'High — can be built with a standard web stack, document parser, and backend LLM API.',
      },
      {
        title: 'Accessibility Barriers in Technical Lecture Materials',
        problemDescription: 'Dense slide decks, whiteboard equations, and rapid lectures make self-paced review difficult for diverse learners.',
        peopleAffected: 'Students with varied learning paces, non-native speakers, neurodivergent learners',
        currentLimitations: 'Generic transcripts lack structured concept maps, prerequisite links, and worked-example breakdowns.',
        possibleAIApplications: ['Multimodal slide-to-concept-graph extraction', 'Adaptive practice question synthesis', 'Terminology simplification'],
        potentialImpact: 'Improves comprehension and self-study autonomy without adding faculty workload.',
        prototypeFeasibility: 'High — feasible using PDF.js extraction and structured summarization.',
      },
    ],
    Healthcare: [
      {
        title: 'Pre-Visit Symptom & Medication History Organization',
        problemDescription: 'Patients often struggle to summarize longitudinal symptoms, triggers, and medication changes concisely during short clinic appointments.',
        peopleAffected: 'Outpatients, caregivers, primary care clinicians',
        currentLimitations: 'Unstructured notes and disparate wearable exports overwhelm short consultation windows.',
        possibleAIApplications: ['Non-diagnostic timeline structuring', 'Plain-language question preparation checklists', 'Medication schedule conflict reminders'],
        potentialImpact: 'Supports clearer patient-clinician communication (strictly as organizational aid, not medical diagnosis).',
        prototypeFeasibility: 'Medium-High — requires strict privacy controls and clear non-diagnostic disclaimers.',
      },
      {
        title: 'Hospital Equipment Maintenance Triage',
        problemDescription: 'Biomedical engineering teams in mid-sized clinics track preventive maintenance and fault logs manually across paper or legacy sheets.',
        peopleAffected: 'Clinical technicians, nursing staff, hospital operations',
        currentLimitations: 'Delayed visibility into recurring fault patterns across wards.',
        possibleAIApplications: ['Fault log clustering', 'Maintenance checklist generation', 'Spare-part demand forecasting'],
        potentialImpact: 'Reduces unexpected equipment downtime and streamlines technician dispatch.',
        prototypeFeasibility: 'High — straightforward CRUD + fault log classification prototype.',
      },
    ],
  };

  const defaultProblems = [
    {
      title: `Manual Coordination Bottlenecks in ${domain}`,
      problemDescription: `Practitioners in ${domain} frequently lose time reconciling unstructured field reports, checklists, and status updates across disconnected tools.`,
      peopleAffected: `${domain} operators, field teams, coordinators, and end beneficiaries`,
      currentLimitations: 'Existing tools either require rigid enterprise setup or rely on ad-hoc messaging apps without searchable structure.',
      possibleAIApplications: ['Structured intake from natural language notes', 'Automated priority triage', 'Exception & bottleneck summarization'],
      potentialImpact: `Reduces administrative friction and improves transparency across ${domain} workflows.`,
      prototypeFeasibility: 'High — ideal for a 4-6 week student full-stack + AI prototype.',
    },
    {
      title: `Decision Support & Risk Visibility in ${domain}`,
      problemDescription: `Early-stage anomalies and resource mismatches in ${domain} often go unnoticed until they cause downstream delays or waste.`,
      peopleAffected: `Small-to-medium ${domain} teams, local administrators, students building pilots`,
      currentLimitations: 'Off-the-shelf analytics require clean historical data pipelines that smaller organizations lack.',
      possibleAIApplications: ['Lightweight anomaly explanation', 'Scenario simulation', 'Actionable checklist generation'],
      potentialImpact: `Enables proactive intervention and better resource allocation in ${domain}.`,
      prototypeFeasibility: 'Medium-High — demonstrable with realistic synthetic or open benchmark datasets.',
    },
    {
      title: `Knowledge Onboarding & Standard Operating Access in ${domain}`,
      problemDescription: `New participants in ${domain} struggle to navigate scattered documentation, safety rules, and best practices in real time.`,
      peopleAffected: `New trainees, operators, campus researchers entering ${domain}`,
      currentLimitations: 'Static PDF manuals are slow to search during active tasks.',
      possibleAIApplications: ['Source-grounded Q&A over verified manuals', 'Step-by-step interactive checklists', 'Role-tailored summaries'],
      potentialImpact: 'Shortens onboarding time and lowers avoidable procedural errors.',
      prototypeFeasibility: 'High — straightforward RAG-style document assistant.',
    },
  ];

  return {
    domain,
    disclaimer:
      'These problem opportunities are AI-synthesized hypotheses for ideation and scoping. Validate them directly with domain stakeholders before building.',
    problems: catalog[domain] || defaultProblems,
  };
}

export function buildInnovationCheckFallback(ideaInput, verifiedSearch) {
  const concepts = verifiedSearch?.concepts || [];
  const papers = verifiedSearch?.papers || [];
  const similarExistingSolutions = [
    ...concepts.map((c) => ({
      name: c.title,
      category: 'Verified Reference Concept (Wikipedia)',
      summary: c.snippet || 'Existing documented concept or solution domain.',
      url: c.url,
    })),
    ...papers.slice(0, 3).map((p) => ({
      name: p.title,
      category: `Verified Literature (${p.source}${p.year ? `, ${p.year}` : ''})`,
      summary: p.abstract ? p.abstract.slice(0, 220) + '...' : 'Academic work retrieved from live index.',
      url: p.url,
    })),
  ];

  if (similarExistingSolutions.length === 0) {
    similarExistingSolutions.push({
      name: 'Live external search returned no direct matches or was offline',
      category: 'Verification Notice',
      summary:
        'External search sources (Wikipedia / OpenAlex / arXiv / CrossRef) did not return verified entries for this query. Try broader keywords or verify manually.',
      url: null,
    });
  }

  return {
    proposedIdeaSummary: ideaInput.title || ideaInput.description.slice(0, 120),
    disclaimer:
      'PRELIMINARY INNOVATION RESEARCH ONLY — This analysis is NOT a formal patentability assessment, freedom-to-operate opinion, or legal clearance. Never assume originality without consulting patent databases (e.g., USPTO, Espacenet, WIPO) and domain literature.',
    similarExistingSolutions,
    sharedFeatures: [
      'Digital workflow orchestration and centralized user dashboard',
      'Automated classification or recommendation over user-supplied inputs',
      'Standard web/mobile accessibility for target end users',
    ],
    differentiatingOpportunities: [
      `Tailor UX and domain constraints specifically to ${ideaInput.targetAudience || 'campus/student pilot constraints'}`,
      'Integrate transparent human-in-the-loop verification and explainable outputs instead of black-box automation',
      'Focus on low-cost, rapid deployment with exportable technical artifacts',
    ],
    suggestedImprovements: [
      'Narrow the initial target persona to one measurable workflow bottleneck',
      'Define concrete evaluation metrics (time saved, accuracy on a test set, usability score) rather than broad claims',
      'Cross-check against Google Patents / Lens.org and recent arXiv preprints using specific technical keywords',
    ],
    researchReferences: [...papers, ...concepts].filter((x) => x.url).slice(0, 6),
  };
}

export function buildArchitectureFallback(idea) {
  const title = idea.projectTitle || idea.title || 'Innovation System';
  return {
    projectTitle: title,
    systemArchitecture: `Modular 3-tier web architecture separating a reactive TypeScript/React client, a hardened Express.js API gateway (handling validation, rate-limiting, auth, and Gemini AI orchestration), and Firebase Firestore for user-scoped persistence.`,
    applicationWorkflow: [
      'User authenticates via Firebase Auth / session token.',
      'Frontend sends validated domain inputs to Express REST API.',
      'Backend enforces rate limits, enriches prompt with verified external search if applicable, and calls Gemini API.',
      'Structured JSON response returns to client for interactive visualization, Mermaid rendering, and Firestore saving.',
    ],
    frontendArchitecture: {
      framework: 'React + TypeScript + Vite',
      styling: 'Tailwind CSS + Framer Motion',
      visualization: 'Three.js / R3F, Recharts, Mermaid.js',
      stateAndServices: 'Context API + typed REST client with bearer token interceptor',
    },
    backendArchitecture: {
      runtime: 'Node.js + Express.js',
      middleware: ['Helmet security headers', 'CORS allowlist', 'Express Rate Limit', 'Zod schema validation', 'JWT/Firebase token verification'],
      services: ['Gemini AI Proxy Service', 'External Research Aggregator', 'Database Persistence Abstraction'],
    },
    databaseSchema: [
      { collection: 'users', fields: ['uid (PK)', 'email', 'name', 'role', 'institution', 'createdAt'] },
      { collection: 'projects', fields: ['id (PK)', 'userId (FK)', 'folder', 'title', 'status', 'progress', 'ideaData', 'architectureData', 'milestones', 'updatedAt'] },
      { collection: 'usageLogs', fields: ['id (PK)', 'userId', 'module', 'action', 'sourceMode', 'timestamp'] },
    ],
    apiDesign: [
      { method: 'POST', path: '/api/ai/ideas', purpose: 'Generate structured project concepts' },
      { method: 'POST', path: '/api/ai/architecture', purpose: 'Synthesize technical blueprint & diagrams' },
      { method: 'GET', path: '/api/projects', purpose: 'List authenticated user projects' },
      { method: 'POST', path: '/api/projects', purpose: 'Persist new project workspace record' },
    ],
    aiModelRequirements: {
      primaryModel: 'Gemini 2.5 Flash (via server-side @google/genai SDK)',
      contextNeeds: 'Structured JSON output mode with deterministic schema validation',
      guardrails: 'Input length limits, prompt injection framing, no fabricated citations',
    },
    requiredDatasets: [
      'Domain-specific validation test cases (20-50 curated scenarios)',
      'Public open-access benchmarks relevant to the chosen industry (never fabricate proprietary metrics)',
    ],
    thirdPartyIntegrations: [
      'Firebase Authentication & Cloud Firestore',
      'OpenAlex / arXiv / CrossRef public academic APIs',
      'Optional PDF parsing via pdf-parse / PDF.js',
    ],
    securityRequirements: [
      'All Gemini & Admin secrets stored strictly in backend environment variables',
      'Owner-scoped Firestore/DB queries preventing cross-user data leakage',
      'Strict file MIME & size validation on PDF uploads',
    ],
    testingStrategy: [
      'Unit & contract tests for backend API validation and auth middleware',
      'Integration tests for database persistence and role-based admin protection',
      'Responsive UI & accessibility smoke tests across desktop and mobile viewports',
    ],
    deploymentStrategy: [
      'Frontend deployed as static bundle on Vercel / Firebase Hosting',
      'Backend deployed as containerized Node.js service on Cloud Run / Render',
      'Environment secrets managed via platform secret manager',
    ],
    mermaidArchitecture: `flowchart LR
  U["Student / Researcher Browser"] -->|"HTTPS + Bearer Token"| FE["React + Vite + R3F Client"]
  FE -->|"REST JSON"| API["Express.js API Gateway"]
  API -->|"Schema Check + Rate Limit"| AUTH["Firebase Auth / JWT Middleware"]
  API -->|"Server-Side Key"| GEM["Gemini API"]
  API -->|"Public Research Queries"| EXT["OpenAlex / arXiv / CrossRef"]
  API -->|"User-Scoped R/W"| DB["Firebase Firestore"]`,
    mermaidWorkflow: `sequenceDiagram
  actor User
  participant UI as React Workspace
  participant API as Express Backend
  participant AI as Gemini API
  participant DB as Firestore
  User->>UI: Submit problem & parameters
  UI->>API: POST /api/ai/ideas
  API->>API: Validate & rate-limit
  API->>AI: Generate structured concept
  AI-->>API: JSON concept payload
  API-->>UI: Validated idea cards
  User->>UI: Save to Workspace
  UI->>API: POST /api/projects
  API->>DB: Persist project document
  DB-->>UI: Saved confirmation`,
  };
}

export function buildPrototypeFallback(idea) {
  const title = idea.projectTitle || idea.title || 'Innovation Prototype';
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 32) || 'idea-prototype';
  return {
    projectTitle: title,
    disclaimer:
      'Starter code and commands below are generated templates for rapid prototyping. They have NOT been executed or verified in your local runtime until you install dependencies and run tests yourself.',
    folderStructure: `${slug}/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/api.ts
│   │   └── App.tsx
│   └── package.json
├── backend/
│   ├── src/
│   │   ├── routes/
│   │   ├── services/gemini.js
│   │   └── server.js
│   └── package.json
├── .env.example
└── README.md`,
    requiredFiles: [
      { path: 'backend/src/server.js', purpose: 'Express server entry point with CORS, rate limiting, and API routes' },
      { path: 'backend/src/services/gemini.js', purpose: 'Server-side Gemini SDK wrapper keeping API keys private' },
      { path: 'frontend/src/services/api.ts', purpose: 'Typed fetch client with auth headers and error handling' },
      { path: 'frontend/src/App.tsx', purpose: 'Main dashboard & interactive workflow container' },
    ],
    installationInstructions: [
      'mkdir ' + slug + ' && cd ' + slug,
      'cd backend && npm init -y && npm install express cors dotenv helmet express-rate-limit @google/genai zod',
      'cd ../frontend && npm create vite@latest . -- --template react-ts && npm install lucide-react',
      'Copy .env.example to .env and add your GEMINI_API_KEY',
    ],
    developmentMilestones: [
      { milestone: 'M1: Skeleton & Health Check', deliverables: 'Express /api/health endpoint + Vite React shell running locally' },
      { milestone: 'M2: Core AI Endpoint', deliverables: 'Zod-validated POST endpoint calling Gemini API cleanly' },
      { milestone: 'M3: Persistence & Polish', deliverables: 'Firestore save/load + responsive UI + error boundaries' },
    ],
    sampleApiContracts: [
      {
        endpoint: 'POST /api/prototype/analyze',
        requestExample: '{\n  "inputText": "Sample domain scenario",\n  "mode": "standard"\n}',
        responseExample: '{\n  "ok": true,\n  "summary": "Structured analysis result",\n  "nextActions": ["Step 1", "Step 2"]\n}',
      },
    ],
    starterCode: [
      {
        title: 'Backend Express + Gemini Starter (backend/src/server.js)',
        language: 'javascript',
        code: `import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();
const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '1mb' }));

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

app.post('/api/analyze', async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt || typeof prompt !== 'string') {
      return res.status(400).json({ error: 'Valid prompt string required' });
    }
    const result = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    res.json({ output: result.text });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(5000, () => console.log('Prototype API listening on port 5000'));`,
      },
      {
        title: 'Frontend API Client (frontend/src/services/api.ts)',
        language: 'typescript',
        code: `const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

export async function analyzeScenario(prompt: string) {
  const res = await fetch(\`\${API_BASE}/analyze\`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Request failed');
  }
  return res.json();
}`,
      },
    ],
    testingInstructions: [
      'Start backend: cd backend && node src/server.js',
      'Verify health endpoint: curl http://localhost:5000/api/health',
      'Start frontend: cd frontend && npm run dev',
      'Run production build check: cd frontend && npm run build',
    ],
    deploymentGuide: [
      'Push repository to GitHub (ensure .env is in .gitignore).',
      'Deploy backend to Render/Cloud Run with GEMINI_API_KEY set in platform secrets.',
      'Deploy frontend to Vercel/Firebase Hosting with VITE_API_BASE_URL pointing to backend URL.',
    ],
  };
}

export function buildComparisonFallback(ideas) {
  const categories = [
    'Innovation potential',
    'Problem importance',
    'Technical feasibility',
    'Estimated development effort',
    'AI involvement',
    'Prototype feasibility',
    'Potential real-world impact',
  ];

  const evaluations = ideas.map((idea, idx) => {
    const title = idea.projectTitle || idea.title || `Concept ${idx + 1}`;
    const scores = {
      'Innovation potential': { tier: idx === 0 ? 'High' : 'Moderate-High', explanation: 'Introduces structured domain orchestration beyond generic chat wrappers.' },
      'Problem importance': { tier: 'High', explanation: 'Targets a recurring operational bottleneck with identifiable affected users.' },
      'Technical feasibility': { tier: 'High', explanation: 'Buildable using standard web APIs, React, Express, and server-side Gemini.' },
      'Estimated development effort': { tier: idx === 2 ? 'High Effort' : 'Moderate Effort', explanation: 'Core MVP achievable in 4-6 weeks; advanced integrations add scope.' },
      'AI involvement': { tier: 'High', explanation: 'Uses structured LLM synthesis, extraction, and context-aware guidance.' },
      'Prototype feasibility': { tier: 'High', explanation: 'Demonstrable live via web workspace and sample user scenarios.' },
      'Potential real-world impact': { tier: 'Moderate-High', explanation: 'Meaningful value when validated with pilot users in the target domain.' },
    };
    return {
      ideaId: idea.id || `idea_${idx + 1}`,
      title,
      scores,
      overallRecommendation: `${title} offers a balanced trade-off between rapid prototype delivery and practical domain usefulness.`,
    };
  });

  return {
    disclaimer:
      'Qualitative Rubric Note: These ratings (High / Moderate-High / Moderate) are structured comparative judgments for team decision-making — NOT empirical or scientific measurements.',
    categories,
    evaluations,
    summaryRecommendation:
      'Select the concept with the strongest alignment between Prototype Feasibility and Problem Importance for your initial MVP sprint.',
  };
}
