import React from 'react';
import { Navigate } from "react-router-dom";
import useAuthStore from "../store/useAuthStore";

const ProtectedRoute = ({ children, role: requiredRole }) => {
    // Tagalog Comment: Kinukuha ang kasalukuyang token mula sa auth store
    const token = useAuthStore((state) => state.token);

    // Tagalog Comment: Kinukuha ang kasalukuyang role ng user mula sa auth store
    const role = useAuthStore((state) => state.role);

    // ROUTE PRIVILEGE VALIDATION REDIRECT CHECKS
    if (!token) return <Navigate to="/" />;
    
    if (requiredRole && role !== requiredRole) return <Navigate to="/" />;

    return children;
};

export default ProtectedRoute;
