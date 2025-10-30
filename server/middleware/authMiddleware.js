import User from "../models/User.js";

// Middleware to check if user is authenticated

export const protect = async (req, res, next) => {
    try {
        // Check if Clerk middleware is available
        if (!req.auth) {
            console.error('Clerk middleware not available - check CLERK_SECRET_KEY environment variable');
            return res.status(500).json({
                success: false,
                message: "Authentication service not configured. Please check server configuration."
            });
        }

        // Add better error handling for req.auth()
        let userId;
        try {
            const authResult = req.auth();
            userId = authResult?.userId;

            // Log authentication attempt for debugging
            console.log('Auth attempt:', {
                hasAuthResult: !!authResult,
                hasUserId: !!userId,
                userId: userId ? userId.substring(0, 8) + '...' : null,
                headers: {
                    authorization: req.headers.authorization ? 'Bearer [REDACTED]' : 'None',
                    'user-agent': req.headers['user-agent']?.substring(0, 50) + '...'
                }
            });
        } catch (authError) {
            console.error('Clerk auth error:', authError);
            return res.status(401).json({
                success: false,
                message: "Authentication service error. Please try logging in again.",
                error: process.env.NODE_ENV === 'development' ? authError.message : undefined
            });
        }

        if (!userId) {
            console.log('No userId found in auth result');
            return res.status(401).json({
                success: false,
                message: "Not authenticated. Please log in to continue."
            });
        }

        let user;
        try {
            user = await User.findById(userId);
        } catch (dbError) {
            console.error('Database error finding user:', dbError);
            return res.status(500).json({
                success: false,
                message: "Database connection error. Please try again later."
            });
        }

        // If user doesn't exist in database, create them
        if (!user) {
            try {
                console.log('Creating new user with ID:', userId);
                // For now, create user with minimal data
                // The full user data will be populated via webhooks
                const newUser = new User({
                    _id: userId,
                    username: 'User', // Will be updated by webhook
                    email: '', // Will be updated by webhook
                    image: '', // Will be updated by webhook
                    role: 'user', // Default role
                    recentSearchCities: []
                });
                user = await newUser.save();
                console.log('Successfully created new user with ID:', userId);
            } catch (error) {
                console.error('Error creating user:', error);
                return res.status(500).json({
                    success: false,
                    message: "Failed to create user profile. Please try again later."
                });
            }
        }

        req.user = user;
        next();
    } catch (error) {
        console.error('Auth middleware error:', error);
        return res.status(500).json({
            success: false,
            message: "Internal server error during authentication"
        });
    }
}
