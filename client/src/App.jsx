import React, { useEffect } from 'react'
import Navbar from './components/Navbar'
import { Route, Routes, useLocation, useNavigate, Navigate } from 'react-router-dom'
import Home from './pages/Home';
import Footer from './components/Footer';
import AllRooms from './pages/AllRooms';
import AllHotels from './pages/AllHotels';
import RoomDetails from './pages/RoomDetails';
import HotelDetails from './pages/HotelDetails';
import MyBookings from './pages/MyBookings';
import HotelReg from './components/HotelReg';
import Layout from './pages/hotelOwner/Layout';
import Dashboard from './pages/hotelOwner/Dashboard';
import AddRoom from './pages/hotelOwner/AddRoom';
import ListRoom from './pages/hotelOwner/ListRoom';
import ManageHotels from './pages/hotelOwner/ManageHotels';
import AdminLayout from './pages/admin/AdminLayout';
import AdminHome from './pages/admin/AdminHome';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminHotelApprovals from './pages/admin/AdminHotelApprovals';
import AdminBookings from './pages/admin/AdminBookings';
import AdminFeedbackManagement from './pages/admin/AdminFeedbackManagement';
// import AdminTest from './pages/admin/AdminTest';
import ModernAuthLayout from './components/ModernAuthLayout';
import ProtectedRoute from './components/ProtectedRoute';
import {Toaster} from 'react-hot-toast';
import { useAppContext } from './context/AppContext';
import { SignedIn, SignedOut, useUser } from '@clerk/clerk-react';
import AboutPage from './pages/AboutPage';
import PartnersPage from './pages/PartnersPage';
import HelpCenter from './pages/HelpCenter';
import ContactUs from './pages/ContactUs';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsOfService from './pages/TermsOfService';

const App = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const isOwnerPath = location.pathname.includes("owner");
  const isAdminPath = location.pathname.includes("admin");
  const isAdminApprovePath = location.pathname === "/admin/approve";
  const {showHotelReg, showRoleSelection, setShowRoleSelection, user} = useAppContext();
  const { isSignedIn } = useUser();

  // Role-based redirect on app load or user change
  useEffect(() => {
    if (isSignedIn && user && !showRoleSelection) {
      // Only redirect if user is on login-related paths, otherwise let them stay where they are
      const currentPath = location.pathname;
      const isLoginPath = currentPath === '/sign-in' || currentPath === '/sign-up';
      
      if (isLoginPath) {
        navigate('/', { replace: true });
      }
    }
  }, [isSignedIn, user, navigate, showRoleSelection, location.pathname]);

  return (
    <div>
      <Toaster />
      
      {/* Show Modern Auth Layout for unauthenticated users */}
      <SignedOut>
        <ModernAuthLayout 
          isOpen={true} 
          onClose={() => {}} 
        />
      </SignedOut>
      
      {/* Show main app for authenticated users */}
      <SignedIn>
        {!isOwnerPath && !isAdminPath && <Navbar />}
        {showHotelReg && <HotelReg />}
        <div className='min-h-[70vh]'>
          <Routes>
            <Route path='/' element={<Home/>} />
            <Route path='/rooms' element={<AllRooms/>} />
            <Route path='/hotels' element={<AllHotels/>} />
            <Route path='/hotels/:id' element={<HotelDetails/>} />
            <Route path='/rooms/:id' element={<RoomDetails/>} />
            <Route path='/my-bookings' element={<MyBookings/>} />
            <Route path='/payment-success' element={<Navigate to="/my-bookings" replace />} />
            <Route path='/about' element={<AboutPage />} />
            <Route path='/partners' element={<PartnersPage />} />
            <Route path='/help-center' element={<HelpCenter />} />
            <Route path='/contact' element={<ContactUs />} />
            <Route path='/privacy' element={<PrivacyPolicy />} />
            <Route path='/terms' element={<TermsOfService />} />
            <Route path='/owner' element={
              <ProtectedRoute allowedRoles={["hotelOwner", "admin"]}>
                <Layout/>
              </ProtectedRoute>
            }>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard/>} />
            <Route path="hotels" element={<ManageHotels/>} />
            <Route path="add-room" element={<AddRoom/>} />
            <Route path="list-room" element={<ListRoom/>} />
            </Route>
            <Route path='/admin' element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout/>
              </ProtectedRoute>
            }>
                <Route index element={<AdminHome/>} />
                <Route path="dashboard" element={<AdminDashboard/>} />
                <Route path="approve" element={<AdminHotelApprovals/>} />
                <Route path="bookings" element={<AdminBookings />} />
                <Route path="feedback" element={<AdminFeedbackManagement />} />
            </Route>
          </Routes>
        </div>
        {!isAdminApprovePath && <Footer />}
        
        {/* Modern Auth Layout - Only show when user is authenticated and needs role selection */}
        {isSignedIn && showRoleSelection && (
          <ModernAuthLayout 
            isOpen={showRoleSelection} 
            onClose={() => setShowRoleSelection(false)} 
          />
        )}
      </SignedIn>
    </div>
  )
}
export default App
