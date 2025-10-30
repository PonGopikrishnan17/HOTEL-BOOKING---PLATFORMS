import React from 'react';
import AboutImage from '../assets/AboutImage.jpeg';

const NewsLetter = () => {
  return (
    <div
      id="about"
      className="flex flex-col items-center max-w-5xl lg:w-full rounded-2xl px-8 py-16 mx-4 lg:mx-auto my-12 bg-cover bg-center bg-no-repeat shadow-lg"
      style={{
        backgroundImage: `linear-gradient(rgba(255, 255, 255, 0.6), rgba(255, 255, 255, 0.6)), url(${AboutImage})`,
        fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Segoe UI Emoji', 'Segoe UI Symbol', 'Apple Color Emoji', Roboto, Helvetica, Arial, sans-serif"
      }}
    >
      <h2 className="text-4xl font-extrabold mb-6 text-gray-900 flex items-center gap-2">
        <span role="img" aria-label="hotel">🏨</span> About QuickStay
      </h2>
      <p className="text-center max-w-4xl mb-4 text-gray-800 font-medium leading-relaxed">
        Welcome to QuickStay — where comfort meets convenience! <span role="img" aria-label="sparkles">✨</span>
      </p>
      <p className="text-center max-w-4xl mb-4 text-gray-800 font-medium leading-relaxed">
        Finding the perfect stay is now easier than ever. Whether it’s a quick weekend escape <span role="img" aria-label="mountain">🏞️</span>, a business trip <span role="img" aria-label="briefcase">💼</span>, or a family vacation <span role="img" aria-label="family">👨‍👩‍👧‍👦</span>, QuickStay helps you discover the best hotels with just a few taps.
      </p>
      <p className="text-center max-w-4xl mb-4 text-gray-800 font-medium leading-relaxed">
        Enjoy luxurious rooms <span role="img" aria-label="bed">🛏️</span>, delicious dining <span role="img" aria-label="plate with cutlery">🍽️</span>, and peaceful stays <span role="img" aria-label="crescent moon">🌙</span> that make every trip memorable. Our goal is to give you a relaxing experience, no matter where you travel.
      </p>
      <p className="text-center max-w-4xl mb-4 text-gray-800 font-medium leading-relaxed">
        We bring you trusted hotels, exclusive deals <span role="img" aria-label="money bag">💰</span>, and instant bookings <span role="img" aria-label="high voltage">⚡</span> — all in one place.
      </p>
      <p className="text-center max-w-4xl text-gray-800 font-medium leading-relaxed">
        Book easy. Stay happy. Travel smart with QuickStay! <span role="img" aria-label="luggage">🧳</span>
      </p>
    </div>
  );
};

export default NewsLetter;
