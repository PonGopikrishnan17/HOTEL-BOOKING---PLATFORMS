import User from "../models/User.js";
import nodemailer from "nodemailer";

// Email transporter configuration
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.SENDER_EMAIL,
        pass: process.env.SENDER_PASSWORD
    }
});

// Function to send login success email
const sendLoginSuccessEmail = async (userEmail, username, role) => {
    try {
        // Temporarily disabled email sending for development
        console.log(`📧 Email notification skipped for ${userEmail} (${role}) - Development mode`);
        return;
        
        if (!process.env.SENDER_EMAIL || !process.env.SENDER_PASSWORD) {
            console.log('Email credentials not configured, skipping email notification');
            return;
        }

        const roleDisplayName = role === 'hotelOwner' ? 'Hotel Owner' : 
                               role === 'admin' ? 'Administrator' : 'User';
        
        const mailOptions = {
            from: process.env.SENDER_EMAIL,
            to: userEmail,
            subject: `Welcome to Hotel Booking Platform - ${roleDisplayName} Access Granted`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                    <h2 style="color: #333; text-align: center;">🎉 Login Successful!</h2>
                    
                    <div style="background-color: #f8f9fa; padding: 20px; border-radius: 10px; margin: 20px 0;">
                        <h3 style="color: #28a745; margin-bottom: 15px;">Welcome, ${username}!</h3>
                        <p style="color: #666; line-height: 1.6;">
                            You have successfully logged into the Hotel Booking Platform with <strong>${roleDisplayName}</strong> privileges.
                        </p>
                        
                        <div style="background-color: white; padding: 15px; border-radius: 8px; margin: 15px 0;">
                            <h4 style="color: #333; margin-bottom: 10px;">Your Account Details:</h4>
                            <p style="margin: 5px 0;"><strong>Email:</strong> ${userEmail}</p>
                            <p style="margin: 5px 0;"><strong>Role:</strong> ${roleDisplayName}</p>
                            <p style="margin: 5px 0;"><strong>Login Time:</strong> ${new Date().toLocaleString()}</p>
                        </div>
                        
                        <div style="background-color: ${role === 'admin' ? '#dc3545' : role === 'hotelOwner' ? '#28a745' : '#007bff'}; color: white; padding: 15px; border-radius: 8px; margin: 15px 0;">
                            <h4 style="margin-bottom: 10px;">Your Access Level:</h4>
                            ${role === 'admin' ? 
                                '<p>✅ Full platform management<br/>✅ Hotel approval/rejection<br/>✅ System administration<br/>✅ All user features</p>' :
                              role === 'hotelOwner' ? 
                                '<p>✅ Hotel management<br/>✅ Room management<br/>✅ Booking tracking<br/>✅ Hotel registration<br/>✅ All user features</p>' :
                                '<p>✅ Browse hotels<br/>✅ Make bookings<br/>✅ View booking history<br/>✅ Profile management</p>'
                            }
                        </div>
                    </div>
                    
                    <div style="text-align: center; margin: 30px 0;">
                        <p style="color: #666;">
                            Start exploring the platform and enjoy your experience!
                        </p>
                        <p style="color: #999; font-size: 12px; margin-top: 20px;">
                            This is an automated message. Please do not reply to this email.
                        </p>
                    </div>
                </div>
            `
        };

        await transporter.sendMail(mailOptions);
        console.log(`Login success email sent to: ${userEmail} (${roleDisplayName})`);
    } catch (error) {
        console.error('Error sending login email:', error);
        // Don't throw error, just log it so login can continue
    }
};

//Get /api/user

export const getUserData = async (req, res) => {
    try {
        // Add null checks for req.user
        if (!req.user) {
            console.error('getUserData: req.user is null or undefined');
            return res.status(401).json({
                success: false,
                message: "User not found. Please log in again."
            });
        }

        const role = req.user.role || 'user'; // Default to 'user' if role is null/undefined
        const recentSearchedCities = req.user.recentSearchCities || []; // Default to empty array
        const email = req.user.email || ''; // Include email
        const username = req.user.username || 'User'; // Include username
        const image = req.user.image || ''; // Include image
        const firstName = req.user.firstName || ''; // Include firstName
        const lastName = req.user.lastName || ''; // Include lastName
        
        // Create proper display name
        let displayName = username;
        if (firstName && lastName) {
            displayName = `${firstName} ${lastName}`;
        } else if (firstName) {
            displayName = firstName;
        } else if (email && email.includes('@')) {
            // Use the email as display name if no proper name available
            displayName = email;
        } else {
            displayName = username || 'User';
        }

        console.log('getUserData: Successfully fetched user data for:', email || req.user._id);

        res.json({
            success: true,
            role,
            recentSearchedCities,
            email,
            username,
            firstName,
            lastName,
            displayName,
            image,
            userId: req.user._id
        });

    } catch (error) {
        console.error('Error in getUserData:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to fetch user data'
        });
    }
}


//Update user data manually (fallback if webhooks failed)
export const updateUserData = async (req, res) => {
    try {
        const { email, username, image } = req.body;
        const userId = req.user._id;

        const updateData = {};
        if (email && email !== req.user.email) updateData.email = email;
        if (username && username !== req.user.username) updateData.username = username;
        if (image && image !== req.user.image) updateData.image = image;

        // Only update if there are changes
        if (Object.keys(updateData).length === 0) {
            return res.json({
                success: true,
                message: "No changes to update",
                user: {
                    email: req.user.email,
                    username: req.user.username,
                    image: req.user.image,
                    role: req.user.role
                }
            });
        }

        const updatedUser = await User.findByIdAndUpdate(userId, updateData, { new: true });

        res.json({
            success: true,
            message: "User data updated successfully",
            user: {
                email: updatedUser.email,
                username: updatedUser.username,
                image: updatedUser.image,
                role: updatedUser.role
            }
        });

    } catch (error) {
        console.error('Error updating user data:', error);
        if (error.code === 11000 && error.keyPattern && error.keyPattern.email) {
            return res.json({
                success: false,
                message: 'Email address already exists. Please use a different email.'
            });
        }
        res.json({
            success: false,
            message: error.message || 'Failed to update user data'
        });
    }
}


//Store User Recent Searched Cities
export const storeRecentSearchedCities = async (req, res) => {
    try {
        const {recentSearchedCities} = req.body;
        const user = await req.user;

        if(user.recentSearchCities.length < 3) {
            user.recentSearchCities.push(recentSearchedCities);
        }else {
            user.recentSearchCities.shift();
            user.recentSearchCities.push(recentSearchedCities);
        }
        await user.save();
        res.json({success : true, message : "City added"});

    } catch (error) {
        res.json({success : false, message : error.message})

    }
};

// Admin whitelist - only this email can access admin role
const ADMIN_EMAILS = [
    'quickstay559@gmail.com'
];

// API to validate user role selection based on account type
export const validateAndSetRole = async (req, res) => {
    try {
        const { selectedRole } = req.body;
        const userId = req.user._id;
        const userEmail = req.user.email;
        const username = req.user.username;
        const currentRole = req.user.role;

        console.log(`Role validation request: User ${userEmail} (role: ${currentRole}) wants to act as ${selectedRole}`);

        if (!selectedRole || !['admin', 'hotelOwner', 'user'].includes(selectedRole)) {
            return res.json({
                success: false,
                message: "Invalid role selection. Please select admin, hotelOwner, or user"
            });
        }

        // Strict admin access control - only 3 specific emails
        if (selectedRole === 'admin') {
            if (!ADMIN_EMAILS.includes(userEmail)) {
                console.log(`❌ Admin access denied for: ${userEmail}`);
                return res.json({
                    success: false,
                    message: `Access Denied: Admin access is restricted to authorized personnel only. Your email (${userEmail}) is not authorized for admin access.`,
                    errorType: 'ADMIN_ACCESS_DENIED'
                });
            }
            console.log(`✅ Admin access granted for: ${userEmail}`);
        }

        // All users can be hotelOwner or user
        const allowedRoles = ['user', 'hotelOwner'];
        if (selectedRole !== 'admin' && !allowedRoles.includes(selectedRole)) {
            return res.json({
                success: false,
                message: `Invalid role selection: ${selectedRole}`
            });
        }

        // Update user's role persistently in the database
        const updatedUser = await User.findByIdAndUpdate(
            userId,
            { role: selectedRole },
            { new: true }
        );

        if (!updatedUser) {
            return res.json({
                success: false,
                message: "Failed to update user role. Please try again."
            });
        }

        console.log(`✅ Role validation successful: ${userEmail} can act as ${selectedRole}`);

        // Send login success email
        await sendLoginSuccessEmail(userEmail, username, selectedRole);

        const roleDisplayNames = {
            admin: 'Administrator',
            hotelOwner: 'Hotel Owner',
            user: 'User'
        };

        res.json({
            success: true,
            message: `Welcome! You are now acting as ${roleDisplayNames[selectedRole]}`,
            accountType: currentRole,
            selectedRole,
            redirectTo: selectedRole === 'admin' ? '/' :
                       selectedRole === 'hotelOwner' ? '/owner' : '/'
        });
    } catch (error) {
        console.error('❌ Role validation error:', error);
        res.json({ success: false, message: error.message });
    }
};

// API to promote user to admin (for development/testing - now unrestricted)
export const makeAdmin = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.json({ success: false, message: "Email is required" });
        }

        const updatedUser = await User.findOneAndUpdate(
            { email },
            { role: "admin", accountType: "STATIC_ADMIN" },
            { new: true }
        );

        if (!updatedUser) {
            return res.json({ success: false, message: "User not found" });
        }

        res.json({
            success: true,
            message: `User ${email} is now an admin`,
            user: {
                email: updatedUser.email,
                username: updatedUser.username,
                role: updatedUser.role
            }
        });
    } catch (error) {
        console.error('Make admin error:', error);
        res.json({ success: false, message: error.message });
    }
};


