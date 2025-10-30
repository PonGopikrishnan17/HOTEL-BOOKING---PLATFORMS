import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { assets, facilityIcons } from '../assets/assets'
import StarRating from '../components/StarRating'
import { useAppContext } from '../context/AppContext'
import toast from 'react-hot-toast'

const RoomDetails = () => {
    const { id } = useParams()
    const { rooms, getToken, axios, navigate, user } = useAppContext()
    const [room, setRoom] = useState(null)
    const [mainImage, setMainImage] = useState(null)
    const [checkInDate, setCheckInDate] = useState('')
    const [checkOutDate, setCheckOutDate] = useState('')
    const [checkInTime, setCheckInTime] = useState('15:00') // Default 3 PM
    const [checkOutTime, setCheckOutTime] = useState('11:00') // Default 11 AM
    const [guests, setGuests] = useState(1)
    const [phoneNumber, setPhoneNumber] = useState('')
    const [phoneError, setPhoneError] = useState('')
    
    // Availability and booking states
    const [availability, setAvailability] = useState(null)
    const [isCheckingAvailability, setIsCheckingAvailability] = useState(false)
    const [pricing, setPricing] = useState(null)
    
    // Booking states
    const [paymentMethod, setPaymentMethod] = useState('pay_at_hotel')
    const [isBooking, setIsBooking] = useState(false)
    const [isProcessingPayment, setIsProcessingPayment] = useState(false)
    const [bookingComplete, setBookingComplete] = useState(null)

    // Set minimum dates
    useEffect(() => {
        const today = new Date()
        const tomorrow = new Date(today)
        tomorrow.setDate(tomorrow.getDate() + 1)
        
        if (!checkInDate) {
            setCheckInDate(today.toISOString().split('T')[0])
        }
        if (!checkOutDate) {
            setCheckOutDate(tomorrow.toISOString().split('T')[0])
        }
    }, [])

    // Check availability function
    const checkAvailability = async () => {
        if (!checkInDate || !checkOutDate) {
            toast.error('Please select check-in and check-out dates')
            return
        }

        if (new Date(checkInDate) >= new Date(checkOutDate)) {
            toast.error('Check-out date must be after check-in date')
            return
        }

        if (new Date(checkInDate) < new Date().setHours(0, 0, 0, 0)) {
            toast.error('Check-in date cannot be in the past')
            return
        }

        setIsCheckingAvailability(true)
        try {
            const { data } = await axios.post('/api/bookings/check-availability', {
                room: id,
                checkInDate,
                checkOutDate
            })

            if (data.success) {
                setAvailability({
                    available: data.isAvailable,
                    message: data.message
                })
                
                if (data.isAvailable) {
                    // Calculate pricing
                    const nights = Math.ceil((new Date(checkOutDate) - new Date(checkInDate)) / (1000 * 60 * 60 * 24))
                    const basePrice = room.pricePerNight * nights
                    const guestSurcharge = guests > 2 ? (guests - 2) * 500 * nights : 0
                    const subtotal = basePrice + guestSurcharge
                    const taxes = Math.round(subtotal * 0.18)
                    const platformFee = 99
                    const totalAmount = subtotal + taxes + platformFee

                    setPricing({
                        basePrice,
                        nights,
                        guestSurcharge,
                        subtotal,
                        taxes,
                        platformFee,
                        totalAmount,
                        pricePerNight: room.pricePerNight
                    })
                    
                    toast.success('Room is available!')
                } else {
                    setPricing(null)
                    toast.error(data.message || 'Room is not available for selected dates')
                }
            } else {
                toast.error(data.message || 'Failed to check availability')
            }
        } catch (error) {
            console.error('Availability check error:', error)
            toast.error('Failed to check availability. Please try again.')
        } finally {
            setIsCheckingAvailability(false)
        }
    }


    // Phone number validation
    const validatePhoneNumber = (phone) => {
        // International phone number regex - supports formats like +91XXXXXXXXXX, +1XXXXXXXXXX, etc.
        const phoneRegex = /^(\+\d{1,3})?\s?-?\s?\(?(\d{1,4})\)?\s?-?\s?(\d{1,4})\s?-?\s?(\d{1,9})$/;
        const indianMobileRegex = /^(\+91|91|0)?[6-9]\d{9}$/;
        
        if (!phone) return false;
        
        // Remove all spaces, dashes, and parentheses for validation
        const cleanPhone = phone.replace(/[\s\-\(\)]/g, '');
        
        // Check if it's a valid Indian mobile number or international format
        return indianMobileRegex.test(cleanPhone) || phoneRegex.test(phone);
    };

    // Create booking directly (pay at hotel)
    const createBooking = async () => {
        if (!user) {
            toast.error('Please log in to book a room')
            navigate('/login')
            return
        }

        if (!availability?.available) {
            toast.error('Room not available for selected dates')
            return
        }

        if (!phoneNumber) {
            toast.error('Phone number is required for booking')
            setPhoneError('Phone number is required')
            return
        }

        if (!validatePhoneNumber(phoneNumber)) {
            toast.error('Please enter a valid phone number')
            setPhoneError('Please enter a valid phone number (e.g., +91 9876543210)')
            return
        }

        setIsBooking(true)
        try {
            const { data } = await axios.post('/api/bookings/create-booking', {
                roomId: id,
                checkInDate,
                checkOutDate,
                checkInTime,
                checkOutTime,
                guests,
                phoneNumber,
                paymentMethod: 'pay_at_hotel'
            }, {
                headers: { Authorization: `Bearer ${await getToken()}` }
            })

            if (data.success) {
                toast.success('Booking confirmed successfully!')
                setBookingComplete(data.booking)
                setShowBill(false)
            } else {
                toast.error(data.message || 'Failed to create booking')
            }
        } catch (error) {
            console.error('Booking creation error:', error)
            const errorMsg = error.response?.data?.message || 'Failed to create booking'
            toast.error(errorMsg)
        } finally {
            setIsBooking(false)
        }
    }

    // New state for showing bill modal
    const [showBill, setShowBill] = React.useState(false)

    // Show bill modal on Book Now click if pay at hotel
    const handleBookNowClick = () => {
        if (paymentMethod === 'pay_at_hotel') {
            setShowBill(true)
        } else {
            createBooking()
        }
    }

    // Initiate online payment
    const initiatePayment = async () => {
        if (!user) {
            toast.error('Please log in to proceed with payment')
            navigate('/login')
            return
        }

        if (!availability?.available) {
            toast.error('Room not available for selected dates')
            return
        }

        if (!window.Razorpay) {
            toast.error('Payment gateway not loaded. Please try again.')
            return
        }

        setIsProcessingPayment(true)
        try {
            const { data } = await axios.post('/api/bookings/create-payment-order', {
                roomId: id,
                checkInDate,
                checkOutDate,
                checkInTime,
                checkOutTime,
                guests,
                phoneNumber,
                paymentMethod: 'online'
            }, {
                headers: { Authorization: `Bearer ${await getToken()}` }
            })

            if (data.success) {
                const options = {
                    key: data.key,
                    amount: data.order.amount,
                    currency: data.order.currency,
                    name: 'Hotel Booking Platform',
                    description: `Booking for ${room.roomType} at ${room.hotel.name}`,
                    order_id: data.order.id,
                    handler: async function (response) {
                        try {
                            const verifyResponse = await axios.post('/api/bookings/verify-payment', {
                                razorpay_order_id: response.razorpay_order_id,
                                razorpay_payment_id: response.razorpay_payment_id,
                                razorpay_signature: response.razorpay_signature
                            }, {
                                headers: { Authorization: `Bearer ${await getToken()}` }
                            })

                            if (verifyResponse.data.success) {
                                toast.success('Payment successful! Booking confirmed.')
                                setBookingComplete(verifyResponse.data.booking)
                            } else {
                                toast.error('Payment verification failed')
                            }
                        } catch (error) {
                            console.error('Payment verification error:', error)
                            toast.error('Payment verification failed')
                        }
                    },
                    prefill: {
                        name: user.name || '',
                        email: user.email || '',
                        contact: user.phone || ''
                    },
                    theme: {
                        color: '#2563eb'
                    }
                }

                const rzp = new window.Razorpay(options)
                rzp.open()
            } else {
                toast.error(data.message || 'Failed to initiate payment')
            }
        } catch (error) {
            console.error('Payment initiation error:', error)
            toast.error('Failed to initiate payment. Please try again.')
        } finally {
            setIsProcessingPayment(false)
        }
    }

    useEffect(() => {
        const roomData = rooms.find(room => room._id === id)
        if (roomData) {
            setRoom(roomData)
            setMainImage(roomData.images[0])
            
            // Set hotel-specific check-in/out times if available
            if (roomData.hotel.checkInPolicy?.standardTime) {
                setCheckInTime(roomData.hotel.checkInPolicy.standardTime)
            }
            if (roomData.hotel.checkOutPolicy?.standardTime) {
                setCheckOutTime(roomData.hotel.checkOutPolicy.standardTime)
            }
        }
    }, [rooms, id])

    // Reset availability when dates or guests change
    useEffect(() => {
        setAvailability(null)
        setPricing(null)
    }, [checkInDate, checkOutDate, guests])

    // Load Razorpay script
    useEffect(() => {
        if (paymentMethod === 'online' && typeof window !== 'undefined') {
            const script = document.createElement('script')
            script.src = 'https://checkout.razorpay.com/v1/checkout.js'
            script.async = true
            script.onload = () => {
                console.log('Razorpay script loaded')
            }
            document.body.appendChild(script)

            return () => {
                document.body.removeChild(script)
            }
        }
    }, [paymentMethod])

    if (!room) {
        return (
            <div className="py-28 px-4 md:px-16 lg:px-24 xl:px-32">
                <div className="animate-pulse">
                    <div className="h-8 bg-gray-300 rounded w-1/2 mb-4"></div>
                    <div className="h-4 bg-gray-300 rounded w-1/4 mb-6"></div>
                    <div className="h-64 bg-gray-300 rounded"></div>
                </div>
            </div>
        )
    }

    return (
        <div className='py-28 md:py-35 px-4 md:px-16 lg:px-24 xl:px-32'>
            {/* Booking Complete Modal */}
{bookingComplete && (
    <div
        className="fixed inset-0 flex items-center justify-center z-50 p-4"
        style={{
            backgroundColor: 'white',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            backgroundAttachment: 'fixed',
            filter: 'brightness(1)'
        }}
    >
            {/* Dark overlay */}
            <div className="absolute inset-0 bg-black bg-opacity-60"></div>
            <div className="relative bg-white rounded-2xl p-8 max-w-lg w-full z-10">
                <div className="text-center">
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">Booking Confirmed!</h3>
                    <p className="text-gray-600 mb-6">Your booking is confirmed.</p>
                    
                    <div className="bg-gray-50 rounded-lg p-4 mb-6 text-left">
                        <h4 className="font-semibold mb-2">Booking Details</h4>
                        <p><strong>Reference:</strong> {bookingComplete.reference}</p>
                        <p><strong>Hotel:</strong> {bookingComplete.hotelName}</p>
                        <p><strong>Room:</strong> {bookingComplete.roomType}</p>
                        <p><strong>Check-in:</strong> {new Date(bookingComplete.checkInDate).toLocaleDateString()} at {bookingComplete.checkInTime}</p>
                        <p><strong>Check-out:</strong> {new Date(bookingComplete.checkOutDate).toLocaleDateString()} by {bookingComplete.checkOutTime}</p>
                        <p><strong>Contact:</strong> {bookingComplete.guestDetails?.primaryGuestPhone}</p>
                        <p><strong>Total:</strong> ₹{bookingComplete.totalPrice}</p>
                        
                        {bookingComplete.notifications && (
                            <div className="mt-3 pt-3 border-t">
                                <p className="text-sm text-green-600">
                                    📧 {bookingComplete.notifications.emailSent ? 'Email sent' : 'Email not sent'} • 
                                    📱 {bookingComplete.notifications.smsSent ? 'SMS sent' : 'SMS not sent'}
                                </p>
                            </div>
                        )}
                    </div>
                    
                    <button
                        onClick={() => navigate('/my-bookings')}
                        className="w-full bg-green-600 text-white py-3 rounded-lg font-medium hover:bg-green-700 transition"
                    >
                        View My Bookings
                    </button>
                </div>
            </div>
        </div>
    )}


            {/* Bill Display Modal for Pay at Hotel */}
            {showBill && pricing && (
                <div className="fixed inset-0 bg-black bg-opacity-50 pt-28 pb-11 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl p-8 max-w-lg w-full shadow-lg">
                        <h3 className="text-2xl font-bold text-gray-900 mb-4 text-center">Booking Summary</h3>
                        <img src={room.images[0]} alt={room.hotel.name} className="w-full h-48 object-cover rounded-lg mb-4" />
                        <div className="text-left space-y-2 mb-6">
                            <p><strong>Hotel:</strong> {room.hotel.name}</p>
                            <p><strong>Room Type:</strong> {room.roomType}</p>
                            <p><strong>Check-in:</strong> {new Date(checkInDate).toLocaleDateString()} at {checkInTime}</p>
                            <p><strong>Check-out:</strong> {new Date(checkOutDate).toLocaleDateString()} at {checkOutTime}</p>
                            <p><strong>Guests:</strong> {guests}</p>
                            <p><strong>Contact:</strong> {phoneNumber}</p>
                        </div>
                        <div className="bg-gray-50 rounded-lg p-4 space-y-2 text-sm mb-6">
                            <div className="flex justify-between">
                                <span>₹{pricing.pricePerNight} × {pricing.nights} nights</span>
                                <span>₹{pricing.basePrice}</span>
                            </div>
                            {pricing.guestSurcharge > 0 && (
                                <div className="flex justify-between">
                                    <span>Extra guest fee</span>
                                    <span>₹{pricing.guestSurcharge}</span>
                                </div>
                            )}
                            <div className="flex justify-between">
                                <span>Taxes (18%)</span>
                                <span>₹{pricing.taxes}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Platform fee</span>
                                <span>₹{pricing.platformFee}</span>
                            </div>
                            <div className="border-t pt-2 flex justify-between font-semibold">
                                <span>Total</span>
                                <span>₹{pricing.totalAmount}</span>
                            </div>
                        </div>
                        <div className="flex gap-4">
                            <button
                                onClick={() => {
                                    createBooking()
                                }}
                                disabled={isBooking}
                                className="flex-1 bg-green-600 text-white py-3 rounded-lg font-medium hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isBooking ? 'Booking...' : 'Confirm Booking'}
                            </button>
                            <button
                                onClick={() => setShowBill(false)}
                                className="flex-1 border border-gray-300 py-3 rounded-lg font-medium hover:bg-gray-100 transition"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}



            {/* Room Header */}
            <div className='flex flex-col md:flex-row items-start md:items-center gap-2'>
                <h1 className='text-3xl md:text-4xl font-playfair'>
                    {room.hotel.name} <span className='font-inter text-sm'>({room.roomType})</span>
                </h1>
                <p className='text-xs font-inter py-1.5 px-3 text-white bg-orange-500 rounded-full'>Special Offer</p>
            </div>

            {/* Rating */}
            <div className='flex items-center gap-1 mt-2'>
                <StarRating />
                <p className='ml-2'>200+ reviews</p>
            </div>

            {/* Address */}
            <div className='flex items-center gap-1 text-gray-500 mt-2'>
                <img src={assets.locationIcon} alt="location-icon" />
                <span>{room.hotel.address}</span>
            </div>

            {/* Availability Status */}
            {availability && (
                <div className={`mt-4 p-3 rounded-lg text-center font-medium ${
                    availability.available 
                        ? 'bg-green-100 text-green-800 border border-green-300' 
                        : 'bg-red-100 text-red-800 border border-red-300'
                }`}>
                    {availability.message}
                </div>
            )}

            {/* Images Section */}
            <div className='flex flex-col lg:flex-row mt-6 gap-6'>
                <div className='lg:w-1/2 w-full'>
                    <img 
                        src={mainImage || assets.roomImg1} 
                        alt="Room Image"
                        className='w-full h-80 rounded-xl shadow-lg object-cover' 
                        onError={(e) => e.target.src = assets.roomImg1}
                    />
                </div>
                <div className='grid grid-cols-2 gap-4 lg:w-1/2 w-full'>
                    {room?.images && room.images.length > 1 ? room.images.slice(1, 5).map((image, index) => (
                        <img 
                            onClick={() => setMainImage(image)}
                            key={index} 
                            src={image} 
                            alt="Room Image" 
                            className={`w-full h-36 rounded-xl shadow-md object-cover cursor-pointer transition-all ${
                                mainImage === image ? 'ring-4 ring-orange-500' : 'hover:ring-2 ring-gray-300'
                            }`} 
                            onError={(e) => e.target.src = assets.roomImg1}
                        />
                    )) : (
                        <div className="col-span-2 flex items-center justify-center h-36 bg-gray-100 rounded-xl">
                            <p className='text-gray-500'>No additional images available</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Room Details and Booking Form */}
            <div className='flex flex-col xl:flex-row gap-10 mt-10'>
                {/* Room Information */}
                <div className='xl:w-2/3'>
                    <div className='mb-8'>
                        <h1 className='text-3xl md:text-4xl font-playfair mb-4'>Experience Luxury Like Never Before</h1>
                        <p className='text-gray-600 mb-6'>This {room.roomType} offers a perfect blend of comfort and elegance, featuring modern amenities and stunning views.</p>
                        
                        {/* Amenities */}
                        <div className='flex flex-wrap gap-3'>
                            {room.amenities.map((amenity, index) => (
                                <div key={index} className='flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition'>
                                    <img src={facilityIcons[amenity]} alt={amenity} className='w-5 h-5'/>
                                    <span className='text-sm font-medium'>{amenity}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* About Section */}
                    <div className='mb-8'>
                        <h2 className='text-2xl font-playfair mb-4'>About this room</h2>
                        <p className='text-gray-600 leading-relaxed'>
                            Enjoy a spacious {room.roomType} with all the comforts of home. Perfect for families or couples 
                            looking for a relaxing stay. The room features modern furnishings, premium bedding, and all 
                            essential amenities to ensure a comfortable and memorable experience.
                        </p>
                    </div>

                    {/* Hotel Policies */}
                    <div className='mb-8 bg-blue-50 rounded-xl p-6'>
                        <h2 className='text-xl font-playfair mb-4 text-blue-900'>Hotel Policies</h2>
                        <div className='grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-700'>
                            <div>
                                <h3 className='font-semibold text-blue-800 mb-2'>Check-in Time</h3>
                                <p>Standard: {room.hotel.checkInPolicy?.standardTime || '15:00'} onwards</p>
                                <p className='text-sm text-gray-600'>Please arrive after the standard check-in time</p>
                            </div>
                            <div>
                                <h3 className='font-semibold text-blue-800 mb-2'>Check-out Time</h3>
                                <p>Standard: {room.hotel.checkOutPolicy?.standardTime || '11:00'} </p>
                                {room.hotel.checkOutPolicy?.extendedCheckout?.available && (
                                    <p className='text-sm text-gray-600'>
                                        Late checkout: ₹{room.hotel.checkOutPolicy.extendedCheckout.fee} (until {room.hotel.checkOutPolicy?.latestTime || '12:00'})
                                    </p>
                                )}
                            </div>
                        </div>
                        <div className='mt-4 text-sm text-gray-600'>
                            <p>💡 <strong>Tip:</strong> Contact the hotel for early check-in requests or special arrangements.</p>
                        </div>
                    </div>
                </div>

                {/* Booking Form */}
                <div className='xl:w-1/3'>
                    <div className='sticky top-24 bg-white border border-gray-200 rounded-2xl p-6 shadow-lg'>
                        <div className='flex justify-between items-center mb-6'>
                            <span className='text-2xl font-bold text-gray-900'>₹{room.pricePerNight}</span>
                            <span className='text-gray-600'>/night</span>
                        </div>

                        <div className='space-y-4'>
                            {/* Date and Time Inputs */}
                            <div className='space-y-4'>
                                {/* Check-in Date and Time */}
                                <div className='grid grid-cols-2 gap-3'>
                                    <div>
                                        <label className='block text-sm font-medium text-gray-700 mb-1'>Check-in Date</label>
                                        <input
                                            type="date"
                                            value={checkInDate}
                                            onChange={(e) => setCheckInDate(e.target.value)}
                                            min={new Date().toISOString().split('T')[0]}
                                            className='w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                                        />
                                    </div>
                                    <div>
                                        <label className='block text-sm font-medium text-gray-700 mb-1'>Check-in Time</label>
                                        <select
                                            value={checkInTime}
                                            onChange={(e) => setCheckInTime(e.target.value)}
                                            className='w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                                        >
                                            <option value="15:00">3:00 PM</option>
                                            <option value="15:30">3:30 PM</option>
                                            <option value="16:00">4:00 PM</option>
                                            <option value="16:30">4:30 PM</option>
                                            <option value="17:00">5:00 PM</option>
                                            <option value="17:30">5:30 PM</option>
                                            <option value="18:00">6:00 PM</option>
                                        </select>
                                    </div>
                                </div>

                                {/* Check-out Date and Time */}
                                <div className='grid grid-cols-2 gap-3'>
                                    <div>
                                        <label className='block text-sm font-medium text-gray-700 mb-1'>Check-out Date</label>
                                        <input
                                            type="date"
                                            value={checkOutDate}
                                            onChange={(e) => setCheckOutDate(e.target.value)}
                                            min={checkInDate || new Date().toISOString().split('T')[0]}
                                            className='w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                                        />
                                    </div>
                                    <div>
                                        <label className='block text-sm font-medium text-gray-700 mb-1'>Check-out Time</label>
                                        <select
                                            value={checkOutTime}
                                            onChange={(e) => setCheckOutTime(e.target.value)}
                                            className='w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                                        >
                                            <option value="08:00">8:00 AM</option>
                                            <option value="09:00">9:00 AM</option>
                                            <option value="10:00">10:00 AM</option>
                                            <option value="11:00">11:00 AM</option>
                                            <option value="12:00">12:00 PM</option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                            {/* Guests */}
                            <div>
                                <label className='block text-sm font-medium text-gray-700 mb-1'>Guests</label>
                                <select
                                    value={guests}
                                    onChange={(e) => setGuests(parseInt(e.target.value))}
                                    className='w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                                >
                                    {[1, 2, 3, 4, 5, 6].map(num => (
                                        <option key={num} value={num}>
                                            {num} Guest{num > 1 ? 's' : ''}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Phone Number */}
                            <div>
                                <label className='block text-sm font-medium text-gray-700 mb-1'>
                                    Phone Number <span className='text-red-500'>*</span>
                                </label>
                                <input
                                    type="tel"
                                    value={phoneNumber}
                                    onChange={(e) => {
                                        setPhoneNumber(e.target.value);
                                        if (phoneError) setPhoneError('');
                                    }}
                                    placeholder="+91 9876543210"
                                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                                        phoneError ? 'border-red-500' : 'border-gray-300'
                                    }`}
                                />
                                {phoneError && (
                                    <p className='text-red-500 text-xs mt-1'>{phoneError}</p>
                                )}
                                <p className='text-gray-500 text-xs mt-1'>
                                    We'll use this to send booking confirmations and updates
                                </p>
                            </div>

                            {/* Payment Method */}
                            {/* Removed payment method selection as per user request */}

                            {/* Price Breakdown */}
                            {pricing && (
                                <div className='bg-gray-50 rounded-lg p-4 space-y-2 text-sm'>
                                    <div className='flex justify-between'>
                                        <span>₹{pricing.pricePerNight} × {pricing.nights} nights</span>
                                        <span>₹{pricing.basePrice}</span>
                                    </div>
                                    {pricing.guestSurcharge > 0 && (
                                        <div className='flex justify-between'>
                                            <span>Extra guest fee</span>
                                            <span>₹{pricing.guestSurcharge}</span>
                                        </div>
                                    )}
                                    <div className='flex justify-between'>
                                        <span>Taxes (18%)</span>
                                        <span>₹{pricing.taxes}</span>
                                    </div>
                                    <div className='flex justify-between'>
                                        <span>Platform fee</span>
                                        <span>₹{pricing.platformFee}</span>
                                    </div>
                                    <div className='border-t pt-2 flex justify-between font-semibold'>
                                        <span>Total</span>
                                        <span>₹{pricing.totalAmount}</span>
                                    </div>
                                </div>
                            )}

                            {/* Action Buttons */}
                            {!availability ? (
                                <button
                                    onClick={checkAvailability}
                                    disabled={isCheckingAvailability}
                                    className='w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed'
                                >
                                    {isCheckingAvailability ? 'Checking...' : 'Check Availability'}
                                </button>
                            ) : availability.available ? (
                                paymentMethod === 'online' ? (
                                    <button
                                        onClick={initiatePayment}
                                        disabled={isProcessingPayment}
                                        className='w-full bg-green-600 text-white py-3 rounded-lg font-medium hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed'
                                    >
                                        {isProcessingPayment ? 'Processing Payment...' : 'Pay Online'}
                                    </button>
                            ) : (
                                    <button
                                        onClick={handleBookNowClick}
                                        disabled={isBooking}
                                        className='w-full bg-green-600 text-white py-3 rounded-lg font-medium hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed'
                                    >
                                        {isBooking ? 'Booking...' : 'Book Now'}
                                    </button>
                                )
                            ) : (
                                <button
                                    onClick={checkAvailability}
                                    className='w-full bg-gray-600 text-white py-3 rounded-lg font-medium hover:bg-gray-700 transition'
                                >
                                    Try Different Dates
                                </button>
                            )}
                        </div>

                        <div className='mt-4 text-xs text-gray-500 text-center'>
                            Free cancellation up to 24 hours before check-in
                        </div>
                    </div>
                </div>
            </div>
        </div>
)
}

export default RoomDetails 

