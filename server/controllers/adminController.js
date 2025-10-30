import User from '../models/User.js';
import Hotel from '../models/Hotel.js';
import Booking from '../models/Booking.js';

const getAdminDashboard = async (req, res) => {
    try {
        const userId = req.user.id;
        const user = await User.findById(userId);

        if (!user || user.role !== 'admin') {
            return res.status(403).json({ success: false, message: 'Access denied. Admin role required.' });
        }

        // Fetch total bookings
        const totalBookings = await Booking.countDocuments();

        // Fetch total revenue from all bookings
        const allBookings = await Booking.find().populate('room');
        const totalRevenue = allBookings.reduce((sum, booking) => sum + (booking.totalPrice || 0), 0);

        // Fetch recent bookings (last 50)
        const recentBookings = await Booking.find()
            .populate("room hotel user")
            .sort({ createdAt: -1 })
            .limit(50);

        const dashboardData = {
            totalBookings,
            totalRevenue,
            bookings: recentBookings.map(booking => ({
                user: { username: booking.user.username },
                room: { roomType: booking.room.roomType },
                totalPrice: booking.totalPrice,
                isPaid: booking.isPaid
            }))
        };

        res.json({ success: true, dashboardData });
    } catch (error) {
        console.error('Error fetching admin dashboard:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

const getRecommendedHotels = async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ success: false, message: 'Access denied. Admin role required.' });
        }

        const recommendedHotels = await Hotel.find({ isRecommended: true, status: 'approved' })
            .populate('owner', 'username email')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            hotels: recommendedHotels,
            message: `Found ${recommendedHotels.length} recommended hotel(s)`
        });
    } catch (error) {
        console.error('Error fetching recommended hotels:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

const addToRecommended = async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ success: false, message: 'Access denied. Admin role required.' });
        }

        const { hotelId } = req.params;

        const hotel = await Hotel.findByIdAndUpdate(
            hotelId,
            { isRecommended: true },
            { new: true }
        );

        if (!hotel) {
            return res.status(404).json({ success: false, message: 'Hotel not found' });
        }

        res.json({
            success: true,
            message: 'Hotel added to recommended list',
            hotel
        });
    } catch (error) {
        console.error('Error adding hotel to recommended:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

const removeFromRecommended = async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ success: false, message: 'Access denied. Admin role required.' });
        }

        const { hotelId } = req.params;

        const hotel = await Hotel.findByIdAndUpdate(
            hotelId,
            { isRecommended: false },
            { new: true }
        );

        if (!hotel) {
            return res.status(404).json({ success: false, message: 'Hotel not found' });
        }

        res.json({
            success: true,
            message: 'Hotel removed from recommended list',
            hotel
        });
    } catch (error) {
        console.error('Error removing hotel from recommended:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

const getAdminBookings = async (req, res) => {
    try {
        const userId = req.user.id;
        const user = await User.findById(userId);

        if (!user || user.role !== 'admin') {
            return res.status(403).json({ success: false, message: 'Access denied. Admin role required.' });
        }

        const page = parseInt(req.query.page) || 1;
        const limit = 10; // Bookings per page
        const skip = (page - 1) * limit;

        // Fetch total bookings count
        const totalBookings = await Booking.countDocuments();

        // Fetch bookings with pagination
        const bookings = await Booking.find()
            .populate('room hotel user')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const totalPages = Math.ceil(totalBookings / limit);

        res.json({
            success: true,
            bookings,
            pagination: {
                currentPage: page,
                totalPages,
                totalBookings,
                hasNext: page < totalPages,
                hasPrev: page > 1
            }
        });
    } catch (error) {
        console.error('Error fetching admin bookings:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

export default { getAdminDashboard, getRecommendedHotels, addToRecommended, removeFromRecommended, getAdminBookings };
