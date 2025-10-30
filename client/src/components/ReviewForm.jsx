import React, { useState } from 'react'
import { useAppContext } from '../context/AppContext'
import InteractiveStarRating from './InteractiveStarRating'

const ReviewForm = ({ hotelId, onReviewSubmitted }) => {
    const { axios, getToken } = useAppContext()
    const [rating, setRating] = useState(0)
    const [comment, setComment] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (rating === 0 || !comment.trim()) {
            setError('Please provide a rating and comment.')
            return
        }

        setLoading(true)
        setError('')

        try {
            const { data } = await axios.post('/api/reviews/submit', {
                hotelId,
                rating,
                comment: comment.trim()
            }, {
                headers: { Authorization: `Bearer ${await getToken()}` }
            })

            if (data.success) {
                setRating(0)
                setComment('')
                onReviewSubmitted(data.review)
            } else {
                setError(data.message || 'Failed to submit review.')
            }
        } catch (err) {
            console.error('Error submitting review:', err)
            setError(err.response?.data?.message || 'Failed to submit review. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className='bg-white p-6 rounded-lg shadow-md'>
            <h3 className='text-xl font-semibold mb-4'>Write a Review</h3>
            <form onSubmit={handleSubmit}>
                <div className='mb-4'>
                    <label className='block text-sm font-medium text-gray-700 mb-2'>
                        Rating
                    </label>
                    <InteractiveStarRating
                        rating={rating}
                        onRatingChange={setRating}
                        size="text-2xl"
                    />
                </div>
                <div className='mb-4'>
                    <label htmlFor='comment' className='block text-sm font-medium text-gray-700 mb-2'>
                        Comment
                    </label>
                    <textarea
                        id='comment'
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        rows={4}
                        className='w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary'
                        placeholder='Share your experience...'
                        required
                    />
                </div>
                {error && (
                    <p className='text-red-600 text-sm mb-4'>{error}</p>
                )}
                <button
                    type='submit'
                    disabled={loading}
                    className='w-full bg-primary text-white py-2 px-4 rounded-md hover:bg-primary-dull transition-all disabled:opacity-50 disabled:cursor-not-allowed'
                >
                    {loading ? 'Submitting...' : 'Submit Review'}
                </button>
            </form>
        </div>
    )
}

export default ReviewForm
