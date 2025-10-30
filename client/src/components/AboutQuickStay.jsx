import React, { useState } from 'react';
import AboutImage from '../assets/AboutImage.jpeg';

const AboutQuickStay = () => {
  const [email, setEmail] = useState('');
  const [showPopup, setShowPopup] = useState(false);
  const [error, setError] = useState('');

  const validateEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(String(email).toLowerCase());
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email) {
      setError('Email is required');
      return;
    }

    if (!validateEmail(email)) {
      setError('Please enter a valid email address');
      return;
    }

    // Mock API call - replace with actual subscription logic
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      setShowPopup(true);
      setEmail('');
    } catch (err) {
      setError('Failed to subscribe. Please try again.');
    }
  };

  const closePopup = () => {
    setShowPopup(false);
  };

  return (
    <div
      id="about"
      className="max-w-5xl mx-auto rounded-2xl px-6 py-16 md:py-20 my-12 text-center text-white bg-black relative"
    >
      <h2 className="text-md md:text-lg font-serif font-semibold mb-4 text-yellow-400 bg-black inline-block px-4 py-2 rounded-lg shadow-lg">Stay Inspired</h2>
      <p className="text-white text-md md:text-lg mb-6">
        Join our newsletter and be the first to discover new destinations, exclusive offers, and travel inspiration.
      </p>
      <form onSubmit={handleSubmit} className="flex justify-center space-x-2 mb-4">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
          className="px-4 py-2 rounded-md bg-[#1e293b] text-white placeholder-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="submit"
          className="bg-black px-4 py-2 rounded-md text-white font-semibold hover:bg-gray-900 transition"
        >
          Subscribe &rarr;
        </button>
      </form>
      {error && <p className="text-red-400 text-sm mb-4">{error}</p>}
      <p className="text-xs text-white">
        By subscribing, you agree to our Privacy Policy and consent to receive updates.
      </p>

      {/* Popup */}
      {showPopup && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 max-w-md mx-4 text-center shadow-xl">
            <div className="mb-4">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Thank You!</h3>
              <p className="text-gray-600 mb-4">
                Your email has been successfully added to our newsletter. You'll be the first to know about new destinations and exclusive offers!
              </p>
              <p className="text-sm text-gray-500 mb-6">
                Check your inbox for a confirmation email.
              </p>
            </div>
            <button
              onClick={closePopup}
              className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition"
            >
              Continue Exploring
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AboutQuickStay;
