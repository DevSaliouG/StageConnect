import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

import Layout, { PublicLayout } from './components/layout/Layout';
import LoadingSpinner from './components/common/LoadingSpinner';

import HomePage from './pages/public/HomePage';
import LoginPage from './pages/public/LoginPage';
import RegisterPage from './pages/public/RegisterPage';
import JobsPage from './pages/public/JobsPage';
import JobDetailPage from './pages/public/JobDetailPage';

import CandidatDashboard from './pages/candidat/CandidatDashboard';
import CandidatProfile from './pages/candidat/CandidatProfile';
import CandidatApplications from './pages/candidat/CandidatApplications';
import ApplicationDetail from './pages/candidat/ApplicationDetail';

import EntrepriseDashboard from './pages/entreprise/EntrepriseDashboard';
import EntrepriseProfile from './pages/entreprise/EntrepriseProfile';
import EntrepriseJobs from './pages/entreprise/EntrepriseJobs';
import JobForm from './pages/entreprise/JobForm';
import EntrepriseApplications from './pages/entreprise/EntrepriseApplications';
import ApplicationReview from './pages/entreprise/ApplicationReview';

import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminCompanies from './pages/admin/AdminCompanies';
import AdminJobs from './pages/admin/AdminJobs';
import AdminApplications from './pages/admin/AdminApplications';

interface ProtectedRouteProps {
  children: React.ReactNode;
  role?: string;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, role }) => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) return <LoadingSpinner />;
  if (!isAuthenticated) return <Navigate to="/connexion" replace />;
  if (role && user?.role !== role) return <Navigate to="/" replace />;

  return <>{children}</>;
};

const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Public routes */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/connexion" element={<LoginPage />} />
        <Route path="/inscription" element={<RegisterPage />} />
        <Route path="/offres" element={<JobsPage />} />
        <Route path="/offres/:id" element={<JobDetailPage />} />
      </Route>

      {/* Candidat routes */}
      <Route element={<Layout />}>
        <Route path="/candidat" element={<ProtectedRoute role="candidat"><CandidatDashboard /></ProtectedRoute>} />
        <Route path="/candidat/profil" element={<ProtectedRoute role="candidat"><CandidatProfile /></ProtectedRoute>} />
        <Route path="/candidat/candidatures" element={<ProtectedRoute role="candidat"><CandidatApplications /></ProtectedRoute>} />
        <Route path="/candidat/candidatures/:id" element={<ProtectedRoute role="candidat"><ApplicationDetail /></ProtectedRoute>} />
      </Route>

      {/* Entreprise routes */}
      <Route element={<Layout />}>
        <Route path="/entreprise" element={<ProtectedRoute role="entreprise"><EntrepriseDashboard /></ProtectedRoute>} />
        <Route path="/entreprise/profil" element={<ProtectedRoute role="entreprise"><EntrepriseProfile /></ProtectedRoute>} />
        <Route path="/entreprise/offres" element={<ProtectedRoute role="entreprise"><EntrepriseJobs /></ProtectedRoute>} />
        <Route path="/entreprise/offres/nouvelle" element={<ProtectedRoute role="entreprise"><JobForm /></ProtectedRoute>} />
        <Route path="/entreprise/offres/:id/modifier" element={<ProtectedRoute role="entreprise"><JobForm /></ProtectedRoute>} />
        <Route path="/entreprise/candidatures" element={<ProtectedRoute role="entreprise"><EntrepriseApplications /></ProtectedRoute>} />
        <Route path="/entreprise/candidatures/:id" element={<ProtectedRoute role="entreprise"><ApplicationReview /></ProtectedRoute>} />
      </Route>

      {/* Admin routes */}
      <Route element={<Layout />}>
        <Route path="/admin" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/utilisateurs" element={<ProtectedRoute role="admin"><AdminUsers /></ProtectedRoute>} />
        <Route path="/admin/entreprises" element={<ProtectedRoute role="admin"><AdminCompanies /></ProtectedRoute>} />
        <Route path="/admin/offres" element={<ProtectedRoute role="admin"><AdminJobs /></ProtectedRoute>} />
        <Route path="/admin/candidatures" element={<ProtectedRoute role="admin"><AdminApplications /></ProtectedRoute>} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

const App: React.FC = () => {
  return (
    <Router>
      <AuthProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: { borderRadius: '12px', padding: '12px 16px', fontSize: '14px' },
          }}
        />
        <AppRoutes />
      </AuthProvider>
    </Router>
  );
};

export default App;
