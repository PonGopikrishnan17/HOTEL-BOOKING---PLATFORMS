import mongoose from 'mongoose';
import connectDB from '../configs/db.js';

const { adminsConnection } = await connectDB();

const adminSchema = new mongoose.Schema({
    _id: {
        type: String,
        required: true
    },
    email: {
        type: String,
        default: '',
        unique: true
    },
    username: {
        type: String,
        required: true
    },
    image: {
        type: String,
        default: ""
    },
    role: {
        type: String,
        enum: ['admin'],
        default: 'admin'
    },
    accountType: {
        type: String,
        enum: ['STATIC_ADMIN'],
        default: 'STATIC_ADMIN'
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

const Admin = adminsConnection.model('Admin', adminSchema);

export default Admin;
