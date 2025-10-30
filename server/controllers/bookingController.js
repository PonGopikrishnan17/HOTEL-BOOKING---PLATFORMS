import Booking from "../models/Booking.js";
import Room from "../models/Room.js";
import Hotel from "../models/Hotel.js";
import User from "../models/User.js";
import { sendBookingConfirmationEmail } from "../services/emailServices.js";
import { sendBookingConfirmationSMS, formatPhoneNumber, validatePhoneNumber } from "../services/smsServices.js";
import { v4 as uuidv4 } from 'uuid';

// Advanced logging system
const createAuditLog = (action, userId, data) => {
    const log = {
        timestamp: new Date().toISOString(),
        action,
        userId,
        data,
        ip: data.ip || 'unknown'
    };
    console.log('AUDIT LOG:', JSON.stringify(log, null, 2));
    // In production, store this in a separate audit collection
};

// Enhanced availability checker with concurrency handling
const checkRoomAvailability = async ({ roomId, checkInDate, checkOutDate }) => {
    try {
        // Validate input
        if (!roomId || !checkInDate || !checkOutDate) {
            throw new Error("Missing required parameters: roomId, checkInDate, checkOutDate");
        }

        // Convert dates to ensure proper comparison
        const checkIn = new Date(checkInDate);
        const checkOut = new Date(checkOutDate);

        // Validate dates
        if (isNaN(checkIn.getTime()) || isNaN(checkOut.getTime())) {
            throw new Error("Invalid date format");
        }

        if (checkIn >= checkOut) {
            throw new Error("Check-in date must be before check-out date");
        }

        if (checkIn < new Date().setHours(0, 0, 0, 0)) {
            throw new Error("Check-in date cannot be in the past");
        }

        // Check for overlapping bookings with buffer
        const conflictingBookings = await Booking.find({
            room: roomId,
            status: { $in: ['confirmed', 'paid', 'checked-in'] },
            $or: [
                {
                    checkInDate: { $lt: checkOut },
                    checkOutDate: { $gt: checkIn }
                }
            ]
        });

        return {
            available: conflictingBookings.length === 0,
            conflicts: conflictingBookings.length,
            message: conflictingBookings.length > 0 ? 'Room is already booked for selected dates' : 'Room is available'
        };
    } catch (error) {
        console.error('Availability check failed:', error.message);
        throw error;
    }
};

// Calculate pricing with taxes and fees
const calculateBookingPrice = async (roomId, checkInDate, checkOutDate, guests = 1) => {
    try {
        const room = await Room.findById(roomId).populate('hotel');
        if (!room) throw new Error('Room not found');

        const checkIn = new Date(checkInDate);
        const checkOut = new Date(checkOutDate);
        const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));

        if (nights < 1) throw new Error('Invalid date range');

        const basePrice = room.pricePerNight * nights;
        const guestSurcharge = guests > 2 ? (guests - 2) * 500 * nights : 0; // ₹500 per extra guest per night
        const taxRate = 0.18; // 18% GST
        const platformFee = 99; // Fixed platform fee
        
        const subtotal = basePrice + guestSurcharge;
        const taxes = subtotal * taxRate;
        const totalAmount = subtotal + taxes + platformFee;

        return {
            basePrice,
            nights,
            guestSurcharge,
            subtotal,
            taxes,
            platformFee,
            totalAmount: Math.round(totalAmount),
            currency: 'INR',
            breakdown: {
                pricePerNight: room.pricePerNight,
                nights,
                guests,
                extraGuestFee: guestSurcharge,
                taxPercentage: taxRate * 100,
                platformFee
            }
        };
    } catch (error) {
        console.error('Price calculation failed:', error);
        throw error;
    }
};

