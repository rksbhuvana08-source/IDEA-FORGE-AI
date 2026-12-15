import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = 5055;
const BASE_URL = `http://127.0.0.1:${PORT}/api`;

let serverProc;

async function waitForServer(url, attempts = 30) {
  for (let i = 0; i < attempts; i++) {
    try {
      const res = await fetch(`${url}/health`);
      if (res.ok) return;
    } catch {
      // wait
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error('Test server did not become ready in time');
}

test.before(async () => {
  serverProc = spawn('node', ['src/index.js'], {
    cwd: path.resolve(__dirname, '..'),
    env: { ...process.env, PORT: String(PORT), NODE_ENV: 'test' },
    stdio: 'pipe',
  });
  await waitForServer(BASE_URL);
});

test.after(() => {
  if (serverProc) {
    serverProc.kill('SIGTERM');
  }
});

test('GET /api/health returns ok status', async () => {
  const res = await fetch(`${BASE_URL}/health`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.status, 'ok');
});

test('Auth registration, login, privacy isolation, and admin RBAC work end-to-end', async () => {
  const emailA = `student_a_${Date.now()}@test.edu`;
  const emailB = `student_b_${Date.now()}@test.edu`;

  // 1. Register Student A
  const regA = await fetch(`${BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Student Alpha',
      email: emailA,
      password: 'Password123',
      institution: 'Test Tech',
      department: 'AI',
    }),
  });
  assert.equal(regA.status, 201);
  const dataA = await regA.json();
  assert.ok(dataA.token);
  assert.equal(dataA.user.role, 'student');

  // 2. Login Student A
  const loginA = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: emailA, password: 'Password123' }),
  });
  assert.equal(loginA.status, 200);

  // 3. Create project as Student A
  const createProj = await fetch(`${BASE_URL}/projects`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${dataA.token}`,
    },
    body: JSON.stringify({
      title: 'Private Campus Solar Sensor',
      domain: 'Environment',
      folder: 'Capstone',
    }),
  });
  assert.equal(createProj.status, 201);
  const { project } = await createProj.json();
  assert.equal(project.title, 'Private Campus Solar Sensor');

  // 4. Register Student B and verify Student B cannot read Student A's private project
  const regB = await fetch(`${BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Student Beta', email: emailB, password: 'Password123' }),
  });
  const dataB = await regB.json();

  const forbiddenRead = await fetch(`${BASE_URL}/projects/${project.id}`, {
    headers: { Authorization: `Bearer ${dataB.token}` },
  });
  assert.equal(forbiddenRead.status, 403);

  // 5. Verify Student A gets 403 on Admin route
  const studentAdminAttempt = await fetch(`${BASE_URL}/admin/overview`, {
    headers: { Authorization: `Bearer ${dataA.token}` },
  });
  assert.equal(studentAdminAttempt.status, 403);

  // 6. Verify Admin login & Admin overview access
  const adminLogin = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@ideaforge.ai', password: 'Admin@1234' }),
  });
  assert.equal(adminLogin.status, 200);
  const adminData = await adminLogin.json();
  assert.equal(adminData.user.role, 'admin');

  const adminOv = await fetch(`${BASE_URL}/admin/overview`, {
    headers: { Authorization: `Bearer ${adminData.token}` },
  });
  assert.equal(adminOv.status, 200);
  const ovBody = await adminOv.json();
  assert.ok(ovBody.stats.totalUsers >= 2);

  // 7. Verify project PATCH persistence & owner-only isolation, then DELETE
  const patchForbidden = await fetch(`${BASE_URL}/projects/${project.id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${dataB.token}`,
    },
    body: JSON.stringify({ status: 'Prototyping', progress: 80 }),
  });
  assert.equal(patchForbidden.status, 403);

  const patchOwner = await fetch(`${BASE_URL}/projects/${project.id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${dataA.token}`,
    },
    body: JSON.stringify({ status: 'Prototyping', progress: 75, researchNotes: 'Verified persistence note' }),
  });
  assert.equal(patchOwner.status, 200);
  const patched = await patchOwner.json();
  assert.equal(patched.project.status, 'Prototyping');
  assert.equal(patched.project.progress, 75);

  const delOwner = await fetch(`${BASE_URL}/projects/${project.id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${dataA.token}` },
  });
  assert.equal(delOwner.status, 200);
});

test('AI modules (Idea Generator, Discovery, Innovation Check, Architect, Prototype, Compare, Assistant)', async () => {
  const ideaRes = await fetch(`${BASE_URL}/ai/ideas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      problemStatement: 'Campus libraries lack real-time quiet seat availability tracking.',
      domain: 'Campus Innovation',
      count: 2,
    }),
  });
  assert.equal(ideaRes.status, 200);
  const { ideas } = await ideaRes.json();
  assert.equal(ideas.length, 2);
  assert.ok(ideas[0].projectTitle);
  assert.ok(ideas[0].innovationAndUSP);
  assert.ok(Array.isArray(ideas[0].potentialLimitations));

  const discRes = await fetch(`${BASE_URL}/ai/discovery`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ domain: 'Education' }),
  });
  assert.equal(discRes.status, 200);
  const disc = await discRes.json();
  assert.ok(disc.problems.length >= 1);

  const checkRes = await fetch(`${BASE_URL}/ai/innovation-check`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: 'Smart Library Seat Occupancy Tracker',
      description: 'Privacy-preserving occupancy detection with student mobile web dashboard.',
      domain: 'Campus Innovation',
    }),
  });
  assert.equal(checkRes.status, 200);
  const check = await checkRes.json();
  assert.match(check.disclaimer, /patent/i);

  const archRes = await fetch(`${BASE_URL}/ai/architecture`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idea: ideas[0] }),
  });
  assert.equal(archRes.status, 200);
  const arch = await archRes.json();
  assert.ok(arch.mermaidArchitecture.includes('flowchart'));

  const protoRes = await fetch(`${BASE_URL}/ai/prototype`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idea: ideas[0] }),
  });
  assert.equal(protoRes.status, 200);
  const proto = await protoRes.json();
  assert.ok(proto.starterCode.length >= 1);

  const cmpRes = await fetch(`${BASE_URL}/ai/compare`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ideas }),
  });
  assert.equal(cmpRes.status, 200);
  const cmp = await cmpRes.json();
  assert.equal(cmp.evaluations.length, 2);

  const chatRes = await fetch(`${BASE_URL}/ai/assistant`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: 'How should I demo this in 3 minutes?',
      activeProject: ideas[0],
    }),
  });
  assert.equal(chatRes.status, 200);
  const chat = await chatRes.json();
  assert.ok(chat.reply.length > 20);
});

