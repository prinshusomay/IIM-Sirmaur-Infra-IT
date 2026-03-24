import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './AuthContext';
import { ThemeProvider } from './ThemeContext';
import { Toaster } from 'sonner';
import { motion } from 'framer-motion';
import { seedDatabase } from './utils/seed';

// Components
import Login from './components/Login';
import StudentDashboard from './components/StudentDashboard';
import AdminDashboard from './components/AdminDashboard';
import StaffDashboard from './components/StaffDashboard';
import LocationSetup from './components/LocationSetup';
import Layout from './components/Layout';

const AppContent: React.FC = () => {
  const { user, loading, authError } = useAuth();

  useEffect(() => {
    if (user?.role === 'admin') {
      seedDatabase();
    }
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-stone-50">
        <div className="relative">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
            className="w-20 h-20 border-4 border-iim-blue/10 border-t-iim-blue rounded-full"
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-10 h-10 bg-iim-yellow rounded-full animate-pulse shadow-lg shadow-iim-yellow/20" />
          </div>
        </div>
        <p className="mt-8 text-stone-400 font-heading font-bold text-xs uppercase tracking-[0.3em] animate-pulse">
          Initializing <span className="text-iim-blue">Portal</span>
        </p>
      </div>
    );
  }

  if (authError && !user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-stone-50 p-6">
        <div className="max-w-md w-full bg-white rounded-[2rem] p-10 shadow-premium border-t-8 border-red-500 text-center">
          <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center text-red-500 mx-auto mb-6">
            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          </div>
          <h3 className="text-2xl font-heading font-extrabold text-stone-900 mb-4 tracking-tight">Initialization Error</h3>
          <p className="text-stone-500 font-medium leading-relaxed mb-8">{authError}</p>
          <button 
            onClick={() => window.location.reload()}
            className="w-full py-4 bg-iim-blue text-white rounded-xl font-heading font-bold text-xs uppercase tracking-widest hover:bg-iim-dark-blue transition-all"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  // Check if location setup is needed
  if (user.role === 'student' && (!user.hostel || !user.floor || !user.room)) {
    return <LocationSetup />;
  }

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/dashboard" element={
          user.role === 'admin' ? <AdminDashboard /> : 
          user.role === 'staff' ? <StaffDashboard /> : 
          <StudentDashboard />
        } />
        <Route path="/admin" element={user.role === 'admin' ? <AdminDashboard /> : <Navigate to="/dashboard" />} />
        <Route path="/staff" element={user.role === 'staff' ? <StaffDashboard /> : <Navigate to="/dashboard" />} />
        <Route path="/setup" element={<LocationSetup />} />
        <Route path="*" element={<Navigate to="/dashboard" />} />
      </Route>
    </Routes>
  );
};

class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean, error: Error | null }> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-stone-50 p-6">
          <div className="max-w-md w-full bg-white rounded-[2rem] p-10 shadow-premium border-t-8 border-red-500 text-center">
            <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center text-red-500 mx-auto mb-6">
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            </div>
            <h3 className="text-2xl font-heading font-extrabold text-stone-900 mb-4 tracking-tight">Application Error</h3>
            <p className="text-stone-500 font-medium leading-relaxed mb-8">
              {this.state.error?.message || 'An unexpected error occurred.'}
            </p>
            <button 
              onClick={() => window.location.reload()}
              className="w-full py-4 bg-iim-blue text-white rounded-xl font-heading font-bold text-xs uppercase tracking-widest hover:bg-iim-dark-blue transition-all"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <Toaster position="top-right" richColors closeButton />
          <Router>
            <AppContent />
          </Router>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
};

export default App;
