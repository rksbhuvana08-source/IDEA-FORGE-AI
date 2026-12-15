import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { AppLayout } from './layouts/AppLayout';
import { LandingPage } from './pages/LandingPage';
import { ProblemDiscoveryPage } from './pages/ProblemDiscoveryPage';
import { IdeaGeneratorPage } from './pages/IdeaGeneratorPage';
import { InnovationCheckPage } from './pages/InnovationCheckPage';
import { ProjectArchitectPage } from './pages/ProjectArchitectPage';
import { PrototypeBuilderPage } from './pages/PrototypeBuilderPage';
import { ResearchAssistantPage } from './pages/ResearchAssistantPage';
import { ComparisonLabPage } from './pages/ComparisonLabPage';
import { WorkspacePage } from './pages/WorkspacePage';
import { AuthPage } from './pages/AuthPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <AppLayout>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/discover" element={<ProblemDiscoveryPage />} />
            <Route path="/generator" element={<IdeaGeneratorPage />} />
            <Route path="/innovation-check" element={<InnovationCheckPage />} />
            <Route path="/architect" element={<ProjectArchitectPage />} />
            <Route path="/prototype" element={<PrototypeBuilderPage />} />
            <Route path="/research" element={<ResearchAssistantPage />} />
            <Route path="/compare" element={<ComparisonLabPage />} />
            <Route path="/workspace" element={<WorkspacePage />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppLayout>
      </AppProvider>
    </BrowserRouter>
  );
}
