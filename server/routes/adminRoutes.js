import express from 'express';
import adminController from '../controllers/adminController.js';
const { getAdminDashboard, getRecommendedHotels, addToRecommended, removeFromRecommended, getAdminBookings } = adminController;
import { registerHotel, getOwnerHotels, updateHotel, deleteHotel } from '../controllers/hotelController.js';
import { createRoom, getOwnerRooms, updateRoom, deleteRoom } from '../controllers/roomController.js';
import { protect as authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

// All admin routes require authentication and admin role
router.use(authMiddleware);

// Admin dashboard
router.get('/dashboard', getAdminDashboard);

// Admin bookings
router.get('/bookings', getAdminBookings);

// Recommended hotels management
router.get('/recommended-hotels', getRecommendedHotels);
router.put('/recommended-hotels/:hotelId/add', addToRecommended);
router.put('/recommended-hotels/:hotelId/remove', removeFromRecommended);

// Admin hotel management (same as owner)
router.post('/hotels', registerHotel);
router.get('/hotels', getOwnerHotels);
router.put('/hotels/:hotelId', updateHotel);
router.delete('/hotels/:hotelId', deleteHotel);

// Admin room management (same as owner)
router.post('/rooms', createRoom);
router.get('/rooms', getOwnerRooms);
router.put('/rooms/:roomId', updateRoom);
router.delete('/rooms/:roomId', deleteRoom);

export default router;
