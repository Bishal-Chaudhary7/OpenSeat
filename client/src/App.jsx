import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import SiteLayout from './components/SiteLayout';
import ProtectedRoute from './components/ProtectedRoute';

import Home from './pages/Home';
import Jobs from './pages/Jobs';
import JobDetail from './pages/JobDetail';
import Recommended from './pages/Recommended';
import Company from './pages/Company';
import Login from './pages/Login';
import Register from './pages/Register';

import Dashboard from './pages/Dashboard';
import SavedJobs from './pages/SavedJobs';
import Applications from './pages/Applications';
import Profile from './pages/Profile';

import EmployerDashboard from './pages/EmployerDashboard';
import JobForm from './pages/JobForm';
import Applicants from './pages/Applicants';

import NotFound from './pages/NotFound';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route
          element={
            <ProtectedRoute>
              <SiteLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Home />} />
          <Route path="jobs" element={<Jobs />} />
          <Route path="jobs/:id" element={<JobDetail />} />
          <Route path="recommended" element={<Recommended />} />
          <Route path="company/:id" element={<Company />} />

          <Route
            path="dashboard"
            element={
              <ProtectedRoute role="seeker">
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="applications"
            element={
              <ProtectedRoute role="seeker">
                <Applications />
              </ProtectedRoute>
            }
          />
          <Route
            path="saved"
            element={
              <ProtectedRoute role="seeker">
                <SavedJobs />
              </ProtectedRoute>
            }
          />

          <Route
            path="employer"
            element={
              <ProtectedRoute role="employer">
                <EmployerDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="employer/jobs/new"
            element={
              <ProtectedRoute role="employer">
                <JobForm />
              </ProtectedRoute>
            }
          />
          <Route
            path="employer/jobs/:id/edit"
            element={
              <ProtectedRoute role="employer">
                <JobForm />
              </ProtectedRoute>
            }
          />
          <Route
            path="employer/jobs/:id/applicants"
            element={
              <ProtectedRoute role="employer">
                <Applicants />
              </ProtectedRoute>
            }
          />

          <Route
            path="profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<NotFound />} />
        </Route>

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    </>
  );
}
