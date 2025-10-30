import React, { useState } from 'react'
import { assets } from '../assets/assets'
import { useLocation, useNavigate } from 'react-router-dom'

const Footer = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const location = useLocation()
  const navigate = useNavigate()

  const validateEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  const handleSubscribe = () => {
    if (validateEmail(email)) {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => {
        setSubscribed(false);
      }, 3000); // Hide subscribed message after 3 seconds
    } else {
      alert('Please enter a valid email address.');
    }
  };

  const handleAboutClick = (e) => {
    e.preventDefault();
    if (location.pathname === '/') {
      const element = document.getElementById('about');
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        element.classList.add('highlight-glitch');
        setTimeout(() => {
          element.classList.remove('highlight-glitch');
        }, 2000);
      }
    } else {
      console.log('Navigating to /about from', location.pathname);
      navigate('/about');
    }
  };

  return (
    <div className='bg-[#F6F9FC] text-gray-500/80 pt-8 px-6 md:px-16 lg:px-24 xl:px-32'>
      <div className='flex flex-wrap justify-between gap-12 md:gap-6'>
        <div className='max-w-80'>
          <a href="/" className='inline-block mb-4'>
            <img src={assets.logo} alt="QuickStay logo" className='h-8 md:h-9 invert opacity-80 hover:opacity-100 transition-opacity cursor-pointer' />
          </a>
          <p className='text-sm'>
            Discover the world's most extraordinary places to stay, from boutique hotels to luxury villas and private islands.
          </p>
          <div className='flex items-center gap-3 mt-4'>
            <a
              href="https://www.instagram.com/quickstayhotel"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Follow us on Instagram"
              className='hover:scale-110 transition-transform duration-200'
            >
              <img src={assets.instagramIcon} alt="Instagram" className='w-6 hover:opacity-80 transition-opacity' />
            </a>
            <a
              href="https://www.facebook.com/profile.php?id=61582027569700"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Follow us on Facebook"
              className='hover:scale-110 transition-transform duration-200'
            >
              <img src={assets.facebookIcon} alt="Facebook" className='w-6 hover:opacity-80 transition-opacity' />
            </a>
            <a
              href="https://x.com/Kanthasamy_23"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Follow us on Twitter"
              className='hover:scale-110 transition-transform duration-200'
            >
              <img src={assets.twitterIcon} alt="Twitter" className='w-6 hover:opacity-80 transition-opacity' />
            </a>
            <a
              href="https://www.linkedin.com/in/ganesh-b-02992b2ba/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Connect with us on LinkedIn"
              className='hover:scale-110 transition-transform duration-200'
            >
              <img src={assets.linkendinIcon} alt="LinkedIn" className='w-6 hover:opacity-80 transition-opacity' />
            </a>
          </div>
        </div>

        <div>
          <p className='font-playfair text-lg text-gray-800'>COMPANY</p>
          <ul className='mt-3 flex flex-col gap-2 text-sm'>
            <li><a href="#about" onClick={handleAboutClick} className="hover:text-gray-800 transition-colors cursor-pointer">About</a></li>
            <li>
              <button 
                onClick={() => navigate('/partners')}
                className="hover:text-gray-800 transition-colors text-left"
              >
                Our Partners
              </button>
            </li>
          </ul>
        </div>

        <div>
          <p className='font-playfair text-lg text-gray-800'>SUPPORT</p>
          <ul className='mt-3 flex flex-col gap-2 text-sm'>
            <li>
              <button
                onClick={() => navigate('/help-center')}
                className="hover:text-gray-800 transition-colors text-left"
              >
                Help Center
              </button>
            </li>
            <li>
              <button
                onClick={() => navigate('/contact')}
                className="hover:text-gray-800 transition-colors text-left"
              >
                Contact Us
              </button>
            </li>
          </ul>
        </div>

        <div className='max-w-80'>
          <p className='font-playfair text-lg text-gray-800'>STAY UPDATED</p>
          <p className='mt-3 text-sm'>
            Subscribe to our newsletter for inspiration and special offers.
          </p>
          <div className='flex items-center mt-4'>
            <input
              type="text"
              className='bg-white rounded-l border border-gray-300 h-9 px-3 outline-none'
              placeholder='Your email'
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <button
              className='flex items-center justify-center bg-black h-9 w-9 aspect-square rounded-r'
              onClick={handleSubscribe}
            >
              <img src={assets.arrowIcon} alt="arrow-icon" className='w-3.5 invert' />
            </button>
          </div>
          {subscribed && (
            <p className="text-green-600 mt-2 text-sm font-semibold">✅ Thank you for subscribing!</p>
          )}
        </div>
      </div>
      <hr className='border-gray-300 mt-8' />
      <div className='flex flex-col md:flex-row gap-2 items-center justify-between py-5'>
        <p>© Ganesh B {new Date().getFullYear()} All rights reserved.</p>
        <ul className='flex items-center gap-4'>
          <li>
            <button 
              onClick={() => navigate('/privacy')}
              className="hover:text-gray-800 transition-colors text-left"
            >
              Privacy
            </button>
          </li>
          <li>
            <button 
              onClick={() => navigate('/terms')}
              className="hover:text-gray-800 transition-colors text-left"
            >
              Terms
            </button>
          </li>
        </ul>
      </div>
    </div>
  )
}

export default Footer
