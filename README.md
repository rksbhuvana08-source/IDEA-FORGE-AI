# IDEA FORGE AI

**Tagline:** *From Imagination to Innovation.*

IDEA FORGE AI is a full-stack, 3D glassmorphic AI-powered invention and innovation ecosystem built for college students, researchers, and aspiring entrepreneurs.

**Pipeline:** `DISCOVER → THINK → RESEARCH → INNOVATE → DESIGN → BUILD`

## Core Modules

1. **Cinematic 3D Landing Experience** — Interactive Three.js / React Three Fiber innovation core, neural particle field, mouse-responsive lighting, and glassmorphic OS layout.
2. **Problem Discovery Engine** — Industry-targeted problem scanning across 10+ domains (Education, Healthcare, Agriculture, Smart Cities, Cybersecurity, Accessibility, etc.) without fabricated statistics.
3. **AI Idea Generator** — Generates 1–3 structured 14-point project concepts tailored to problem statement, audience, stack, budget, timeline, and difficulty.
4. **Innovation Check Engine** — Queries live external sources (Wikipedia, OpenAlex, arXiv, CrossRef) and compares shared vs. differentiating features with explicit preliminary-research disclaimers (never claiming patentability).
5. **AI Project Architect** — Synthesizes 12-section technical blueprints plus interactive Mermaid.js architecture and sequence diagrams.
6. **AI Prototype Builder** — Produces folder structures, installation steps, API contracts, milestones, and copyable starter code.
7. **AI Research Assistant** — Live search across OpenAlex, arXiv, and CrossRef, PDF paper upload & objective/methodology/gap extraction (`pdf-parse`), and cross-paper synthesis without inventing citations.
8. **Idea Comparison Lab** — Side-by-side qualitative evaluation of up to 3 concepts across 7 dimensions.
9. **Innovation Workspace & PDF Report Generator** — Persistent project folders, milestone tracking, research notes, and 11-section formatted PDF dossier export (`jsPDF`).
10. **NOVA Floating 3D AI Assistant** — Context-aware conversational companion with Web Speech API voice input and text-to-speech playback.
11. **Firebase / JWT Authentication & Admin Console** — Role-based access control, user management, usage analytics, project moderation, and system configuration.

## Project Structure

```
├── frontend/               # React + TypeScript + Vite + Tailwind + R3F + Framer Motion
├── backend/                # Node.js + Express.js + @google/genai + Firebase Admin + Research APIs
├── public/                 # Static public assets
├── assets/                 # Visual & media assets
├── docs/                   # Architecture & engineering documentation
├── .env.example            # Environment variable template
└── README.md
```

## Setup & Running Locally

1. **Configure Environment Variables**
   ```bash
   cp .env.example .env
   ```
   - Add `GEMINI_API_KEY` in `.env` for live Gemini AI generation (never put it in `VITE_*` variables).
   - Optionally configure Firebase Admin + `VITE_FIREBASE_*` keys for cloud Firebase Auth & Firestore. When omitted, the backend runs cleanly with local persistent storage (`backend/data/store.json`) and signed JWT sessions.

2. **Install Dependencies**
   ```bash
   npm install --prefix backend
   npm install --prefix frontend
   ```

3. **Start Backend & Frontend**
   ```bash
   npm run dev --prefix backend
   npm run dev --prefix frontend
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5001`
