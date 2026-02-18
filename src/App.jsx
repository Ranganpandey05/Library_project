import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import authService from './services/authService';

// Pages
import LandingPage from './pages/LandingPage';
import StudentDashboard from './pages/StudentDashboard';
import LibrarianDashboard from './pages/LibrarianDashboard';
import LoginStudent from './pages/LoginStudent';
import LoginLibrarian from './pages/LoginLibrarian';
import SignupStudent from './pages/SignupStudent';

/**
 * Protected Route Component
 */
const ProtectedRoute = ({ children, requiredRole, userRole, loading }) => {
  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!userRole) {
    return <Navigate to="/" />;
  }

  if (requiredRole && userRole !== requiredRole) {
    return <Navigate to="/" />;
  }

  return children;
};

/**
 * Routes Component - inside Router context so it can use useNavigate
 */
function AppRoutes({ user, setUser, loading }) {
  const navigate = useNavigate();

  // Listen to auth changes
  useEffect(() => {
    console.log('[APP] Setting up auth state listener');
    const { data: { subscription } } = authService.onAuthStateChange(async (event, session) => {
      console.log('[APP] Auth state changed:', event, 'Session user:', session?.user?.email);
      
      if (event === 'SIGNED_IN' && session?.user?.email) {
        // Don't wait for database - Supabase client is hanging on all queries
        // Just use the session data we have from the auth event
        console.log('[APP] ✅ Auth successful for:', session.user.email);
        
        // Determine role from email
        const role = session.user.email.includes('librarian') ? 'librarian' : 'student';
        console.log('[APP] Determined role:', role);
        
        // Set user state
        setUser({
          id: session.user.id,
          email: session.user.email,
          role: role,
          full_name: session.user.email.split('@')[0],
        });
        
        // Navigate to dashboard immediately
        const dashboardPath = role === 'librarian' ? '/dashboard/librarian' : '/dashboard/student';
        console.log('[APP] Navigating to:', dashboardPath);
        navigate(dashboardPath);
      } else if (event === 'SIGNED_OUT') {
        console.log('[APP] User signed out');
        setUser(null);
        navigate('/');
      }
    });

    return () => {
      subscription?.unsubscribe();
    };
  }, [navigate, setUser]);

  return (
    <Routes>
      {/* Landing Page */}
      <Route path="/" element={<LandingPage user={user} />} />

      {/* Student Routes */}
      <Route path="/login/student" element={<LoginStudent />} />
      <Route path="/signup/student" element={<SignupStudent />} />
      <Route
        path="/dashboard/student"
        element={
          <ProtectedRoute requiredRole="student" userRole={user?.role} loading={loading}>
            <StudentDashboard user={user} onLogout={() => setUser(null)} />
          </ProtectedRoute>
        }
      />

      {/* Librarian Routes */}
      <Route path="/login/librarian" element={<LoginLibrarian />} />
      <Route
        path="/dashboard/librarian"
        element={
          <ProtectedRoute requiredRole="librarian" userRole={user?.role} loading={loading}>
            <LibrarianDashboard user={user} onLogout={() => setUser(null)} />
          </ProtectedRoute>
        }
      />

      {/* Catch all - redirect to home */}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

/**
 * Main App Component
 */
function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);

  return (
    <Router>
      <AppRoutes user={user} setUser={setUser} loading={loading} />
    </Router>
  );
}

export default App;
