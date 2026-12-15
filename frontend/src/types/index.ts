export interface User {
  uid: string;
  email: string;
  name: string;
  role: 'student' | 'admin';
  institution?: string;
  department?: string;
  disabled?: boolean;
  createdAt?: string;
  lastLoginAt?: string;
}

export interface RoadmapPhase {
  phase: string;
  duration: string;
  tasks: string[];
}

export interface IdeaConcept {
  id: string;
  projectTitle: string;
  tagline: string;
  problemStatement: string;
  existingProblemAnalysis: string;
  proposedSolution: string;
  innovationAndUSP: string;
  targetUsers: string[];
  keyFeatures: string[];
  aiTechnologiesInvolved: string[];
  suggestedTechnologyStack: {
    frontend: string[];
    backend: string[];
    database: string[];
    ai: string[];
  };
  implementationRoadmap: RoadmapPhase[];
  estimatedComplexity: string;
  prototypeDemonstrationPlan: string;
  potentialLimitations: string[];
}

export interface DiscoveredProblem {
  title: string;
  problemDescription: string;
  peopleAffected: string;
  currentLimitations: string;
  possibleAIApplications: string[];
  potentialImpact: string;
  prototypeFeasibility: string;
}

export interface ResearchReference {
  title: string;
  authors?: string[];
  year?: number | null;
  doi?: string | null;
  url?: string | null;
  abstract?: string;
  source: string;
  verified?: boolean;
}

export interface InnovationCheckResult {
  proposedIdeaSummary: string;
  disclaimer: string;
  similarExistingSolutions: Array<{
    name: string;
    category: string;
    summary: string;
    url: string | null;
  }>;
  sharedFeatures: string[];
  differentiatingOpportunities: string[];
  suggestedImprovements: string[];
  researchReferences: ResearchReference[];
  verifiedSearchMeta?: {
    verifiedSourcesAvailable: boolean;
    errors: string[];
  };
  sourceMode?: string;
  warning?: string | null;
}

export interface ArchitectureBlueprint {
  projectTitle: string;
  systemArchitecture: string;
  applicationWorkflow: string[];
  frontendArchitecture: {
    framework: string;
    styling: string;
    visualization: string;
    stateAndServices: string;
  };
  backendArchitecture: {
    runtime: string;
    middleware: string[];
    services: string[];
  };
  databaseSchema: Array<{ collection: string; fields: string[] }>;
  apiDesign: Array<{ method: string; path: string; purpose: string }>;
  aiModelRequirements: {
    primaryModel: string;
    contextNeeds: string;
    guardrails: string;
  };
  requiredDatasets: string[];
  thirdPartyIntegrations: string[];
  securityRequirements: string[];
  testingStrategy: string[];
  deploymentStrategy: string[];
  mermaidArchitecture: string;
  mermaidWorkflow: string;
  sourceMode?: string;
  warning?: string | null;
}

export interface PrototypePlan {
  projectTitle: string;
  disclaimer: string;
  folderStructure: string;
  requiredFiles: Array<{ path: string; purpose: string }>;
  installationInstructions: string[];
  developmentMilestones: Array<{ milestone: string; deliverables: string }>;
  sampleApiContracts: Array<{
    endpoint: string;
    requestExample: string;
    responseExample: string;
  }>;
  starterCode: Array<{ title: string; language: string; code: string }>;
  testingInstructions: string[];
  deploymentGuide: string[];
  sourceMode?: string;
  warning?: string | null;
}

export interface ComparisonReport {
  disclaimer: string;
  categories: string[];
  evaluations: Array<{
    ideaId: string;
    title: string;
    scores: Record<string, { tier: string; explanation: string }>;
    overallRecommendation: string;
  }>;
  summaryRecommendation: string;
  sourceMode?: string;
  warning?: string | null;
}

export interface PdfAnalysisResult {
  filename: string;
  pageCount: number;
  summary: string;
  researchObjectives: string[];
  methodologies: string[];
  possibleResearchGaps: string[];
  keyTakeaways: string[];
  sourceMode?: string;
  warning?: string | null;
}

export interface ProjectMilestone {
  id: string;
  title: string;
  done: boolean;
  dueDate?: string;
}

export interface SavedProject {
  id: string;
  userId: string;
  folder: string;
  title: string;
  tagline: string;
  domain: string;
  status: 'Ideation' | 'Research' | 'Architecture' | 'Prototyping' | 'Completed';
  progress: number;
  flagged?: boolean;
  moderationNote?: string;
  ideaData?: IdeaConcept | null;
  architectureData?: ArchitectureBlueprint | null;
  prototypeData?: PrototypePlan | null;
  innovationCheckData?: InnovationCheckResult | null;
  milestones: ProjectMilestone[];
  researchNotes: string;
  references: ResearchReference[];
  createdAt: string;
  updatedAt: string;
}
