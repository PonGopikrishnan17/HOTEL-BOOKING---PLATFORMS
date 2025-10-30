import React, { useState, useEffect } from 'react';
import Title from '../../components/Title';
import InteractiveStarRating from '../../components/InteractiveStarRating';
import { useAppContext } from '../../context/AppContext';
import { assets } from '../../assets/assets';
import { toast } from 'react-hot-toast';

const AdminFeedbackManagement = () => {
  const [pendingReviews, setPendingReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingReviewId, setProcessingReviewId] = useState(null);
  const [editingReview, setEditingReview] = useState(null);
  const [editedComment, setEditedComment] = useState('');
  const [adminNotes, setAdminNotes] = useState('');

  const { getToken, axios, user, setApprovedFeedbacksRefreshTrigger } = useAppContext();

  const fetchPendingReviews = async () => {
    try {
      setLoading(true);
      const token = await getToken();
      const response = await axios.get('/api/reviews/admin/pending', {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        setPendingReviews(response.data.reviews);
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error('Error fetching pending reviews:', error);
      toast.error('Failed to fetch pending reviews');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && user.role === 'admin') {
      fetchPendingReviews();
    }
  }, [user]);

  const handleReviewAction = async (reviewId, action) => {
    if (processingReviewId) return;
    
    setProcessingReviewId(reviewId);

    try {
      const token = await getToken();
      const response = await axios.patch(`/api/reviews/admin/${reviewId}`, {
        action,
        adminNotes: adminNotes,
        editedComment: editingReview === reviewId ? editedComment : undefined
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        toast.success(response.data.message);

        // Remove the review from pending list
        setPendingReviews(prev => prev.filter(review => review._id !== reviewId));

        // Trigger refresh of approved feedbacks if the review was approved
        if (action === 'approve') {
          setApprovedFeedbacksRefreshTrigger(prev => prev + 1);
        }

        // Reset editing state
        setEditingReview(null);
        setEditedComment('');
        setAdminNotes('');
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error('Error processing review:', error);
      toast.error('Failed to process review');
    } finally {
      setProcessingReviewId(null);
    }
  };

  const startEditing = (review) => {
    setEditingReview(review._id);
    setEditedComment(review.comment);
  };

  const cancelEditing = () => {
    setEditingReview(null);
    setEditedComment('');
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (!user || user.role !== 'admin') {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Access Denied</h2>
          <p className="text-gray-600">You need admin privileges to access this page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <Title 
        align="left" 
        font="outfit" 
        title="Feedback Management" 
        subTitle="Review and approve guest feedback submissions before they appear on the website."
      />

      <div className="mt-8">
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading pending reviews...</p>
          </div>
        ) : pendingReviews.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <div className="mb-4">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-3.582 8-8 8a8.955 8.955 0 01-4.126-.98L3 21l1.98-5.874A8.955 8.955 0 013 12c0-4.418 3.582-8 8-8s8 3.582 8 8z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Pending Reviews</h3>
            <p className="text-gray-600">All feedback has been reviewed.</p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-blue-400 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <h4 className="text-sm font-medium text-blue-800">Review Guidelines</h4>
                  <p className="text-sm text-blue-700 mt-1">
                    You can edit feedback content before approval to ensure quality and appropriateness. 
                    Approved feedback will be visible to all website visitors.
                  </p>
                </div>
              </div>
            </div>

            {pendingReviews.map((review) => (
              <div key={review._id} className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
                <div className="p-6">
                  {/* Review Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <img 
                        className="w-12 h-12 rounded-full object-cover border-2 border-gray-200" 
                        src={review.user?.image || assets.userIcon} 
                        alt={review.user?.name}
                        onError={(e) => {
                          e.target.src = assets.userIcon;
                        }}
                      />
                      <div>
                        <h4 className="font-semibold text-gray-800">{review.user?.name || 'Guest'}</h4>
                        <p className="text-sm text-gray-500">{review.user?.email}</p>
                        <p className="text-xs text-gray-400">
                          Submitted: {formatDate(review.createdAt)}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        review.reviewType === 'general' 
                          ? 'bg-blue-100 text-blue-800' 
                          : 'bg-green-100 text-green-800'
                      }`}>
                        {review.reviewType === 'general' ? 'General' : 'Hotel'}
                      </span>
                      <span className="px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                        Pending
                      </span>
                    </div>
                  </div>

                  {/* Rating */}
                  <div className="mb-4">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-gray-700">Rating:</span>
                      <InteractiveStarRating 
                        rating={review.rating} 
                        readonly={true} 
                        size="text-base" 
                      />
                      <span className="text-sm text-gray-600">({review.rating}/5)</span>
                    </div>
                  </div>

                  {/* Hotel Name if applicable */}
                  {review.hotelName && (
                    <div className="mb-4">
                      <span className="text-sm font-medium text-gray-700">Hotel: </span>
                      <span className="text-sm text-blue-600">{review.hotelName}</span>
                    </div>
                  )}

                  {/* Comment */}
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Guest Comment:
                    </label>
                    {editingReview === review._id ? (
                      <textarea
                        value={editedComment}
                        onChange={(e) => setEditedComment(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        rows={4}
                        maxLength={500}
                      />
                    ) : (
                      <div className="bg-gray-50 p-3 rounded-lg border">
                        <p className="text-gray-800 leading-relaxed">"{review.comment}"</p>
                      </div>
                    )}
                  </div>

                  {/* Admin Notes */}
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Admin Notes (optional):
                    </label>
                    <textarea
                      value={adminNotes}
                      onChange={(e) => setAdminNotes(e.target.value)}
                      placeholder="Add internal notes about this review..."
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      rows={2}
                    />
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap gap-3">
                    {editingReview === review._id ? (
                      <>
                        <button
                          onClick={() => handleReviewAction(review._id, 'approve')}
                          disabled={processingReviewId === review._id}
                           className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {processingReviewId === review._id ? 'Processing...' : 'Approve with Edits'}
                        </button>
                        <button
                          onClick={cancelEditing}
                          className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                        >
                          Cancel Editing
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => handleReviewAction(review._id, 'approve')}
                          disabled={processingReviewId === review._id}
                          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
                        >
                          {processingReviewId === review._id ? 'Processing...' : 'Approve'}
                        </button>
                        <button
                          onClick={() => startEditing(review)}
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-md"
                        >
                          Edit & Approve
                        </button>
                        <button
                          onClick={() => handleReviewAction(review._id, 'reject')}
                          disabled={processingReviewId === review._id}
                          className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
                        >
                          {processingReviewId === review._id ? 'Processing...' : 'Reject'}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminFeedbackManagement;