import mongoose from "mongoose";

const hotelSchema = new mongoose.Schema({
    name: { type: String, required: true },
    address: { type: String, required: true },
    contact: { type: String, required: true },
    owner: { type: String, required: true, ref: "User" },
    city: { type: String, required: true },
    image: { type: String, default: "" }, // Hotel image URL
    description: { type: String, default: "A beautiful hotel offering comfortable stays with modern amenities." },
    
    // Hotel Policies
    checkInPolicy: {
        standardTime: { type: String, default: '15:00' }, // Standard check-in time
        earliestTime: { type: String, default: '15:00' }, // Earliest possible check-in
        latestTime: { type: String, default: '23:00' }    // Latest check-in time
    },
    checkOutPolicy: {
        standardTime: { type: String, default: '11:00' }, // Standard check-out time
        latestTime: { type: String, default: '12:00' },   // Latest free check-out
        extendedCheckout: { 
            available: { type: Boolean, default: true },
            fee: { type: Number, default: 500 }           // Late checkout fee
        }
    },
    
    // Hotel Features
    amenities: {
        type: [String],
        default: ['Free WiFi', 'Room Service', 'Air Conditioning']
    },
    rating: { type: Number, default: 4.0, min: 0, max: 5 },
    
    status: {
        type: String,
        enum: ["pending", "approved", "rejected"],
        default: "pending"
    },
    adminNotes: { type: String, default: "" }, // For admin feedback
    approvedAt: { type: Date }, // When it was approved
    approvedBy: { type: String, ref: "User" }, // Which admin approved it
    isRecommended: { type: Boolean, default: false }, // For admin to mark extra recommended hotels

}, { timestamps: true });

const Hotel = mongoose.model("Hotel", hotelSchema);

export default Hotel;
