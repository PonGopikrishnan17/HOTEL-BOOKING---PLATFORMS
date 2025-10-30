import React, { useState, useEffect } from 'react';
import InteractiveStarRating from './InteractiveStarRating';
import { useAppContext } from '../context/AppContext';
import { assets } from '../assets/assets';
import { toast } from 'react-hot-toast';

const DynamicFeedbackSystem = () => {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [approvedFeedbacks, setApprovedFeedbacks] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  
  const { user, getToken, axios, approvedFeedbacksRefreshTrigger } = useAppContext();

  // Fetch approved feedbacks from backend
  const fetchApprovedFeedbacks = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/reviews/recent?limit=12');
      if (response.data.success) {
        setApprovedFeedbacks(response.data.reviews);
      }
    } catch (error) {
      console.error('Error fetching approved feedbacks:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApprovedFeedbacks();
  }, [approvedFeedbacksRefreshTrigger]);



  const handleSubmitFeedback = async (e) => {
    e.preventDefault();
    
    if (!user) {
      toast.error('Please sign in to submit feedback');
      return;
    }

    if (rating === 0) {
      toast.error('Please select a rating');
      return;
    }

    if (comment.trim().length < 10) {
      toast.error('Please write at least 10 characters in your feedback');
      return;
    }

    setIsSubmitting(true);

    try {
      const token = await getToken();
      const response = await axios.post('/api/reviews/submit', {
        hotelId: 'general', // For general feedback
        rating,
        comment: comment.trim()
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        toast.success(response.data.message);
        
        // Reset form
        setRating(0);
        setComment('');
        setShowForm(false);
      } else {
        toast.error(response.data.message || 'Failed to submit feedback');
      }
    } catch (error) {
      console.error('Error submitting feedback:', error);
      toast.error(error.response?.data?.message || 'Failed to submit feedback. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now - date) / (1000 * 60));

    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes} minute${diffInMinutes > 1 ? 's' : ''} ago`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
    
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
    });
  };

  return (
    <div className="w-full max-w-6xl mx-auto mt-16">
      <div className="text-center mb-8">
        <h3 className="text-2xl font-playfair font-medium text-gray-800 mb-2">Recent Guest Experiences</h3>
        <p className="text-gray-600">Share your thoughts and see what other guests are saying about QuickStay</p>
      </div>

      {/* Feedback Form - Above the button */}
      {showForm && user && (
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8 border border-gray-200">
          <h3 className="text-xl font-playfair font-medium mb-4 text-gray-800">
            Tell us about your experience
          </h3>
          
          <form onSubmit={handleSubmitFeedback} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                How would you rate your overall experience? *
              </label>
              <div className="flex items-center gap-1">
                <InteractiveStarRating 
                  rating={rating} 
                  onRatingChange={setRating} 
                  size="text-2xl"
                />
              </div>
            </div>

            <div>
              <label htmlFor="comment" className="block text-sm font-medium text-gray-700 mb-2">
                Share your thoughts * (minimum 10 characters)
              </label>
              <textarea
                id="comment"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="What did you love about QuickStay? Any suggestions for improvement?"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                rows={4}
                maxLength={500}
                disabled={isSubmitting}
              />
              <div className="text-right text-xs text-gray-500 mt-1">
                {comment.length}/500 characters
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={isSubmitting || rating === 0 || comment.trim().length < 10}
                className={`flex-1 py-3 px-6 rounded-lg font-medium transition-all duration-300 ${
                  isSubmitting || rating === 0 || comment.trim().length < 10
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-blue-600 text-white hover:bg-blue-700 shadow-md hover:shadow-lg'
                }`}
              >
                {isSubmitting ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Submitting...
                  </span>
                ) : (
                  'Submit Feedback'
                )}
              </button>
              
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all duration-300"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Share Experience Button - Below the form */}
      {user && (
        <div className="text-center mb-8">
          <button
            onClick={() => setShowForm(!showForm)}
            className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all duration-300 shadow-md hover:shadow-lg font-medium"
          >
            {showForm ? 'Cancel' : 'Share Your QuickStay Experience'}
          </button>
        </div>
      )}

      {/* Approved Feedbacks Display */}
      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading guest experiences...</p>
        </div>
      ) : approvedFeedbacks.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {approvedFeedbacks.map((feedback) => (
            <div 
              key={feedback._id} 
              className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 border border-gray-200 h-80 flex flex-col"
            >
              <div className="flex items-center gap-3 mb-4">
                <img 
                  className="w-12 h-12 rounded-full object-cover border-2 border-gray-200" 
                  src={feedback.user?.image || assets.userIcon} 
                  alt={feedback.user?.name}
                  onError={(e) => {
                    e.target.src = assets.userIcon;
                  }}
                />
                <div className="flex-1">
                  <p className="font-playfair text-lg font-medium text-gray-800">
                    {feedback.user?.name || 'Guest'}
                  </p>
                  <p className="text-gray-500 text-sm">
                    {formatDate(feedback.approvedAt || feedback.createdAt)}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-1 mb-3">
                <InteractiveStarRating 
                  rating={feedback.rating} 
                  readonly={true} 
                  size="text-base" 
                />
                <span className="text-sm text-gray-600 ml-2">
                  ({feedback.rating}/5)
                </span>
              </div>
              
              <p className="text-gray-700 text-sm leading-relaxed flex-1 overflow-hidden">
                "{feedback.comment.length > 120 ? feedback.comment.substring(0, 120) + '...' : feedback.comment}"
              </p>

              {feedback.hotelName && (
                <p className="text-xs text-blue-600 mt-3 font-medium">
                  Stayed at: {feedback.hotelName}
                </p>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 text-gray-600">
          <div className="mb-4">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-3.582 8-8 8a8.955 8.955 0 01-4.126-.98L3 21l1.98-5.874A8.955 8.955 0 013 12c0-4.418 3.582-8 8-8s8 3.582 8 8z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No approved feedback yet</h3>
          <p className="text-gray-600">
            Be the first to share your QuickStay experience!
          </p>
        </div>
      )}
    </div>
  );
};

export default DynamicFeedbackSystem;