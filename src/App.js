// src/App.js
import React, { Suspense, useContext } from 'react';
import "./App.css";
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// ──────────────────── Context ────────────────────
import { AuthProvider, AuthContext } from './components/auth/AuthContext';

// ──────────────────── Common components ────────────────────
import Navbar from './components/common/Navbar';
import Alert from './components/common/Alert';
import SplashScreen from './components/common/SplashScreen';

// ──────────────────── Lazy‑loaded pages ────────────────────
const Login          = React.lazy(() => import('./pages/auth/Login'));
const Register       = React.lazy(() => import('./pages/auth/Register'));
const VerifyEmail    = React.lazy(() => import('./pages/auth/VerifyEmail'));
const Dashboard      = React.lazy(() => import('./pages/Dashboard'));
const TrafficMonitor = React.lazy(() => import('./pages/TrafficMonitor'));

// ──────────────────── ProtectedRoute ────────────────────
import ProtectedRoute from './components/auth/ProtectedRoute';

/*-----------------------------------------------------------
 * A wrapper that decides which initial page to show
 * depending on authentication status.
 *-----------------------------------------------------------*/
function AppRoutes() {
  const { isAuthenticated } = useContext(AuthContext);

  return (
    <>
      <Navbar />
      <Alert notifications={[]} />

      <Suspense fallback={<SplashScreen />}>
        <Routes>
          {/* Public */}
          <Route
            path="/"
            element={
              isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />
            }
          />
          <Route path="/login"        element={<Login />} />
          <Route path="/register"     element={<Register />} />
          <Route path="/verify-email" element={<VerifyEmail />} />

          {/* Private (wrap once with <ProtectedRoute/>) */}
          <Route
            element={<ProtectedRoute />}      /* acts like an <Outlet/> gate */
          >
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/monitor"   element={<TrafficMonitor />} />
          </Route>

          {/* Fallback 404 */}
          <Route path="*" element={<h1 className="text-center mt-10">404 | Page Not Found</h1>} />
        </Routes>
      </Suspense>
    </>
  );
}

/*-----------------------------------------------------------
 * Top‑level App component
 *-----------------------------------------------------------*/
export default function App() {
  return (
  <Router>
  <AuthProvider>
    <AppRoutes />
  </AuthProvider>
  </Router>
  );
}
