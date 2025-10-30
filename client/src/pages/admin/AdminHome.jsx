import React from 'react'
import { Link } from 'react-router-dom'
import { assets } from '../../assets/assets'

const AdminHome = () => {
  return (
    <div className="p-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">Welcome to Admin Panel</h1>
          <p className="text-lg text-gray-600">Manage your hotel booking platform efficiently</p>
        </div>

        <div className="grid md:grid-cols-4 gap-8 mb-12">
          {/* Dashboard Card */}
          <Link to="/admin/dashboard" className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow border border-gray-100">
            <div className="text-center">
              <img src={assets.dashboardIcon} alt="Dashboard" className="w-16 h-16 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Dashboard</h3>
              <p className="text-gray-600">View platform metrics, bookings, and revenue analytics</p>
            </div>
          </Link>

          {/* Hotel Approvals Card */}
          <Link to="/admin/approve" className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow border border-gray-100">
            <div className="text-center">
              <img src={assets.badgeIcon} alt="Hotel Approvals" className="w-16 h-16 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Hotel Approvals</h3>
              <p className="text-gray-600">Review and approve new hotel registrations</p>
            </div>
          </Link>

          {/* Bookings Card */}
          <Link to="/admin/bookings" className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow border border-gray-100">
            <div className="text-center">
              <img src={assets.listIcon} alt="Bookings" className="w-16 h-16 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-800 mb-2">All Bookings</h3>
              <p className="text-gray-600">Monitor all bookings across the platform</p>
            </div>
          </Link>

          {/* Browse Hotels Card */}
          <Link to="/rooms" className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow border border-gray-100">
            <div className="text-center">
              <img src={assets.homeIcon} alt="Browse Hotels" className="w-16 h-16 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Browse & Book Hotels</h3>
              <p className="text-gray-600">Search and book available hotel rooms</p>
            </div>
          </Link>
        </div>

        <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-8 border border-blue-100">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Quick Actions</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-3">Platform Management</h3>
              <ul className="space-y-2 text-gray-600">
                <li>• Approve or reject hotel applications</li>
                <li>• Monitor booking trends and revenue</li>
                <li>• Browse and book hotels as needed</li>
                <li>• Manage platform-wide settings</li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-3">System Overview</h3>
              <ul className="space-y-2 text-gray-600">
                <li>• Total hotels and users statistics</li>
                <li>• Recent booking activities</li>
                <li>• Revenue and performance metrics</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminHome
