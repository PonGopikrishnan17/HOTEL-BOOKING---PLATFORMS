import React, { useEffect, useState } from 'react'
import { useAppContext } from '../context/AppContext'
import StarRating from './StarRating'

const UserReviews = ({ hotelId, newReview }) => {
    const { axios, getToken } = useAppContext()
    const [reviews, setReviews] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        const fetchReviews = async () => {
            try {
                setLoading(true)
                const { data } = await axios.get(`/api/reviews/hotel/${hotelId}`, {
                    headers: { Authorization: `Bearer ${await getToken()}` }
                })

                if (data.success) {
                    setReviews(data.reviews)
                } else {
                    setError(data.message)
                }
            } catch (err) {
                console.error('Error fetching reviews:', err)
                setError('Failed to load reviews.')
            } finally {
                setLoading(false)
            }
        }

        if (hotelId) {
            fetchReviews()
        }
    }, [hotelId, axios, getToken])

    useEffect(() => {
        if (newReview) {
            // Add the new review to the list if it's not already there
            setReviews(prev => {
                const exists = prev.find(r => r._id === newReview._id)
                if (!exists) {
                    return [newReview, ...prev]
                }
                return prev
            })
        }
    }, [newReview])

    if (loading) {
        return (
            <div className='text-center py-8'>
                <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2'></div>
                <p className='text-gray-600'>Loading reviews...</p>
            </div>
        )
    }

    if (error) {
        return (
            <div className='text-center py-8'>
                <p className='text-red-600'>{error}</p>
            </div>
        )
    }

    if (reviews.length === 0) {
        return (
            <div className='text-center py-8'>
                <p className='text-gray-600'>No reviews yet. Be the first to review!</p>
            </div>
        )
    }

    return (
     <div className="flex flex-wrap items-center gap-6 mt-20">
  {reviews.map((testimonial) => (
    <div key={testimonial._id} className="bg-white p-6 rounded-xl shadow max-w-sm">
      <div className="flex items-center gap-3">
        <img
          className="w-12 h-12 rounded-full"
          src={testimonial.user?.image || '/default-avatar.png'}
          alt={testimonial.user?.name || 'User'}
          onError={(e) => (e.target.src = '/default-avatar.png')}
        />
        <div>
          <p className="font-playfair text-xl">
            {testimonial.user?.name || 'Anonymous'}
          </p>
          <p className="text-gray-500">
            {testimonial.user?.address || 'No address provided'}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1 mt-4">
        <StarRating rating={testimonial.rating} size="text-sm" />
      </div>

      <p className="text-gray-500 max-w-90 mt-4">
        “{testimonial.comment}”
      </p>
    </div>
  ))}
</div>

    )
}

export default UserReviews
