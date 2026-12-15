# IDEA FORGE AI — REST API Reference

Base URL: `http://localhost:5001/api`

## Health
- `GET /health` — Server status, Gemini connection state, database persistence mode.

## Authentication (`/api/auth`)
- `POST /register` — Create student account (`name`, `email`, `password`, `institution`, `department`).
- `POST /login` — Authenticate and receive Bearer JWT token.
- `POST /firebase-sync` — Sync Firebase ID token user profile (`Authorization: Bearer <idToken>`).
- `GET /me` — Return authenticated user profile & runtime capabilities.

## AI Innovation Modules (`/api/ai`)
- `POST /ideas` — Generate 1–3 structured 14-point project concepts.
- `POST /discovery` — Generate industry problem opportunities.
- `POST /innovation-check` — Query Wikipedia + academic indices and analyze differentiation (preliminary research only).
- `POST /architecture` — Synthesize technical blueprint + Mermaid diagrams.
- `POST /prototype` — Generate folder structure, API contracts, milestones, and starter code.
- `POST /compare` — Compare 2–3 ideas qualitatively across 7 criteria.
- `POST /assistant` — Context-aware NOVA assistant chat endpoint.

## Research Assistant (`/api/research`)
- `GET /search?q=...` — Live search across OpenAlex, arXiv, and CrossRef.
- `POST /analyze-pdf` — Multipart PDF upload (max 10MB) extracting objectives, methodologies, and research gaps.
- `POST /synthesize` — Cross-paper gap synthesis over verified papers.

## Workspace (`/api/projects`) [Auth Required]
- `GET /` — List projects owned by current user.
- `POST /` — Create saved project.
- `GET /:id` — Fetch single project (owner or admin only).
- `PATCH /:id` — Update project fields, milestones, or notes (owner only).
- `DELETE /:id` — Delete project (owner only).

## Admin Console (`/api/admin`) [Admin Role Required]
- `GET /overview` — Usage analytics, stats, and system config.
- `GET /users` / `PATCH /users/:uid` — Manage accounts and roles.
- `GET /projects` / `PATCH /projects/:id/moderate` — Moderate projects.
- `PATCH /config` — Update platform configuration.
- `POST /gemini-key` — Verify and activate backend `GEMINI_API_KEY`.
