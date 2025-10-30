import React from 'react'
import { useAppContext } from '../context/AppContext'
import { Navigate } from 'react-router-dom'
import UnauthorizedAccess from './UnauthorizedAccess'

const ProtectedRoute = ({ children, requiredRole, allowedRoles = [] }) => {
    const { user, backendUser, isAuthenticated } = useAppContext()

    // Show minimal loading while checking authentication
    if (!isAuthenticated || !user) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-50">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
        )
    }

    // Get user role from localStorage for session-based role checking
    const userRole = localStorage.getItem('selectedRole') || backendUser?.role || 'user'

    // Normalize roles for hierarchical access
    const roleHierarchy = {
        admin: ['admin', 'hotelOwner', 'user'],
        hotelOwner: ['hotelOwner', 'user'],
        user: ['user']
    };

    // Check if user has required role with hierarchy
    const hasRequiredRole = requiredRole ? roleHierarchy[userRole]?.includes(requiredRole) : true;
    const hasAllowedRole = allowedRoles.length > 0 ? allowedRoles.some(role => roleHierarchy[userRole]?.includes(role)) : true;

    if (!hasRequiredRole && !hasAllowedRole) {
        return (
            <UnauthorizedAccess 
                message={`Access denied. This page requires ${requiredRole || allowedRoles.join(' or ')} privileges.`}
                onRetry={() => window.location.reload()}
                onGoHome={() => window.location.href = '/'}
            />
        )
    }

    return children
}

export default ProtectedRoute