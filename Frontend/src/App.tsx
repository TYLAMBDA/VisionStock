import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import { DataProvider } from './lib/DataContext';
import Register from './pages/Register';
import Recognition from './pages/Recognition';
import Settings from './pages/Settings';
import Monitoring from './pages/Monitoring';
import Inbound from './pages/Inbound';
import Outbound from './pages/Outbound';
import OutboundHistory from './pages/OutboundHistory';
import Inventory from './pages/Inventory';
import History from './pages/History';
import Workbench from './pages/Workbench';
import ManualReview from './pages/ManualReview';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <Layout>{children}</Layout>;
}

export default function App() {
  return (
    <DataProvider>
      <AuthProvider>
        <BrowserRouter>
          <Toaster position="top-center" />
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/" element={<Navigate to="/monitoring" replace />} />
            
            {/* Protected Routes */}
            <Route path="/monitoring" element={<ProtectedRoute><Monitoring /></ProtectedRoute>} />
            <Route path="/workbench" element={<ProtectedRoute><Workbench /></ProtectedRoute>} />
            <Route path="/review" element={<ProtectedRoute><ManualReview /></ProtectedRoute>} />
            <Route path="/stocktake" element={<Navigate to="/workbench" replace />} />
            <Route path="/recognition" element={<ProtectedRoute><Recognition /></ProtectedRoute>} />
            <Route path="/analytics" element={<Navigate to="/workbench" replace />} />
            <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
            <Route path="/alerts" element={<Navigate to="/workbench" replace />} />
            <Route path="/inbound" element={<ProtectedRoute><Inbound /></ProtectedRoute>} />
            <Route path="/outbound" element={<ProtectedRoute><Outbound /></ProtectedRoute>} />
            <Route path="/outbound/history" element={<ProtectedRoute><OutboundHistory /></ProtectedRoute>} />
            <Route path="/inventory" element={<ProtectedRoute><Inventory /></ProtectedRoute>} />
            <Route path="/history" element={<ProtectedRoute><History /></ProtectedRoute>} />
            
            <Route path="*" element={<ProtectedRoute><div className="p-8 text-center text-zinc-500">页面开发中...</div></ProtectedRoute>} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </DataProvider>
  );
}
