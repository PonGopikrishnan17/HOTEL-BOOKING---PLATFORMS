import mongoose from 'mongoose';
import User from '../models/User.js';
import dotenv from 'dotenv';

dotenv.config();

const ADMIN_EMAILS = [
    'quickstay559@gmail.com'
];

const promoteAdmins = async () => {
    try {
        // Connect to MongoDB
        await mongoose.connect(`${process.env.MONGODB_URI}/hotel-booking`);
        console.log('Connected to MongoDB');

        for (const email of ADMIN_EMAILS) {
            const user = await User.findOneAndUpdate(
                { email },
                { role: 'admin' },
                { new: true }
            );

            if (user) {
                console.log(`✅ Promoted ${email} to admin. Current role: ${user.role}`);
            } else {
                console.log(`❌ User with email ${email} not found`);
            }
        }

        console.log('Admin promotion script completed');
    } catch (error) {
        console.error('Error promoting admins:', error);
    } finally {
        await mongoose.disconnect();
        console.log('Disconnected from MongoDB');
    }
};

// Run the script
promoteAdmins();
