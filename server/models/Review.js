import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema({
    hotel: {
        type: mongoose.Schema.Types.ObjectId, 
        ref: "Hotel", 
        default: null // Allow null for general reviews
    },
    user: {
        type: String,
        ref: "User",
        required: true
    },
    userName: {
        type: String,
        required: true
    },
    userEmail: {
        type: String,
        required: true
    },
    userImage: {
        type: String,
        default: ""
    },
    rating: {
        type: Number,
        required: true,
        min: 1,
        max: 5
    },
    comment: {
        type: String,
        required: true,
        maxLength: 500
    },
    isApproved: {
        type: Boolean,
        default: false // Require admin approval
    },
    isPending: {
        type: Boolean,
        default: true // New field to track pending status
    },
    adminNotes: {
        type: String,
        default: ""
    },
    approvedBy: {
        type: String,
        ref: "User",
        default: null
    },
    approvedAt: {
        type: Date,
        default: null
    },
    reviewType: {
        type: String,
        enum: ['hotel', 'general'], // Specify review type
        default: 'general'
    }
}, { timestamps: true });

const Review = mongoose.model("Review", reviewSchema);

export default Review;