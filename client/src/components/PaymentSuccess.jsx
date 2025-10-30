import React from 'react'
import { assets } from '../assets/assets'

const PaymentSuccess = ({ booking, onClose }) => {
    if (!booking) return null

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl p-8 max-w-lg w-full max-h-[90vh] overflow-y-auto">
                <div className="text-center">
                    {/* Success Icon */}
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <svg className="w-10 h-10 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                    </div>

                    {/* Success Message */}
                    <h2 className="text-3xl font-bold text-gray-900 mb-2">Payment Successful!</h2>
                    <p className="text-gray-600 mb-8">Your booking has been confirmed and you will receive a confirmation email shortly.</p>

                    {/* Booking Details Card */}
                    <div className="bg-gray-50 rounded-xl p-6 mb-6 text-left space-y-4">
                        <div className="border-b border-gray-200 pb-4">
                            <h3 className="text-lg font-semibold text-gray-900 mb-3">Booking Details</h3>
                            
                            <div className="space-y-3">
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Booking ID:</span>
                                    <span className="font-mono text-sm bg-gray-200 px-2 py-1 rounded">
                                        {booking.reference || booking.id}
                                    </span>
                                </div>
                                
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Hotel:</span>
                                    <span className="font-medium">{booking.hotelName}</span>
                                </div>
                                
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Room Type:</span>
                                    <span className="font-medium">{booking.roomType}</span>
                                </div>
                                
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Check-in:</span>
                                    <span className="font-medium">
                                        {new Date(booking.checkInDate).toLocaleDateString('en-IN', {
                                            weekday: 'short',
                                            year: 'numeric',
                                            month: 'short',
                                            day: 'numeric'
                                        })}
                                    </span>
                                </div>
                                
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Check-out:</span>
                                    <span className="font-medium">
                                        {new Date(booking.checkOutDate).toLocaleDateString('en-IN', {
                                            weekday: 'short',
                                            year: 'numeric',
                                            month: 'short',
                                            day: 'numeric'
                                        })}
                                    </span>
                                </div>
                                
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Guests:</span>
                                    <span className="font-medium">{booking.guests} Guest{booking.guests > 1 ? 's' : ''}</span>
                                </div>
                            </div>
                        </div>

                        {/* Payment Details */}
                        <div className="space-y-3">
                            <h4 className="font-semibold text-gray-900">Payment Information</h4>
                            
                            {booking.paymentDetails && (
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Payment Method:</span>
                                    <span className="font-medium capitalize">{booking.paymentDetails.method}</span>
                                </div>
                            )}
                            
                            {booking.paymentId && (
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Payment ID:</span>
                                    <span className="font-mono text-sm bg-gray-200 px-2 py-1 rounded">
                                        {booking.paymentId.substring(0, 15)}...
                                    </span>
                                </div>
                            )}
                            
                            <div className="flex justify-between text-lg font-semibold">
                                <span className="text-gray-900">Total Paid:</span>
                                <span className="text-green-600">₹{booking.totalPrice?.toLocaleString('en-IN')}</span>
                            </div>
                        </div>
                    </div>

                    {/* Important Information */}
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 text-left">
                        <div className="flex items-start space-x-3">
                            <div className="flex-shrink-0">
                                <svg className="w-5 h-5 text-blue-500 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <div className="text-sm">
                                <p className="font-medium text-blue-900 mb-1">Important Information:</p>
                                <ul className="text-blue-800 space-y-1">
                                    <li>• Please arrive at the hotel with a valid government ID</li>
                                    <li>• Free cancellation up to 24 hours before check-in</li>
                                    <li>• Check-in time: 2:00 PM | Check-out time: 11:00 AM</li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col sm:flex-row gap-3">
                        <button
                            onClick={() => window.location.href = '/my-bookings'}
                            className="flex-1 bg-green-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-green-700 transition-colors"
                        >
                            View All Bookings
                        </button>
                        
                        <button
                            onClick={onClose}
                            className="flex-1 bg-gray-100 text-gray-800 py-3 px-6 rounded-lg font-medium hover:bg-gray-200 transition-colors"
                        >
                            Continue Browsing
                        </button>
                    </div>

                    {/* Support Contact */}
                    <div className="mt-6 pt-4 border-t border-gray-200">
                        <p className="text-sm text-gray-500">
                            Need help? Contact us at{' '}
                            <a href="mailto:quickstay559@gmail.com" className="text-blue-600 hover:text-blue-700">
                                quickstay559@gmail.com
                            </a>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default PaymentSuccess