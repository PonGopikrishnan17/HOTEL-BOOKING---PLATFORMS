import React from 'react'
import { assets } from '../assets/assets'

const UnauthorizedAccess = ({ message, onRetry, onGoHome }) => {
    return (
        <div className="min-h-screen bg-gradient-to-br from-red-50 to-red-100 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md text-center">
                {/* Error Icon */}
                <div className="mb-6">
                    <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <span className="text-3xl">🚫</span>
                    </div>
                    <h1 className="text-2xl font-bold text-red-700 mb-2">Access Denied</h1>
                    <p className="text-red-600 text-sm">
                        {message || "You don't have permission to access this area."}
                    </p>
                </div>

                {/* Admin Email Notice */}
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                    <h3 className="font-semibold text-red-800 mb-2">Admin Access Restricted</h3>
                    <p className="text-red-700 text-xs leading-relaxed">
                        Only authorized email addresses can access admin features:
                        <br />• quickstay559@gmail.com
                    </p>
                </div>

                {/* Action Buttons */}
                <div className="space-y-3">
                    <button
                        onClick={onGoHome}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 px-4 rounded-lg transition-colors font-medium"
                    >
                        Go to Home
                    </button>
                    <button
                        onClick={onRetry}
                        className="w-full border border-gray-300 text-gray-700 hover:bg-gray-50 py-3 px-4 rounded-lg transition-colors font-medium"
                    >
                        Try Different Login
                    </button>
                </div>

                {/* Contact Info */}
                <div className="mt-6 text-xs text-gray-500">
                    <p>If you believe this is an error, please contact support.</p>
                </div>
            </div>
        </div>
    )
}

export default UnauthorizedAccess