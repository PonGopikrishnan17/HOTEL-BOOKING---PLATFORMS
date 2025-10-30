import express from "express";
import Review from "../models/Review.js";
import Hotel from "../models/Hotel.js";
import User from "../models/User.js";
import { protect } from "../middleware/authMiddleware.js";
import { sendAdminNotification } from "../services/emailServices.js";

const reviewRouter = express.Router();

// Get recent approved reviews for testimonials page
reviewRouter.get("/recent", async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 10;
        
        const reviews = await Review.find({ 
            isApproved: true,
            isPending: false
        })
        .populate('user', 'firstName lastName username email image')
        .populate('hotel', 'name city')
        .sort({ approvedAt: -1, createdAt: -1 })
        .limit(limit);

        res.json({ 
            success: true, 
            reviews: reviews.map(review => ({
                _id: review._id,
                rating: review.rating,
                comment: review.comment,
                createdAt: review.createdAt,
                approvedAt: review.approvedAt,
                hotelName: review.hotel?.name,
                reviewType: review.reviewType,
                user: {
                    name: review.user?.firstName && review.user?.lastName 
                        ? `${review.user.firstName} ${review.user.lastName}`
                        : review.user?.username || review.userName,
                    email: review.user?.email || review.userEmail,
                    image: review.user?.image || review.userImage
                }
            }))
        });
    } catch (error) {
        console.error("Error fetching recent reviews:", error);
        res.status(500).json({ 
            success: false, 
            message: "Failed to fetch recent reviews" 
        });
    }
});

// Get all approved reviews for a hotel
reviewRouter.get("/hotel/:hotelId", async (req, res) => {
    try {
        const { hotelId } = req.params;
        
        const reviews = await Review.find({ 
            hotel: hotelId, 
            isApproved: true 
        })
        .populate('user', 'firstName lastName username email image')
        .sort({ createdAt: -1 });

        res.json({ 
            success: true, 
            reviews: reviews.map(review => ({
                _id: review._id,
                rating: review.rating,
                comment: review.comment,
                createdAt: review.createdAt,
                user: {
                    name: review.user?.firstName && review.user?.lastName 
                        ? `${review.user.firstName} ${review.user.lastName}`
                        : review.user?.username || review.userName,
                    email: review.user?.email || review.userEmail,
                    image: review.user?.image
                }
            }))
        });
    } catch (error) {
        console.error("Error fetching reviews:", error);
        res.status(500).json({ 
            success: false, 
            message: "Failed to fetch reviews" 
        });
    }
});

// Submit a new review
reviewRouter.post("/submit", protect, async (req, res) => {
    try {
        const { hotelId, rating, comment } = req.body;
        const userId = req.user._id;

        // Validate input
        if (!rating || !comment) {
            return res.status(400).json({
                success: false,
                message: "Rating and comment are required"
            });
        }

        if (rating < 1 || rating > 5) {
            return res.status(400).json({
                success: false,
                message: "Rating must be between 1 and 5"
            });
        }

        // Get user details
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // Handle cases where user email might be empty
        const userEmail = user.email || `user_${userId}@quickstay.temp`;
        const displayName = user.firstName && user.lastName
            ? `${user.firstName} ${user.lastName}`
            : user.username || userEmail.split('@')[0];

        let hotel = null;

        // If hotelId is provided and not "general", check if hotel exists
        if (hotelId && hotelId !== "general") {
            hotel = await Hotel.findById(hotelId);
            if (!hotel) {
                return res.status(404).json({
                    success: false,
                    message: "Hotel not found"
                });
            }
        }
        // Removed restrictions - users can now submit multiple reviews

        // Create new review
        const newReview = new Review({
            hotel: hotelId && hotelId !== "general" ? hotelId : null,
            user: userId,
            userName: displayName,
            userEmail: userEmail,
            userImage: user.image || "",
            rating: parseInt(rating),
            comment: comment.trim(),
            isApproved: false, // Require admin approval
            isPending: true,
            reviewType: hotelId && hotelId !== "general" ? 'hotel' : 'general'
        });

        await newReview.save();

        // Send email notification to admins about new feedback
        try {
            await sendAdminNotification({
                type: 'NEW_FEEDBACK',
                reviewId: newReview._id,
                userName: displayName,
                userEmail: userEmail,
                rating: rating,
                comment: comment,
                reviewType: newReview.reviewType,
                hotelName: hotel?.name || 'General Feedback'
            });
        } catch (emailError) {
            console.error('Failed to send admin notification:', emailError);
            // Don't fail the review submission if email fails
        }

        // Update hotel's average rating only if it's a hotel-specific review and there are approved reviews
        if (hotel) {
            try {
                const allReviews = await Review.find({
                    hotel: hotelId,
                    isApproved: true
                });

                if (allReviews.length > 0) {
                    const avgRating = allReviews.reduce((sum, review) => sum + review.rating, 0) / allReviews.length;

                    await Hotel.findByIdAndUpdate(hotelId, {
                        rating: Math.round(avgRating * 10) / 10 // Round to 1 decimal place
                    });
                }
            } catch (hotelUpdateError) {
                console.error('Failed to update hotel rating:', hotelUpdateError);
                // Don't fail the review submission if hotel rating update fails
            }
        }

        res.json({
            success: true,
            message: "Review submitted successfully! It will appear after admin approval.",
            review: {
                _id: newReview._id,
                rating: newReview.rating,
                comment: newReview.comment,
                createdAt: newReview.createdAt,
                isPending: newReview.isPending,
                hotelName: hotel?.name,
                reviewType: newReview.reviewType,
                user: {
                    name: displayName,
                    email: userEmail,
                    image: user.image || ""
                }
            }
        });
    } catch (error) {
        console.error("Error submitting review:", error);
        res.status(500).json({
            success: false,
            message: "Failed to submit review"
        });
    }
});

