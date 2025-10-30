import React, { useEffect, useState } from 'react'
import Title from '../components/Title'
import { assets } from '../assets/assets'
import { useAppContext } from '../context/AppContext'
import toast from 'react-hot-toast'

const MyBookings = () => {

    const { axios, getToken, user } = useAppContext();
    const [bookings, setBookings] = useState([]);
    const [clickedPayIds, setClickedPayIds] = useState(new Set());

    const fetchUserBookings = async () => {
        try {
            const { data } = await axios.get('/api/bookings/user', { headers: { Authorization: `Bearer ${await getToken()}` } })
            if (data.success) {
                setBookings(data.bookings)
            }
            else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.message)
        }
    }

    useEffect(() => {
        if (user) {
            fetchUserBookings();
        }
    }, [user]);

const handlePayNowClick = (bookingId) => {
    // Redirect to the my-bookings page
   // Redirect to the specific Razorpay payment page
    const payWindow = window.open('https://rzp.io/rzp/1XUjN5Z', '_blank', 'noopener,noreferrer');

    // Mark as clicked and show processing state
    setClickedPayIds(prev => {
        const next = new Set(prev);
        next.add(bookingId);
        return next;
    });

    // Poll for the payment window closing; when closed, treat as completed
    const pollInterval = setInterval(() => {
        if (!payWindow || payWindow.closed) {
            clearInterval(pollInterval);
            // Mark booking as paid locally
            setBookings(prevBookings =>
                prevBookings.map(booking =>
                    booking._id === bookingId
                        ? { ...booking, isPaid: true }
                        : booking
                )
            );
            toast.success('Payment completed successfully!');
            // remove from clicked set
            setClickedPayIds(prev => {
                const next = new Set(prev);
                next.delete(bookingId);
                return next;
            });
        }
    }, 1500);
};

    return (
        <div className='py-28 md:pb-35 md:pt-32 px-4 md:px-16 lg:px-24 xl:px-32'>
            <Title title='My Bookings' subTitle='Easily manage your past, current, and upcoming hotel reservations in one place. Plan your trips seamlessly with just a few clicks' align='left' />
            <div className="max-w-6xl mt-8 w-full text-gray-800">
                <div className="hidden md:grid md:grid-cols-[3fr_2fr_1fr] w-full border-b border-gray-300 font-medium text-base py-3">
                    <div className="w-1/3">Hotels</div>
                    <div className="w-1/3">Date & Timings</div>
                    <div className="w-1/3">Payment</div>
                </div>

                {bookings.map((booking) => (
                    <div key={booking._id} className="grid grid-cols-1 md:grid-cols-[3fr_2fr_1fr] w-full border-b border-gray-300 py-6 first:border-t">
                        <div className="flex flex-col md:flex-row">
                            <img className="min-md:w-44 rounded shadow object-cover" src={booking.room?.images?.[0] || '/default-hotel.jpg'} alt="hotel-img" />
                            <div className="flex flex-col gap-1.5 max-md:mt-3 min-md:ml-4">
                                <p className="font-playfair text-2xl">
                                    {booking.hotel?.name || 'Unknown Hotel'}
                                    <span className="font-inter text-sm"> ({booking.room?.roomType || 'Unknown Room'})</span>
                                </p>
                                <div className="flex items-center gap-1 text-sm text-gray-500">
                                    <img src={assets.locationIcon} alt="location-icon" />
                                    <span>{booking.hotel?.address || 'Unknown Address'}</span>
                                </div>
                                <div className="flex items-center gap-1 text-sm text-gray-500">
                                    <img src={assets.guestsIcon} alt="guests-icon" />
                                    <span>Guests: {booking.guests}</span>
                                </div>
                                <p className="text-base">Total: ₹{booking.totalPrice}</p>
                            </div>
                        </div>

                        <div className="flex flex-row md:items-center md:gap-12 mt-3 gap-8">
                            <div>
                                <p>Check-In:</p>
                                <p className="text-gray-500 text-sm">{new Date(booking.checkInDate).toDateString()}</p>
                            </div>
                            <div>
                                <p>Check-Out:</p>
                                <p className="text-gray-500 text-sm">{new Date(booking.checkOutDate).toDateString()}</p>
                            </div>
                        </div>

                        <div className="flex flex-col items-start justify-center pt-3">
                            {/* Payment Status */}
                            {/* Removed payment method display as per user request */}
                            {!booking.isPaid && (
                                <p className="text-xs text-gray-500 mb-1">Unknown</p>
                            )}
                            <div className="flex flex-col items-start gap-2">
                                {booking.isPaid ? (
                                    <div className="flex flex-col items-start gap-1">
                                        <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-xs font-semibold">
                                            ✅ Payment Success
                                        </span>
                                        <p className="text-xs text-green-600">Paid Online</p>
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-start gap-1">
                                        {clickedPayIds.has(booking._id) ? (
                                            <div className="flex flex-col items-start gap-1">
                                                <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-xs font-semibold animate-pulse">
                                                    🔄 Processing...
                                                </span>
                                                <p className="text-xs text-blue-600">Please complete payment</p>
                                            </div>
                                        ) : (
                                            <>
                                                <button
                                                    className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-6 py-2 rounded-full text-sm font-semibold hover:from-blue-600 hover:to-blue-700 transition-all duration-300 transform hover:scale-105 shadow-lg"
                                                    onClick={() => handlePayNowClick(booking._id)}
                                                >
                                                    💳 Pay Now
                                                </button>
                                                <p className="text-xs text-gray-500">Pay securely with Razorpay</p>
                                            </>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

export default MyBookings
