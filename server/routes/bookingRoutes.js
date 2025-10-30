import express from 'express';
import {
    checkAvailabilityAPI,
    createBooking,
    getUserBookings,
    getHotelBookings
} from '../controllers/bookingController.js';
import { protect } from '../middleware/authMiddleware.js';

const bookingRouter = express.Router();

// Test route
bookingRouter.get('/test', (req, res) => res.json({
    message: 'Booking System Active',
    version: '2.0.0',
    timestamp: new Date().toISOString()
}));

// Core booking endpoints
bookingRouter.post('/check-availability', checkAvailabilityAPI);
bookingRouter.post('/create-booking', protect, createBooking);

// User and hotel booking management
bookingRouter.get('/user', protect, getUserBookings);
bookingRouter.get('/hotel', protect, getHotelBookings);

export default bookingRouter;