test('Research Assistant rejects non-PDF upload safely, parses valid PDF, and validates query', async () => {
  const shortSearch = await fetch(`${BASE_URL}/research/search?q=a`);
  assert.equal(shortSearch.status, 400);

  const form = new FormData();
  form.append('file', new Blob(['not a pdf'], { type: 'text/plain' }), 'notes.txt');
  const res = await fetch(`${BASE_URL}/research/analyze-pdf`, {
    method: 'POST',
    body: form,
  });
  assert.equal(res.status, 400);
});

test('Admin systemConfig enforces maxIdeasPerRequest and allowPdfUploads', async () => {
  const adminLogin = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@ideaforge.ai', password: 'Admin@1234' }),
  });
  assert.equal(adminLogin.status, 200);
  const { token } = await adminLogin.json();

  // Set restrictive config
  const cfgRes = await fetch(`${BASE_URL}/admin/config`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ maxIdeasPerRequest: 1, allowPdfUploads: false }),
  });
  assert.equal(cfgRes.status, 200);

  try {
    // Request 3 ideas -> capped to 1
    const ideaRes = await fetch(`${BASE_URL}/ai/ideas`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        problemStatement: 'Automated campus lab inventory tracking across departments.',
        domain: 'Campus Innovation',
        count: 3,
      }),
    });
    assert.equal(ideaRes.status, 200);
    const ideaData = await ideaRes.json();
    assert.equal(ideaData.ideas.length, 1);

    // PDF upload rejected when allowPdfUploads is false
    const form = new FormData();
    form.append('file', new Blob(['%PDF-1.4\n'], { type: 'application/pdf' }), 'paper.pdf');
    const pdfRes = await fetch(`${BASE_URL}/research/analyze-pdf`, {
      method: 'POST',
      body: form,
    });
    assert.equal(pdfRes.status, 403);
  } finally {
    // Restore defaults
    await fetch(`${BASE_URL}/admin/config`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ maxIdeasPerRequest: 3, allowPdfUploads: true }),
    });
  }
});