// Get all reviews for admin (including pending)
reviewRouter.get("/admin/all", protect, async (req, res) => {
    try {
        const reviews = await Review.find()
            .populate('hotel', 'name')
            .populate('user', 'firstName lastName username email')
            .sort({ createdAt: -1 });

        res.json({ 
            success: true, 
            reviews 
        });
    } catch (error) {
        console.error("Error fetching all reviews:", error);
        res.status(500).json({ 
            success: false, 
            message: "Failed to fetch reviews" 
        });
    }
});

// Get all pending reviews for admin
reviewRouter.get("/admin/pending", protect, async (req, res) => {
    try {
        // Check if user is admin
        if (req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: "Access denied. Admin only."
            });
        }

        const reviews = await Review.find({ 
            isPending: true 
        })
        .populate('user', 'firstName lastName username email image')
        .populate('hotel', 'name city')
        .sort({ createdAt: -1 });

        res.json({ 
            success: true, 
            reviews: reviews.map(review => ({
                _id: review._id,
                rating: review.rating,
                comment: review.comment,
                createdAt: review.createdAt,
                reviewType: review.reviewType,
                hotelName: review.hotel?.name,
                user: {
                    name: review.user?.firstName && review.user?.lastName 
                        ? `${review.user.firstName} ${review.user.lastName}`
                        : review.user?.username || review.userName,
                    email: review.user?.email || review.userEmail,
                    image: review.user?.image || review.userImage
                }
            }))
        });
    } catch (error) {
        console.error("Error fetching pending reviews:", error);
        res.status(500).json({ 
            success: false, 
            message: "Failed to fetch pending reviews" 
        });
    }
});

// Approve/reject review (admin only)
reviewRouter.patch("/admin/:reviewId", protect, async (req, res) => {
    try {
        // Check if user is admin
        if (req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: "Access denied. Admin only."
            });
        }

        const { reviewId } = req.params;
        const { action, adminNotes, editedComment } = req.body;

        if (!['approve', 'reject'].includes(action)) {
            return res.status(400).json({
                success: false,
                message: "Action must be 'approve' or 'reject'"
            });
        }

        const review = await Review.findById(reviewId);
        if (!review) {
            return res.status(404).json({
                success: false,
                message: "Review not found"
            });
        }

        if (action === 'approve') {
            review.isApproved = true;
            review.isPending = false;
            review.approvedBy = req.user._id;
            review.approvedAt = new Date();
            
            // Allow admin to edit comment before approval
            if (editedComment && editedComment.trim()) {
                review.comment = editedComment.trim();
            }
        } else {
            review.isApproved = false;
            review.isPending = false;
        }

        if (adminNotes) {
            review.adminNotes = adminNotes;
        }

        await review.save();

        res.json({
            success: true,
            message: `Review ${action}d successfully`
        });
    } catch (error) {
        console.error("Error updating review:", error);
        res.status(500).json({
            success: false,
            message: "Failed to update review"
        });
    }
});

export default reviewRouter;