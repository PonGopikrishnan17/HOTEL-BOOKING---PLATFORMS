import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { assets } from '../assets/assets'
import StarRating from '../components/StarRating'
import { useAppContext } from '../context/AppContext'
import MapComponent from '../components/MapComponent'
import ReviewForm from '../components/ReviewForm'
import UserReviews from '../components/UserReviews'

const HotelDetails = () => {
    const { id } = useParams()
    const { getToken, axios, navigate } = useAppContext()
    const [hotel, setHotel] = useState(null)
    const [rooms, setRooms] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [newReview, setNewReview] = useState(null)

    useEffect(() => {
        const fetchHotelDetails = async () => {
            try {
                setLoading(true)
                const { data } = await axios.get(`/api/hotels/${id}`, {
                    headers: { Authorization: `Bearer ${await getToken()}` }
                })

                if (data.success) {
                    setHotel(data.hotel)
                    setRooms(data.rooms)
                } else {
                    setError(data.message)
                }
            } catch (error) {
                console.error('Error fetching hotel details:', error)
                setError(error.response?.data?.message || 'Failed to fetch hotel details')
            } finally {
                setLoading(false)
            }
        }

        if (id) {
            fetchHotelDetails()
        }
    }, [id, axios, getToken])

    if (loading) {
        return (
            <div className='py-28 px-4 md:px-16 lg:px-24 xl:px-32 flex items-center justify-center min-h-[50vh]'>
                <div className='text-center'>
                    <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4'></div>
                    <p className='text-gray-600'>Loading hotel details...</p>
                </div>
            </div>
        )
    }

    if (error) {
        return (
            <div className='py-28 px-4 md:px-16 lg:px-24 xl:px-32 flex items-center justify-center min-h-[50vh]'>
                <div className='text-center'>
                    <p className='text-red-600 text-lg mb-4'>{error}</p>
                    <button
                        onClick={() => navigate('/')}
                        className='px-6 py-2 bg-primary text-white rounded hover:bg-primary-dull transition-all'
                    >
                        Go Back Home
                    </button>
                </div>
            </div>
        )
    }

    if (!hotel) {
        return (
            <div className='py-28 px-4 md:px-16 lg:px-24 xl:px-32 flex items-center justify-center min-h-[50vh]'>
                <div className='text-center'>
                    <p className='text-gray-600 text-lg mb-4'>Hotel not found</p>
                    <button
                        onClick={() => navigate('/')}
                        className='px-6 py-2 bg-primary text-white rounded hover:bg-primary-dull transition-all'
                    >
                        Go Back Home
                    </button>
                </div>
            </div>
        )
    }

    return (
        <div className='py-28 md:py-35 px-4 md:px-16 lg:px-24 xl:px-32'>
            {/* Hotel Header */}
            <div className='flex flex-col md:flex-row items-start md:items-center gap-2 mb-4'>
                <h1 className='text-3xl md:text-4xl font-playfair'>{hotel.name}</h1>
                <p className='text-xs font-inter py-1.5 px-3 text-white bg-orange-500 rounded-full'>Featured Hotel</p>
            </div>

            {/* Hotel Rating */}
            <div className='flex items-center gap-1 mt-2'>
                <StarRating />
                <p className='ml-2'>200+ reviews</p>
            </div>

            {/* Hotel Address */}
            <div className='flex items-center gap-1 text-gray-500 mt-2'>
                <img src={assets.locationIcon} alt="location-icon" />
                <span>{hotel.address}</span>
            </div>

            {/* Hotel Contact */}
            <div className='flex items-center gap-1 text-gray-500 mt-1'>
                <span>📞</span>
                <span>{hotel.contact}</span>
            </div>

            {/* Hotel Image */}
            <div className='mt-6'>
                <img
                    src={(rooms && rooms.length > 0 && rooms[0].images && rooms[0].images.length > 0) ? rooms[0].images[0] : (hotel.image || assets.roomImg1)}
                    alt={hotel.name}
                    className='w-full h-64 md:h-80 object-cover rounded-lg shadow-md'
                    onError={(e) => e.target.src = assets.roomImg1}
                />
            </div>

            {/* Hotel Description */}
            <div className='mt-6'>
                <p className='text-gray-600 text-lg leading-relaxed'>
                    Experience luxury and comfort at {hotel.name}, located in the heart of {hotel.city}.
                    Our hotel offers exceptional service and modern amenities to make your stay unforgettable.
                </p>
            </div>

            {/* Hotel Owner Info */}
            <div className='mt-8 p-4 bg-gray-50 rounded-lg'>
                <h3 className='text-lg font-medium mb-2'>Hosted by</h3>
                <div className='flex items-center gap-3'>
                    <img
                        src={hotel.owner?.image || assets.userIcon}
                        alt="Host"
                        className='h-12 w-12 rounded-full object-cover border-2 border-gray-200'
                        onError={(e) => {
                            e.target.src = assets.userIcon;
                        }}
                    />
                    <div>
                        <p className='font-medium text-gray-900'>{
                            hotel.owner?.firstName && hotel.owner?.lastName 
                                ? `${hotel.owner.firstName} ${hotel.owner.lastName}`
                                : hotel.owner?.username && hotel.owner.username !== 'User'
                                ? hotel.owner.username
                                : hotel.owner?.email?.split('@')[0] || 'Hotel Owner'
                        }</p>
                        <p className='text-sm text-gray-600'>{hotel.owner?.email}</p>
                    </div>
                </div>
            </div>

            {/* Available Rooms */}
            <div className='mt-12'>
                <h2 className='text-2xl font-playfair mb-6'>Available Rooms</h2>
                {rooms.length > 0 ? (
                    <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
                        {rooms.map((room) => (
                            <div key={room._id} className='bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-all'>
                                <img
                                    src={room.images?.[0] || assets.roomImg1}
                                    alt={room.roomType}
                                    className='w-full h-48 object-cover'
                                    onError={(e) => e.target.src = assets.roomImg1}
                                />
                                <div className='p-4'>
                                    <h3 className='text-lg font-medium mb-2'>{room.roomType}</h3>
                                    <p className='text-gray-600 text-sm mb-3'>{room.description || 'Comfortable room with modern amenities'}</p>

                                    <div className='flex flex-wrap gap-1 mb-3'>
                                        {room.amenities?.slice(0, 3).map((amenity, index) => (
                                            <span key={index} className='text-xs bg-gray-100 px-2 py-1 rounded'>
                                                {amenity}
                                            </span>
                                        ))}
                                        {room.amenities?.length > 3 && (
                                            <span className='text-xs text-gray-500'>
                                                +{room.amenities.length - 3} more
                                            </span>
                                        )}
                                    </div>

                                    <div className='flex items-center justify-between'>
                                        <p className='text-xl font-bold text-primary'>₹{room.pricePerNight}/night</p>
                                        <Link
                                            to={`/rooms/${room._id}`}
                                            onClick={() => scrollTo(0, 0)}
                                            className='px-4 py-2 bg-primary text-white rounded hover:bg-primary-dull transition-all text-sm'
                                        >
                                            View Details
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className='text-center py-12'>
                        <p className='text-gray-600 mb-4'>No rooms available at the moment</p>
                        <button
                            onClick={() => navigate('/')}
                            className='px-6 py-2 bg-primary text-white rounded hover:bg-primary-dull transition-all'
                        >
                            Browse Other Hotels
                        </button>
                    </div>
                )}
            </div>

            {/* Hotel Amenities */}
            <div className='mt-12'>
                <h2 className='text-2xl font-playfair mb-6'>Hotel Amenities</h2>
                <div className='grid grid-cols-2 md:grid-cols-4 gap-4'>
                    <div className='flex items-center gap-2 p-3 bg-gray-50 rounded'>
                        <img src={assets.freeWifiIcon} alt="WiFi" className='w-5 h-5' />
                        <span className='text-sm'>Free WiFi</span>
                    </div>
                    <div className='flex items-center gap-2 p-3 bg-gray-50 rounded'>
                        <img src={assets.poolIcon} alt="Pool" className='w-5 h-5' />
                        <span className='text-sm'>Swimming Pool</span>
                    </div>
                    <div className='flex items-center gap-2 p-3 bg-gray-50 rounded'>
                        <img src={assets.roomServiceIcon} alt="Room Service" className='w-5 h-5' />
                        <span className='text-sm'>Room Service</span>
                    </div>
                    <div className='flex items-center gap-2 p-3 bg-gray-50 rounded'>
                        <img src={assets.freeBreakfastIcon} alt="Breakfast" className='w-5 h-5' />
                        <span className='text-sm'>Free Breakfast</span>
                    </div>
                </div>
            </div>

            {/* Hotel Location Map */}
            <div className='mt-12'>
                <h2 className='text-2xl font-playfair mb-6'>Hotel Location</h2>
                <MapComponent address={hotel.address} city={hotel.city} />
            </div>

            {/* Guest Reviews Section */}
            <div className='mt-12'>
                <h2 className='text-2xl font-playfair mb-6'>Guest Reviews & Feedback</h2>
                
                {/* Review Form */}
                <ReviewForm 
                    hotelId={id} 
                    onReviewSubmitted={(review) => setNewReview(review)} 
                />
                
                {/* Display Reviews */}
                <div className='mt-8'>
                    <UserReviews hotelId={id} newReview={newReview} />
                </div>
            </div>

            {/* Contact Hotel */}
            <div className='mt-12 text-center'>
                <h2 className='text-2xl font-playfair mb-4'>Ready to Book?</h2>
                <p className='text-gray-600 mb-6'>Contact us directly or book a room online</p>
                <div className='flex flex-col sm:flex-row gap-4 justify-center'>
                    <button className='px-8 py-3 bg-primary text-white rounded hover:bg-primary-dull transition-all'>
                        Call Now: {hotel.contact}
                    </button>
                    <button
                        onClick={() => navigate('/')}
                        className='px-8 py-3 border border-primary text-primary rounded hover:bg-primary hover:text-white transition-all'
                    >
                        Back to Hotels
                    </button>
                </div>
            </div>
        </div>
    )
}

export default HotelDetails
