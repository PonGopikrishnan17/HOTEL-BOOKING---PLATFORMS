import React, { useEffect } from 'react'
import Navbar from '../../components/admin/Navbar'
import Sidebar from '../../components/admin/Sidebar'
import { Outlet, useLocation } from 'react-router-dom'
import { useAppContext } from '../../context/AppContext'
import { assets } from '../../assets/assets'

const AdminLayout = () => {
  const { user, isAuthenticated, navigate } = useAppContext()
  const location = useLocation()

  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role !== 'admin') {
        navigate('/')
      }
    }
  }, [isAuthenticated, user, navigate])

  // Show minimal loading state while checking authentication
  if (!isAuthenticated || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div>
      </div>
    )
  }

  // Don't render anything if not an admin (will redirect)
  if (user.role !== 'admin') {
    return null
  }

  console.log('Hero image URL:', assets.heroImage);

  return (
    <div className='relative h-screen bg-white overflow-hidden'>
      <img
        src={assets.heroImage}
        alt="Hero Background"
        className="absolute inset-0 w-full h-full object-cover z-0"
      />
      <div className="absolute inset-0 bg-white bg-opacity-90 z-10"></div>
      <div className="relative z-20 flex flex-col h-full">
        <Navbar />
        <div className='flex flex-1 min-h-0 overflow-hidden'>
          <Sidebar />
          <div className='flex-1 p-4 pt-10 md:px-10 overflow-auto min-h-0'>
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminLayout
