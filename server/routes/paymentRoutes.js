import express from 'express';
import {
    createPaymentOrder,
    verifyPayment,
    getPaymentStatus,
    createQrCode,
    checkQrStatus
} from '../controllers/paymentController.js';
import { protect } from '../middleware/authMiddleware.js';

const paymentRouter = express.Router();

// Payment endpoints
paymentRouter.post('/create-order', protect, createPaymentOrder);
paymentRouter.post('/verify-payment', protect, verifyPayment);
paymentRouter.get('/status/:bookingId', protect, getPaymentStatus);

// QR Code (public test endpoints)
paymentRouter.get('/create-qr', createQrCode);
paymentRouter.get('/check-qr/:id', checkQrStatus);

export default paymentRouter;
