import React, { useState } from 'react';

const InteractiveStarRating = ({ rating = 0, onRatingChange, readonly = false, size = "text-lg" }) => {
  const [hoveredRating, setHoveredRating] = useState(0);

  const handleMouseEnter = (star) => {
    if (!readonly) {
      setHoveredRating(star);
    }
  };

  const handleMouseLeave = () => {
    if (!readonly) {
      setHoveredRating(0);
    }
  };

  const handleClick = (star) => {
    if (!readonly && onRatingChange) {
      onRatingChange(star);
    }
  };

  const getStarFill = (starIndex) => {
    const currentRating = hoveredRating || rating;
    if (starIndex <= currentRating) {
      return '#FFD700'; // Gold for filled stars
    } else if (starIndex - 0.5 <= currentRating) {
      return 'url(#halfStar)'; // Half star
    } else {
      return '#E5E7EB'; // Gray for empty stars
    }
  };

  return (
    <div className="flex items-center gap-1">
      <svg width="0" height="0">
        <defs>
          <linearGradient id="halfStar" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="50%" stopColor="#FFD700" />
            <stop offset="50%" stopColor="#E5E7EB" />
          </linearGradient>
        </defs>
      </svg>
      
      {[1, 2, 3, 4, 5].map((star) => (
        <svg
          key={star}
          className={`${size} ${!readonly ? 'cursor-pointer hover:scale-110' : 'cursor-default'} transition-all duration-150`}
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill={getStarFill(star)}
          onMouseEnter={() => handleMouseEnter(star)}
          onMouseLeave={handleMouseLeave}
          onClick={() => handleClick(star)}
        >
          <path
            d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"
          />
        </svg>
      ))}
      
      {!readonly && (
        <span className="ml-2 text-sm text-gray-600">
          {hoveredRating || rating ? `${hoveredRating || rating} star${(hoveredRating || rating) !== 1 ? 's' : ''}` : 'Click to rate'}
        </span>
      )}
    </div>
  );
};

export default InteractiveStarRating;