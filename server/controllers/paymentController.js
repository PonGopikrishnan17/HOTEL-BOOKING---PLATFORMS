import Razorpay from 'razorpay';
import Booking from '../models/Booking.js';
import crypto from 'crypto';
import path from 'path';

// Helper: Basic auth header for Razorpay REST
const getRazorpayAuthHeader = () => {
    const id = process.env.RAZORPAY_KEY_ID;
    const secret = process.env.RAZORPAY_KEY_SECRET;
    const token = Buffer.from(`${id}:${secret}`).toString('base64');
    return `Basic ${token}`;
};

const RZP_API = 'https://api.razorpay.com/v1';

// Lazy initialization of Razorpay to avoid serverless cold start issues
let razorpayInstance = null;

const getRazorpayInstance = () => {
    if (!razorpayInstance) {
        const keyId = process.env.RAZORPAY_KEY_ID?.trim();
        const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();

        if (!keyId || !keySecret) {
            throw new Error('Razorpay credentials not configured. Please set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET environment variables.');
        }

        razorpayInstance = new Razorpay({
            key_id: keyId,
            key_secret: keySecret,
        });
    }
    return razorpayInstance;
};

// Create Razorpay order for booking payment
export const createPaymentOrder = async (req, res) => {
    try {
        const { bookingId } = req.body;
        const userId = req.user._id;

        // Find the booking
        const booking = await Booking.findById(bookingId).populate('room hotel');
        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        // Check if booking belongs to user
        if (booking.user.toString() !== userId.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Unauthorized access to booking'
            });
        }

        // Check if booking is already paid
        if (booking.isPaid) {
            return res.status(400).json({
                success: false,
                message: 'Booking is already paid'
            });
        }

        // Create Razorpay order
        const options = {
            amount: booking.totalPrice * 100, // Amount in paisa
            currency: 'INR',
            receipt: booking.orderReference,
            payment_capture: 1, // Auto capture
            notes: {
                bookingId: booking._id.toString(),
                userId: userId.toString(),
                hotelName: booking.hotel.name,
                roomType: booking.room.roomType
            }
        };

        const razorpay = getRazorpayInstance();
        const order = await razorpay.orders.create(options);

        // Update booking with order details
        booking.razorpayOrderId = order.id;
        await booking.save();

        res.json({
            success: true,
            order: {
                id: order.id,
                amount: order.amount,
                currency: order.currency,
                receipt: order.receipt
            },
            booking: {
                id: booking._id,
                reference: booking.orderReference,
                totalPrice: booking.totalPrice
            },
            razorpayKeyId: process.env.RAZORPAY_KEY_ID
        });

    } catch (error) {
        console.error('Payment order creation failed:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create payment order',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// Verify payment and update booking status
export const verifyPayment = async (req, res) => {
    try {
        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature,
            bookingId
        } = req.body;

        // Verify payment signature
        const sign = razorpay_order_id + '|' + razorpay_payment_id;
        const expectedSign = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
            .update(sign.toString())
            .digest('hex');

        if (razorpay_signature !== expectedSign) {
            return res.status(400).json({
                success: false,
                message: 'Payment verification failed'
            });
        }

        // Find and update booking
        const booking = await Booking.findById(bookingId);
        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        // Update booking payment details
        booking.isPaid = true;
        booking.status = 'paid';
        booking.paymentDetails = {
            razorpayOrderId: razorpay_order_id,
            razorpayPaymentId: razorpay_payment_id,
            razorpaySignature: razorpay_signature,
            paidAt: new Date()
        };
        booking.paidAt = new Date();

        await booking.save();

        res.json({
            success: true,
            message: 'Payment verified and booking updated successfully',
            booking: {
                id: booking._id,
                reference: booking.orderReference,
                status: booking.status,
                isPaid: booking.isPaid,
                paidAt: booking.paidAt
            }
        });

    } catch (error) {
        console.error('Payment verification failed:', error);
        res.status(500).json({
            success: false,
            message: 'Payment verification failed',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// Get payment status for a booking
export const getPaymentStatus = async (req, res) => {
    try {
        const { bookingId } = req.params;
        const userId = req.user._id;

        const booking = await Booking.findById(bookingId);
        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        // Check if booking belongs to user
        if (booking.user.toString() !== userId.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Unauthorized access to booking'
            });
        }

        res.json({
            success: true,
            paymentStatus: {
                isPaid: booking.isPaid,
                status: booking.status,
                paidAt: booking.paidAt,
                razorpayOrderId: booking.razorpayOrderId,
                razorpayPaymentId: booking.paymentDetails?.razorpayPaymentId
            }
        });

    } catch (error) {
        console.error('Error fetching payment status:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch payment status'
        });
    }
};

// ==================== QR CODE (Test Mode) ====================
// Create a single-use UPI QR code and return image URL
export const createQrCode = async (req, res) => {
    try {
        const { amount = 100, description = 'Test QR Payment', reference } = req.query || {};

        // Convert INR to paisa (Razorpay expects the smallest unit)
        const paymentAmount = Math.max(1, Math.round(Number(amount) * 100));

        const body = {
            type: 'upi_qr',
            name: 'QuickStay Test QR',
            usage: 'single_use',
            fixed_amount: true,
            payment_amount: paymentAmount,
            description,
            close_after_payment: true,
            notes: {
                reference: reference || `qr_${Date.now()}`,
                env: process.env.NODE_ENV || 'development'
            }
        };

        const resp = await fetch(`${RZP_API}/qr_codes`, {
            method: 'POST',
            headers: {
                'Authorization': getRazorpayAuthHeader(),
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(body)
        });

        const data = await resp.json();
        if (!resp.ok) {
            return res.status(400).json({ success: false, message: 'Failed to create QR code', error: data });
        }

        // Typical response has fields: id, status, image_url, qr_string
        res.json({
            success: true,
            id: data.id,
            status: data.status,
            imageUrl: data.image_url,
            amount: paymentAmount,
            currency: 'INR',
            raw: data
        });
    } catch (error) {
        console.error('QR create failed:', error);
        res.status(500).json({ success: false, message: 'QR creation error', error: error.message });
    }
};

// Check QR code payment status by QR ID
export const checkQrStatus = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id) return res.status(400).json({ success: false, message: 'QR id is required' });

        // Fetch QR details
        const qrResp = await fetch(`${RZP_API}/qr_codes/${id}`, {
            headers: { 'Authorization': getRazorpayAuthHeader() }
        });
        const qr = await qrResp.json();

        // Fetch payments made to this QR
        const payResp = await fetch(`${RZP_API}/qr_codes/${id}/payments`, {
            headers: { 'Authorization': getRazorpayAuthHeader() }
        });
        const paymentsData = await payResp.json();
        const items = Array.isArray(paymentsData.items) ? paymentsData.items : [];

        // Consider paid if any payment is captured or authorized
        const successful = items.find(p => ['captured', 'authorized'].includes(p.status));

        res.json({
            success: true,
            id,
            qrStatus: qr.status,
            payments: items.map(p => ({ id: p.id, amount: p.amount, status: p.status, method: p.method })),
            isPaid: Boolean(successful),
            paidPaymentId: successful?.id || null,
            raw: { qr, payments: paymentsData }
        });
    } catch (error) {
        console.error('QR status check failed:', error);
        res.status(500).json({ success: false, message: 'Failed to check QR status', error: error.message });
    }
};
