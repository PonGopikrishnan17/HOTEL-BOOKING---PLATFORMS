import React from 'react'
import { useNavigate } from 'react-router-dom'

const BookingConfirmation = ({ booking, onClose }) => {
    const navigate = useNavigate()

    if (!booking) return null

    return (
<div
    className="fixed inset-0 flex items-center justify-center z-50 p-4 backdrop-blur-sm"
    style={{
        backgroundImage: `url('${booking.hotelImage}')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
    }}
>
    {/* Dark overlay */}
    <div className="absolute inset-0 bg-black bg-opacity-60"></div>
    <div className="relative bg-white rounded-2xl p-8 w-full max-w-2xl shadow-2xl transform transition-all duration-300 z-10">
        {/* Header */}
        <div className="text-center mb-8">
            <img src={booking.hotelImage} alt={booking.hotelName} className="mx-auto rounded-lg mb-4 max-h-40 object-cover" />
            <h2 className="text-3xl font-bold text-gray-800 mb-2">Booking Confirmed!</h2>
            <p className="text-gray-600">Your reservation has been successfully processed</p>
        </div>

                {/* Booking Details */}
                <div className="bg-gradient-to-r from-blue-100 to-purple-100 rounded-xl p-6 mb-6 shadow-lg border border-purple-300">
                    <h3 className="text-xl font-semibold text-gray-800 mb-4">Booking Details</h3>
                    
                    <div className="grid md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                            <div>
                                <p className="text-sm text-gray-600 font-medium">Booking ID</p>
                                <p className="font-mono text-sm bg-white px-3 py-2 rounded-lg">{booking.id}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600 font-medium">Hotel</p>
                                <p className="font-semibold">{booking.hotelName}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600 font-medium">Room Type</p>
                                <p className="font-semibold">{booking.roomType}</p>
                            </div>
                        </div>
                        
                        <div className="space-y-4">
                            <div>
                                <p className="text-sm text-gray-600 font-medium">Check-in</p>
                                <p className="font-semibold">{new Date(booking.checkInDate).toLocaleDateString()}</p>
                                <p className="text-sm text-blue-600">at {booking.checkInTime || '15:00'}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600 font-medium">Check-out</p>
                                <p className="font-semibold">{new Date(booking.checkOutDate).toLocaleDateString()}</p>
                                <p className="text-sm text-blue-600">by {booking.checkOutTime || '11:00'}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600 font-medium">Contact Details</p>
                                <p className="font-semibold">{booking.guestDetails?.primaryGuestPhone || 'Not provided'}</p>
                                <p className="text-sm text-gray-500">{booking.guestDetails?.primaryGuestEmail || 'Not provided'}</p>
                            </div>
                        </div>
                    </div>

                    {/* Payment Info */}
                    <div className="border-t border-purple-300 pt-4 mt-6">
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <p className="text-sm text-gray-600 font-medium">Payment Method</p>
                                <p className="font-semibold text-purple-700">{booking.paymentMethod}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-sm text-gray-600 font-medium">Total Amount</p>
                                <p className="text-2xl font-bold text-purple-900">₹{booking.totalPrice}</p>
                            </div>
                        </div>

                        {booking.paymentMethod === 'Pay Online' && booking.paymentId && (
                            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                                <div className="flex items-center gap-2 mb-2">
                                    <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                    </svg>
                                    <p className="text-green-800 font-semibold">Payment Successful</p>
                                </div>
                                <p className="text-green-700 text-sm">Payment ID: <span className="font-mono">{booking.paymentId}</span></p>
                            </div>
                        )}

                        {booking.paymentMethod === 'Pay At Hotel' && (
                            <div className="bg-amber-50 border border-amber-300 rounded-lg p-4">
                                <div className="flex items-center gap-2 mb-2">
                                    <svg className="w-5 h-5 text-amber-600" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                    </svg>
                                    <p className="text-amber-900 font-semibold">Payment at Hotel</p>
                                </div>
                                <p className="text-amber-800 text-sm">Please pay ₹{booking.totalPrice} at the hotel during check-in</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-4">
                    <button
                        onClick={() => navigate('/my-bookings')}
                        className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white py-3 px-6 rounded-xl transition-all duration-300 font-medium shadow-lg hover:shadow-xl transform hover:scale-105"
                    >
                        View All Bookings
                    </button>
                    <button
                        onClick={onClose}
                        className="px-6 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors font-medium"
                    >
                        Close
                    </button>
                </div>

                {/* Additional Info */}
                <div className="mt-6 p-4 bg-purple-50 rounded-xl">
                    <p className="text-sm text-purple-700">
                        <strong>Important:</strong> Please arrive at the hotel with a valid ID. 
                        If you need to cancel or modify your booking, please contact us at least 24 hours before check-in.
                    </p>
                </div>
            </div>
        </div>
    )
}

export default BookingConfirmation