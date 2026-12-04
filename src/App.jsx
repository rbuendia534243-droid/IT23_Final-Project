import React, { useContext } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/authcontext';
import Sidebar from './components/Sidebar';
import ProtectedRoute from './components/ProtectedRoute';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Alerts from './pages/Alerts';
import Incidents from './pages/Incidents';
import AuditLogs from './pages/AuditLogs';

function AppLayout() {
    const { token } = useContext(AuthContext);

    return (
        <div className="min-h-screen bg-slate-50 flex font-sans">
            {/* Left Sidebar (Only visible when logged in) */}
            {token && <Sidebar />}

            {/* Main Content Area on the Right */}
            <main className="flex-1 overflow-y-auto bg-slate-50 min-h-screen">
                <Routes>
                    <Route path="/login" element={<Login />} />
                    
                    <Route path="/dashboard" element={
                        <ProtectedRoute>
                            <Dashboard />
                        </ProtectedRoute>
                    } />

                    <Route path="/alerts" element={
                        <ProtectedRoute>
                            <Alerts />
                        </ProtectedRoute>
                    } />

                    <Route path="/incidents" element={
                        <ProtectedRoute>
                            <Incidents />
                        </ProtectedRoute>
                    } />

                    <Route path="/audit-logs" element={
                        <ProtectedRoute allowedRoles={['Admin', 'Security Analyst']}>
                            <AuditLogs />
                        </ProtectedRoute>
                    } />

                    <Route path="*" element={<Navigate to="/dashboard" replace />} />
                </Routes>
            </main>
        </div>
    );
}

export default function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <AppLayout />
            </BrowserRouter>
        </AuthProvider>
    );
}