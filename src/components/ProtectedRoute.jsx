import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/authcontext';

export default function ProtectedRoute({ children, allowedRoles }) {
    const { user, token } = useContext(AuthContext);

    if (!token) return <Navigate to="/login" replace />;
    if (allowedRoles && !allowedRoles.includes(user?.role)) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[80vh] text-center">
                <h2 className="text-2xl font-bold text-red-500 mb-2">Access Denied</h2>
                <p className="text-gray-400">Your role ({user?.role}) does not have permission to view this section.</p>
            </div>
        );
    }

    return children;
}