import React, { useState, useRef, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { assets } from '../../assets/assets'
import { useClerk, useUser } from '@clerk/clerk-react'

const Navbar = () => {
  const navigate = useNavigate()
  const { signOut, openUserSettings } = useClerk()
  const { user } = useUser()
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const dropdownRef = useRef(null)

  const toggleDropdown = () => {
    setDropdownOpen(!dropdownOpen)
  }

  const handleClickOutside = (event) => {
    if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
      setDropdownOpen(false)
    }
  }

  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  return (
    <div className='flex items-center justify-between px-4 md:px-8 border-b border-gray-300 py-3 bg-white transition-all duration-300'>
      <Link to="/">
        <img src={assets.logo} alt="logo" className='h-9 invert opacity-80 cursor-pointer'/>
      </Link>

      <div className='relative' ref={dropdownRef}>
        <button
          onClick={toggleDropdown}
          className='flex items-center space-x-2 focus:outline-none'
          aria-haspopup="true"
          aria-expanded={dropdownOpen}
        >
          <div className='w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold uppercase'>
            {user?.firstName ? user.firstName.charAt(0) : 'A'}
          </div>
          <span className='hidden sm:block text-gray-700 font-medium'>{user?.firstName || 'Admin'}</span>
          <svg
            className={`w-4 h-4 transition-transform duration-200 ${dropdownOpen ? 'transform rotate-180' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {dropdownOpen && (
          <div className='absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-md shadow-lg z-50'>
            <button
              onClick={() => {
                openUserSettings()
                setDropdownOpen(false)
              }}
              className='block w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100'
            >
              Manage account
            </button>
            <Link
              to='/my-bookings'
              onClick={() => setDropdownOpen(false)}
              className='block px-4 py-2 text-gray-700 hover:bg-gray-100'
            >
              My Bookings
            </Link>
            <button
              onClick={() => signOut()}
              className='block w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100'
            >
              Sign out
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default Navbar
