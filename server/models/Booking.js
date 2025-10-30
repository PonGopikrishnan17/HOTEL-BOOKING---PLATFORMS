import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema({
    user: { type: String, ref: "User", required: true },
    room: { type: String, ref: "Room", required: true },
    hotel: { type: String, ref: "Hotel", required: true },
    
    // Booking Details
    checkInDate: { type: Date, required: true },
    checkOutDate: { type: Date, required: true },
    checkInTime: { type: String, default: '15:00' }, // Check-in time (24-hour format)
    checkOutTime: { type: String, default: '11:00' }, // Check-out time (24-hour format)
    guests: { type: Number, required: true, min: 1 },

    // Payment Method
    paymentMethod: {
        type: String,
        enum: ['pay_at_hotel', 'online'],
        required: true,
        default: 'pay_at_hotel'
    },
    
    // Pricing Information
    totalPrice: { type: Number, required: true },
    priceBreakdown: {
        pricePerNight: { type: Number, required: true },
        nights: { type: Number, required: true },
        guests: { type: Number, required: true },
        extraGuestFee: { type: Number, default: 0 },
        taxPercentage: { type: Number, default: 18 },
        platformFee: { type: Number, default: 99 }
    },
    
    // Booking Status
    status: {
        type: String,
        enum: ["pending", "confirmed", "paid", "cancelled", "completed", "checked-in", "checked-out"],
        default: "confirmed",
    },

    // Order Management
    orderReference: {
        type: String,
        sparse: true
    },

    // Timestamps
    confirmedAt: Date,
    
    // Additional Features
    specialRequests: String,
    guestDetails: {
        primaryGuestName: String,
        primaryGuestPhone: String,
        primaryGuestEmail: String
    },
    
    // Audit Trail
    cancellationReason: String,
    cancelledAt: Date,
    refundDetails: {
        amount: Number,
        refundId: String,
        processedAt: Date,
        reason: String
    }

}, { 
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Indexes for performance
bookingSchema.index({ user: 1, createdAt: -1 });
bookingSchema.index({ hotel: 1, createdAt: -1 });
bookingSchema.index({ room: 1, checkInDate: 1, checkOutDate: 1 });
bookingSchema.index({ status: 1 });
// Removed duplicate index on orderReference to fix Mongoose warning

// Virtual for booking duration
bookingSchema.virtual('nights').get(function() {
    if (this.checkInDate && this.checkOutDate) {
        return Math.ceil((this.checkOutDate - this.checkInDate) / (1000 * 60 * 60 * 24));
    }
    return 0;
});

// Virtual for total guests display
bookingSchema.virtual('guestSummary').get(function() {
    return `${this.guests} Guest${this.guests > 1 ? 's' : ''}`;
});

// Pre-save middleware
bookingSchema.pre('save', function(next) {
    // Generate order reference if not exists
    if (!this.orderReference && this.isNew) {
        this.orderReference = `HB_${Date.now()}_${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    }
    
    // Set confirmedAt when status changes to confirmed
    if (this.isModified('status') && this.status === 'confirmed' && !this.confirmedAt) {
        this.confirmedAt = new Date();
    }
    
    next();
});

// Static methods
bookingSchema.statics.findActiveBookings = function(roomId, checkIn, checkOut) {
    return this.find({
        room: roomId,
        status: { $in: ['confirmed', 'checked-in'] },
        $or: [
            {
                checkInDate: { $lt: checkOut },
                checkOutDate: { $gt: checkIn }
            }
        ]
    });
};

const Booking = mongoose.model("Booking", bookingSchema);

export default Booking;