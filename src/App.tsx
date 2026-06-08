import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import { BottomNav } from './components/layout/BottomNav';
import { Home } from './pages/user/Home';
import { Services } from './pages/user/Services';
import { Transactions } from './pages/user/Transactions';
import { Profile } from './pages/user/Profile';
import { Login } from './pages/auth/Login';
import { Register } from './pages/auth/Register';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { Splash } from './pages/auth/Splash';

function ProtectedRoute({ children, adminOnly = false }: { children: React.ReactNode, adminOnly?: boolean }) {
  const { user, isLoading } = useAuth();
  
  if (isLoading) return <div className="flex h-screen items-center justify-center bg-slate-50 dark:bg-slate-900"><div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-500 border-t-transparent" /></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && user.role !== 'admin') return <Navigate to="/dashboard" replace />;
  
  return <>{children}</>;
}

function UserLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen flex-col bg-slate-50 dark:bg-slate-950">
      <div className="flex-1 overflow-y-auto pb-20">
        {children}
      </div>
      <BottomNav />
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Splash />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      
      {/* User Routes */}
      <Route path="/dashboard" element={<ProtectedRoute><UserLayout><Home /></UserLayout></ProtectedRoute>} />
      <Route path="/services" element={<ProtectedRoute><UserLayout><Services /></UserLayout></ProtectedRoute>} />
      <Route path="/transactions" element={<ProtectedRoute><UserLayout><Transactions /></UserLayout></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><UserLayout><Profile /></UserLayout></ProtectedRoute>} />

      {/* Admin Routes */}
      <Route path="/admin" element={<ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute>} />
      
      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