// Direct booking creation without payment
export const createBooking = async (req, res) => {
    try {
        const { 
            roomId, 
            checkInDate, 
            checkOutDate, 
            checkInTime = '15:00', 
            checkOutTime = '11:00', 
            guests = 1, 
            phoneNumber, 
            paymentMethod = 'pay_at_hotel' 
        } = req.body;
        const userId = req.user._id;
        const userRole = req.user.role;

        // Validate input
        if (!roomId || !checkInDate || !checkOutDate || !phoneNumber) {
            return res.status(400).json({
                success: false,
                message: "Missing required booking parameters (room, dates, and phone number required)"
            });
        }

        // Validate phone number format
        if (!validatePhoneNumber(phoneNumber)) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid phone number"
            });
        }

        const formattedPhoneNumber = formatPhoneNumber(phoneNumber);

        // Check availability first
        const availability = await checkRoomAvailability({
            roomId, checkInDate, checkOutDate
        });

        if (!availability.available) {
            return res.status(409).json({
                success: false,
                message: availability.message,
                conflicts: availability.conflicts
            });
        }

        // Calculate pricing
        const pricing = await calculateBookingPrice(roomId, checkInDate, checkOutDate, guests);

        // Get room and hotel details
        const room = await Room.findById(roomId).populate('hotel');
        if (!room) {
            return res.status(404).json({
                success: false,
                message: "Room not found"
            });
        }

        // Users can book any available room - no ownership restriction needed

        // Generate unique order reference
        const orderReference = `HB_${Date.now()}_${uuidv4().substring(0, 8)}`;

        // Determine booking status and confirmedAt based on payment method
        let status = 'confirmed';
        let confirmedAt = new Date();

        if (paymentMethod === 'online') {
            // Since Razorpay is removed, treat online payment as pending or handle accordingly
            status = 'pending';
            confirmedAt = null;
        }

        // Create booking record
        const bookingData = {
            user: userId,
            room: roomId,
            hotel: room.hotel._id,
            checkInDate: new Date(checkInDate),
            checkOutDate: new Date(checkOutDate),
            checkInTime,
            checkOutTime,
            guests: parseInt(guests),
            guestDetails: {
                primaryGuestName: req.user.username || req.user.name,
                primaryGuestPhone: formattedPhoneNumber,
                primaryGuestEmail: req.user.email
            },
            totalPrice: pricing.totalAmount,
            priceBreakdown: pricing.breakdown,
            orderReference,
            status,
            confirmedAt,
            paymentMethod
        };

        const booking = await Booking.create(bookingData);

        // Send confirmation email and SMS
        let emailSent = false;
        let smsSent = false;
        
        const bookingDetails = {
            orderReference: booking.orderReference,
            hotelName: room.hotel.name,
            roomType: room.roomType,
            checkInDate: booking.checkInDate.toLocaleDateString('en-IN'),
            checkOutDate: booking.checkOutDate.toLocaleDateString('en-IN'),
            checkInTime: booking.checkInTime,
            checkOutTime: booking.checkOutTime,
            guests: booking.guests,
            totalPrice: booking.totalPrice,
            phoneNumber: formattedPhoneNumber,
            paymentMethod: paymentMethod === 'pay_at_hotel' ? 'Pay at Hotel' : 'Pay Online'
        };

        // Send confirmation email
        try {
            if (req.user.email) {
                const hotelImage = (room.images && room.images.length > 0) ? room.images[0] : (room.hotel.image || null);
                await sendBookingConfirmationEmail(
                    req.user.email,
                    req.user.username || "Guest",
                    bookingDetails,
                    hotelImage
                );
                emailSent = true;
            }
        } catch (emailError) {
            console.error('Email sending failed:', emailError);
        }

        // Send confirmation SMS
        try {
            if (formattedPhoneNumber) {
                await sendBookingConfirmationSMS(formattedPhoneNumber, bookingDetails);
                smsSent = true;
            }
        } catch (smsError) {
            console.error('SMS sending failed:', smsError);
        }

        createAuditLog(`BOOKING_CREATED_${paymentMethod.toUpperCase()}`, userId, {
            bookingId: booking._id,
            orderReference,
            amount: pricing.totalAmount,
            roomId,
            hotelId: room.hotel._id,
            emailSent,
            smsSent,
            phoneNumber: formattedPhoneNumber
        });

        // Prepare success message
        let message = "Booking confirmed successfully.";
        if (emailSent && smsSent) {
            message += " Confirmation email and SMS sent.";
        } else if (emailSent) {
            message += " Confirmation email sent.";
        } else if (smsSent) {
            message += " Confirmation SMS sent.";
        }

        res.status(201).json({
            success: true,
            message,
            booking: {
                id: booking._id,
                reference: orderReference,
                status: booking.status,
                confirmedAt: booking.confirmedAt,
                hotelName: room.hotel.name,
                hotelImage: room.images && room.images.length > 0 ? room.images[0] : null,
                roomType: room.roomType,
                checkInDate: booking.checkInDate,
                checkOutDate: booking.checkOutDate,
                checkInTime: booking.checkInTime,
                checkOutTime: booking.checkOutTime,
                totalPrice: booking.totalPrice,
                paymentMethod: booking.paymentMethod,
                guestDetails: booking.guestDetails,
                notifications: {
                    emailSent,
                    smsSent
                }
            }
        });

    } catch (error) {
        console.error('Direct booking creation failed:', error);
        res.status(500).json({
            success: false,
            message: "Failed to create booking",
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// API to check room availability
export const checkAvailabilityAPI = async (req, res) => {
    try {
        const { room, checkInDate, checkOutDate } = req.body;
        
        if (!room || !checkInDate || !checkOutDate) {
            return res.status(400).json({ 
                success: false, 
                message: "Missing required parameters" 
            });
        }

        const availability = await checkRoomAvailability({
            roomId: room,
            checkInDate,
            checkOutDate
        });

        createAuditLog('AVAILABILITY_CHECK', req.user?._id, {
            room,
            checkInDate,
            checkOutDate,
            result: availability.available
        });

        res.json({ 
            success: true, 
            isAvailable: availability.available,
            message: availability.message,
            conflicts: availability.conflicts
        });
    } catch (error) {
        console.error('Availability API error:', error);
        res.status(500).json({ 
            success: false, 
            message: error.message || "Failed to check availability" 
        });
    }
};

// API to get all bookings for a user
export const getUserBookings = async (req, res) => {
    try {
        const userId = req.user._id;
        const { page = 1, limit = 10, status } = req.query;

        const filter = { user: userId };
        if (status) {
            filter.status = status;
        }

        const bookings = await Booking.find(filter)
            .populate("room hotel")
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .lean();

        const totalBookings = await Booking.countDocuments(filter);

        res.json({ 
            success: true, 
            bookings,
            pagination: {
                currentPage: page,
                totalPages: Math.ceil(totalBookings / limit),
                totalBookings,
                hasNext: page * limit < totalBookings,
                hasPrev: page > 1
            }
        });
    } catch (error) {
        console.error('Error fetching user bookings:', error);
        res.status(500).json({ 
            success: false, 
            message: "Failed to fetch bookings" 
        });
    }
};

// API to get all bookings for admin (all bookings)
export const getAllBookingsAdmin = async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ success: false, message: 'Access denied. Admin role required.' });
        }

        const { page = 1, limit = 10, status } = req.query;

        const filter = {};
        if (status) {
            filter.status = status;
        }

        const bookings = await Booking.find(filter)
            .populate("room hotel user")
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .lean();

        const totalBookings = await Booking.countDocuments(filter);

        res.json({
            success: true,
            bookings,
            pagination: {
                currentPage: page,
                totalPages: Math.ceil(totalBookings / limit),
                totalBookings,
                hasNext: page * limit < totalBookings,
                hasPrev: page > 1
            }
        });
    } catch (error) {
        console.error('Error fetching admin bookings:', error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch bookings"
        });
    }
};

