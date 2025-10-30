import React, { useEffect } from 'react'
import Navbar from '../../components/hotelOwner/Navbar'
import Sidebar from '../../components/hotelOwner/Sidebar'
import { Outlet, useNavigate } from 'react-router-dom'
import { useAppContext } from '../../context/AppContext'
import { assets } from '../../assets/assets'


const Layout = () => {
  const {isOwner, isOwnerLoading, backendUser} = useAppContext()
  const navigate = useNavigate()

  useEffect(() => {
    // Only redirect if we're not loading and user does not have owner access
    // Check selected role for acting as owner or actual backend role (owners and admins can access)
    const selectedRole = localStorage.getItem('selectedRole') || backendUser?.role || 'user';
    const hasOwnerAccess = selectedRole === 'hotelOwner' || selectedRole === 'admin' || backendUser?.role === 'hotelOwner';

    // Wait until loading is complete and backendUser role is defined
    if (!isOwnerLoading && backendUser?.role) {
      if (!hasOwnerAccess) {
        console.log('User does not have owner access, redirecting to home');
        navigate('/');
      }
    }
  }, [isOwnerLoading, navigate, backendUser?.role]);



  // Show minimal loading state while checking authentication
  if (isOwnerLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  // Don't render anything if not having owner access (will redirect)
  const selectedRole = localStorage.getItem('selectedRole') || backendUser?.role || 'user'
  const hasOwnerAccess = selectedRole === 'hotelOwner' || selectedRole === 'admin' || backendUser?.role === 'hotelOwner'
  if (!hasOwnerAccess) {
    return null
  }



  return (
    <div className='relative h-screen bg-white overflow-hidden'>
      <img
        src={assets.heroImage}
        alt="Hero Background"
        className="absolute inset-0 w-full h-full object-cover z-0"
      />
      <div className="absolute inset-0 bg-white bg-opacity-90 z-10"></div>
      <div className="relative z-20 flex flex-col h-full">
        <Navbar/>
        <div className='flex h-full'>
          <Sidebar />
          <div className='flex-1 p-4 pt-10 md:px-10 h-full'>
              <Outlet/>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Layout
