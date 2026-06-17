import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import Layout from '@/components/Layout';
import Login from '@/pages/Login';
import Workbench from '@/pages/Workbench';
import Dashboard from '@/pages/Dashboard';
import Glossary from '@/pages/Glossary';
import History from '@/pages/History';
import Settings from '@/pages/Settings';
import { useAuthStore } from '@/store/authStore';

function RequireAuth({ children, requireAdmin = false }: { children: React.ReactNode; requireAdmin?: boolean }) {
  const { isAuthenticated, user, checkAuth } = useAuthStore();
  const location = useLocation();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requireAdmin && user?.role !== 'admin') {
    return <Navigate to="/workbench" replace />;
  }

  return <>{children}</>;
}

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<RequireAuth><Layout /></RequireAuth>}>
          <Route index element={<Navigate to="/workbench" replace />} />
          <Route path="workbench" element={<Workbench />} />
          <Route path="dashboard" element={<RequireAuth requireAdmin><Dashboard /></RequireAuth>} />
          <Route path="glossary" element={<RequireAuth requireAdmin><Glossary /></RequireAuth>} />
          <Route path="history" element={<History />} />
          <Route path="settings" element={<RequireAuth requireAdmin><Settings /></RequireAuth>} />
        </Route>
        <Route path="*" element={<Navigate to="/workbench" replace />} />
      </Routes>
    </Router>
  );
}
