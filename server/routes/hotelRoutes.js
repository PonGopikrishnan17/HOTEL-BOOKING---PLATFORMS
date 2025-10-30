import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
    registerHotel,
    getOwnerHotels,
    updateHotel,
    deleteHotel,
    getPendingHotels,
    getAllHotelsAdmin,
    approveHotel,
    rejectHotel,
    getApprovedHotels,
    getFeaturedHotels,
    getRecommendedHotels,
    getHotelById,
    createTestData
} from '../controllers/hotelController.js';

const hotelRouter = express.Router();

// Owner routes
hotelRouter.post('/', protect, registerHotel);
hotelRouter.get('/owner', protect, getOwnerHotels);
hotelRouter.put('/:hotelId', protect, updateHotel);
hotelRouter.delete('/:hotelId', protect, deleteHotel);

// Admin routes
hotelRouter.get('/admin/pending', protect, getPendingHotels);
hotelRouter.get('/admin/all', protect, getAllHotelsAdmin);
hotelRouter.put('/admin/:hotelId/approve', protect, approveHotel);
hotelRouter.put('/admin/:hotelId/reject', protect, rejectHotel);
hotelRouter.post('/admin/test-data', protect, createTestData);

// Public routes
hotelRouter.get('/approved', getApprovedHotels);
hotelRouter.get('/featured', getFeaturedHotels);
hotelRouter.get('/recommended', getRecommendedHotels);
hotelRouter.get('/:hotelId', getHotelById);

export default hotelRouter;

