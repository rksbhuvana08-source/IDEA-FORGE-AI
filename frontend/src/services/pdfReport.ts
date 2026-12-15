import jsPDF from 'jspdf';
import { SavedProject } from '../types';

export function exportProjectReportPDF(project: SavedProject, authorName?: string) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 52;
  const maxWidth = pageWidth - margin * 2;
  let y = 70;

  const addFooter = (pageNum: number) => {
    doc.setFontSize(8.5);
    doc.setTextColor(120, 130, 150);
    doc.text(
      `IDEA FORGE AI • Innovation Report — ${project.title.slice(0, 48)}`,
      margin,
      pageHeight - 28
    );
    doc.text(`Page ${pageNum}`, pageWidth - margin - 35, pageHeight - 28);
  };

  // ---------------- COVER PAGE ----------------
  doc.setFillColor(7, 13, 31);
  doc.rect(0, 0, pageWidth, pageHeight, 'F');

  doc.setFillColor(34, 211, 238);
  doc.rect(margin, 90, 72, 4, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(34, 211, 238);
  doc.text('IDEA FORGE AI • INNOVATION DOSSIER', margin, 120);

  doc.setFontSize(28);
  doc.setTextColor(248, 250, 252);
  const titleLines = doc.splitTextToSize(project.title, maxWidth);
  doc.text(titleLines, margin, 175);

  let coverY = 175 + titleLines.length * 34 + 14;
  if (project.tagline) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(13);
    doc.setTextColor(148, 163, 184);
    const tagLines = doc.splitTextToSize(project.tagline, maxWidth);
    doc.text(tagLines, margin, coverY);
    coverY += tagLines.length * 18 + 20;
  }

  // Metadata Box
  doc.setDrawColor(56, 189, 248);
  doc.setFillColor(15, 23, 42);
  doc.roundedRect(margin, pageHeight - 230, maxWidth, 125, 8, 8, 'FD');

  doc.setFontSize(10.5);
  doc.setTextColor(203, 213, 225);
  doc.text(`Prepared By : ${authorName || 'Student Innovator'}`, margin + 20, pageHeight - 198);
  doc.text(`Domain      : ${project.domain || 'General Innovation'}`, margin + 20, pageHeight - 176);
  doc.text(`Status      : ${project.status} (${project.progress}% Complete)`, margin + 20, pageHeight - 154);
  doc.text(`Generated   : ${new Date().toLocaleDateString()}`, margin + 20, pageHeight - 132);

  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text(
    'Note: AI-assisted technical plans and preliminary comparisons should be independently validated.',
    margin,
    pageHeight - 55
  );

  // ---------------- CONTENT PAGES ----------------
  let pageCount = 1;
  const startNewPage = () => {
    doc.addPage();
    pageCount += 1;
    doc.setFillColor(255, 255, 255);
    doc.rect(0, 0, pageWidth, pageHeight, 'F');
    y = 60;
    addFooter(pageCount);
  };

  startNewPage();

  const ensureSpace = (needed = 60) => {
    if (y + needed > pageHeight - 55) {
      startNewPage();
    }
  };

  const addSection = (heading: string, body: string | string[]) => {
    ensureSpace(70);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(14, 116, 144);
    doc.text(heading.toUpperCase(), margin, y);
    y += 6;
    doc.setDrawColor(203, 213, 225);
    doc.line(margin, y, pageWidth - margin, y);
    y += 16;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10.5);
    doc.setTextColor(30, 41, 59);

    const items = Array.isArray(body) ? body : [body];
    for (const item of items) {
      if (!item) continue;
      const prefix = Array.isArray(body) ? '• ' : '';
      const lines = doc.splitTextToSize(`${prefix}${item}`, maxWidth);
      for (const line of lines) {
        ensureSpace(20);
        doc.text(line, margin, y);
        y += 14.5;
      }
      y += 4;
    }
    y += 10;
  };

  const idea = project.ideaData;
  const arch = project.architectureData;
  const check = project.innovationCheckData;

  addSection(
    '1. Abstract',
    idea?.proposedSolution ||
      project.tagline ||
      `Project dossier for ${project.title} in the ${project.domain} domain.`
  );

  addSection(
    '2. Problem Statement & Existing Analysis',
    [
      idea?.problemStatement || 'Problem statement not yet documented.',
      idea?.existingProblemAnalysis || '',
    ].filter(Boolean)
  );

  addSection(
    '3. Proposed Solution',
    idea?.proposedSolution || 'Proposed solution pending detailed design.'
  );

  addSection(
    '4. Innovation & Unique Selling Proposition (USP)',
    [
      idea?.innovationAndUSP || 'USP pending analysis.',
      ...(idea?.keyFeatures ? idea.keyFeatures.map((f) => `Key Feature: ${f}`) : []),
    ]
  );

  if (check) {
    addSection('5. Existing Solution Comparison (Preliminary Research)', [
      check.disclaimer,
      ...(check.similarExistingSolutions || []).map(
        (s) => `${s.name} (${s.category}): ${s.summary}`
      ),
      ...(check.differentiatingOpportunities || []).map((d) => `Differentiator: ${d}`),
    ]);
  } else {
    addSection(
      '5. Existing Solution Comparison',
      'No Innovation Check comparison attached yet. Run Innovation Check inside IDEA FORGE AI to attach verified references.'
    );
  }

  addSection(
    '6. Technical Architecture',
    arch?.systemArchitecture ||
      'Generate a blueprint in Project Architect to populate full system architecture details.'
  );

  const stack = idea?.suggestedTechnologyStack;
  addSection(
    '7. Technology Stack',
    stack
      ? [
          `Frontend: ${(stack.frontend || []).join(', ')}`,
          `Backend: ${(stack.backend || []).join(', ')}`,
          `Database: ${(stack.database || []).join(', ')}`,
          `AI Layer: ${(stack.ai || []).join(', ')}`,
        ]
      : ['Technology stack pending specification.']
  );

  addSection(
    '8. Application Workflow',
    arch?.applicationWorkflow?.length
      ? arch.applicationWorkflow
      : ['1. User submits input via React client', '2. Backend validates & invokes AI service', '3. Results stored in Firestore workspace']
  );

  const roadmapLines =
    idea?.implementationRoadmap?.map(
      (r) => `${r.phase} (${r.duration}): ${(r.tasks || []).join('; ')}`
    ) ||
    project.milestones?.map((m) => `${m.done ? '[Done]' : '[Pending]'} ${m.title}`) ||
    ['Implementation roadmap pending.'];
  addSection('9. Implementation Roadmap', roadmapLines);

  addSection(
    '10. Expected Outcomes & Prototype Plan',
    [
      idea?.prototypeDemonstrationPlan || 'Live functional prototype demonstration.',
      ...(idea?.potentialLimitations || []).map((l) => `Limitation / Risk: ${l}`),
    ]
  );

  const refs = [
    ...(project.references || []),
    ...(check?.researchReferences || []),
  ];
  addSection(
    '11. References',
    refs.length
      ? refs.map(
          (r) =>
            `${r.title}${r.year ? ` (${r.year})` : ''} — ${r.source}${r.url ? ` [${r.url}]` : ''}`
        )
      : ['No external references attached. Use Research Assistant to link verified academic sources.']
  );

  const safeFile = project.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40) || 'innovation-report';
  doc.save(`${safeFile}-idea-forge-report.pdf`);
}