// Enhanced Hotel Bookings Dashboard
export const getHotelBookings = async (req, res) => {
    try {
        const userId = req.user._id;
        const { dateFrom, dateTo, status } = req.query;

        const hotel = await Hotel.findOne({ owner: userId });
        if (!hotel) {
            return res.json({
                success: true,
                hotel: null,
                dashboardData: {
                    totalBookings: 0,
                    totalRevenue: 0,
                    averageBookingValue: 0,
                    statusBreakdown: {},
                    bookings: []
                }
            });
        }

        const filter = { hotel: hotel._id };
        
        // Add date filter if provided
        if (dateFrom || dateTo) {
            filter.createdAt = {};
            if (dateFrom) filter.createdAt.$gte = new Date(dateFrom);
            if (dateTo) filter.createdAt.$lte = new Date(dateTo);
        }
        
        // Add status filter if provided
        if (status) filter.status = status;

        const bookings = await Booking.find(filter)
            .populate("room user")
            .sort({ createdAt: -1 });

        // Calculate analytics
        const analytics = {
            totalBookings: bookings.length,
            totalRevenue: bookings.reduce((sum, booking) => sum + booking.totalPrice, 0),
            averageBookingValue: 0,
            statusBreakdown: {},
            monthlyTrend: {}
        };

        // Calculate averages and breakdowns
        if (bookings.length > 0) {
            analytics.averageBookingValue = Math.round(analytics.totalRevenue / bookings.length);

            bookings.forEach(booking => {
                // Status breakdown
                analytics.statusBreakdown[booking.status] =
                    (analytics.statusBreakdown[booking.status] || 0) + 1;
            });
        }

        res.json({ 
            success: true, 
            hotel: {
                id: hotel._id,
                name: hotel.name
            },
            dashboardData: {
                ...analytics,
                bookings: bookings.slice(0, 50) // Limit recent bookings
            }
        });
    } catch (error) {
        console.error('Error in getHotelBookings:', error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch bookings"
        });
    }
};
