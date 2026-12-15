# IDEA FORGE AI — System Architecture

## Security & Integrity Boundaries

1. **API Key Isolation**: `GEMINI_API_KEY` and Firebase Admin credentials live strictly in backend environment variables (`backend/src/config/env.js`). Zero secrets are exposed in `frontend/`.
2. **Input Validation & Rate Limiting**: Zod schemas validate request payloads across auth, AI generation, research synthesis, and project CRUD. Express rate limiters guard `/api` and `/api/ai`.
3. **Private Project Isolation**: Project routes (`GET/PATCH/DELETE /api/projects/:id`) verify `project.userId === req.user.uid`.
4. **Role-Based Admin Protection**: `/api/admin/*` routes enforce both `requireAuth` and `requireAdmin` (`role === 'admin'`).
5. **Research Integrity**:
   - External literature searches hit live OpenAlex, arXiv, and CrossRef APIs.
   - Innovation Check queries Wikipedia + academic indices and clearly states that results are preliminary innovation research, not formal patentability assessments.
   - When `GEMINI_API_KEY` is absent, responses are transparently badged as Local Synthesizer outputs rather than live LLM outputs.
