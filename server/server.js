import express from "express";
import "dotenv/config";
import cors from "cors";
import connectDB from "./configs/db.js";
import { clerkMiddleware } from '@clerk/express';
import clerkWebhooks from "./controllers/clerkWebhooks.js";
import userRouter from "./routes/userRoutes.js";
import hotelRouter from "./routes/hotelRoutes.js";
import connectCloudinary from "./configs/cloudinary.js";
import roomRouter from "./routes/roomRoutes.js";
import bookingRouter from "./routes/bookingRoutes.js";
import paymentRouter from "./routes/paymentRoutes.js";
import adminRouter from "./routes/adminRoutes.js";
import contactRouter from "./routes/contactRoutes.js";
import reviewRouter from "./routes/reviewRoutes.js";
import transporter from "./configs/nodemailer.js";

import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { initializeSMSService } from "./services/smsServices.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Environment verification
console.log('🔧 Environment verification:');
console.log('NODE_ENV:', process.env.NODE_ENV || 'development');
console.log('MongoDB URI configured:', !!process.env.MONGODB_URI);
console.log('Clerk Keys configured:', !!process.env.CLERK_SECRET_KEY);
console.log('Email configured:', !!process.env.EMAIL_USER);
console.log('Cloudinary configured:', !!process.env.CLOUDINARY_CLOUD_NAME);
console.log('Twilio configured:', !!process.env.TWILIO_ACCOUNT_SID);
console.log('Razorpay configured:', !!process.env.RAZORPAY_KEY_ID && !!process.env.RAZORPAY_KEY_SECRET);


let isInitialized = false;

const initializeServices = async () => {
    if (isInitialized) return;
    try {
        await connectDB();
        connectCloudinary();
        const smsStatus = initializeSMSService();
        console.log('SMS Service Status:', smsStatus);
        isInitialized = true;
    } catch (error) {
        console.warn('Service initialization warning:', error.message);
        // Continue with server startup even if some services fail
    }
};

const app = express();
app.use(cors({
    origin: [
        'https://quickstay-eight-delta.vercel.app',
        'http://localhost:3000',
        'http://localhost:5173'
    ],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
// Explicitly handle preflight requests to avoid 405 on some platforms
app.use((req, res, next) => {
    if (req.method === 'OPTIONS') {
        res.header('Access-Control-Allow-Origin', req.headers.origin || '*');
        res.header('Access-Control-Allow-Credentials', 'true');
        res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
        res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
        res.sendStatus(200);
        return;
    }
    next();
});

app.use(express.json());

app.use("/api/clerk", clerkWebhooks);
app.use('/api/contact', contactRouter);

app.use(clerkMiddleware());

// Initialize services on first request in serverless environment
app.use(async (req, res, next) => {
    if (process.env.NODE_ENV === 'production') {
        await initializeServices();
    }
    next();
});

app.get("/api/test", (req, res) => res.json({message: 'API test successful'}));

app.get("/", (req, res) => res.send("API is working fine"));

// Simple test endpoint without authentication
app.get("/test", (req, res) => {
    res.json({
        success: true,
        message: "Server is responding correctly",
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV || 'development',
        clerkConfigured: !!process.env.CLERK_SECRET_KEY
    });
});

// Debug route (no auth required)
app.get("/debug", async (req, res) => {
    try {
        const User = (await import("./models/User.js")).default;
        const users = await User.find({}, 'email username role createdAt').sort({ createdAt: -1 });

        res.json({
            success: true,
            message: `Found ${users.length} users`,
            count: users.length,
            users: users,
            adminEmails: [
                'quickstay559@gmail.com'
            ]
        });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
});

// Health check endpoint
app.get("/health", (req, res) => {
    res.json({
        success: true,
        message: "Server is running",
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV || 'development'
    });
});

// Database connection status
app.get("/health/db", async (req, res) => {
    try {
        const mongoose = (await import("mongoose")).default;
        const dbState = mongoose.connection.readyState;
        const states = {
            0: 'disconnected',
            1: 'connected',
            2: 'connecting',
            3: 'disconnecting'
        };

        res.json({
            success: true,
            database: {
                state: states[dbState] || 'unknown',
                name: mongoose.connection.name,
                host: mongoose.connection.host,
                port: mongoose.connection.port
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Database health check failed",
            error: error.message
        });
    }
});

// Clerk middleware test endpoint
app.get("/health/clerk", (req, res) => {
    try {
        const hasClerkMiddleware = !!req.auth;
        const hasSecretKey = !!process.env.CLERK_SECRET_KEY;
        const hasPublishableKey = !!process.env.CLERK_PUBLISHABLE_KEY;

        let authResult = null;
        let authError = null;

        if (hasClerkMiddleware) {
            try {
                authResult = req.auth();
            } catch (error) {
                authError = error.message;
            }
        }

        res.json({
            success: true,
            clerk: {
                middlewareLoaded: hasClerkMiddleware,
                secretKeyConfigured: hasSecretKey,
                publishableKeyConfigured: hasPublishableKey,
                authResult: authResult ? { hasUserId: !!authResult.userId } : null,
                authError: authError,
                environment: process.env.NODE_ENV || 'development'
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Clerk health check failed",
            error: error.message
        });
    }
});

// Test email endpoint
app.post("/test-email", async (req, res) => {
    try {
        const { to } = req.body;
        if (!to) {
            return res.json({ success: false, message: "Recipient email required" });
        }

        const mailOptions = {
            from: `"Hotel Booking Test" <${process.env.EMAIL_USER}>`,
            to: to,
            subject: 'Gmail Test - Hotel Booking Platform',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                    <h2 style="color: #0078D7;">✅ Gmail Test Successful!</h2>
                    <p>This is a test email to verify Gmail SMTP functionality.</p>
                    <p>If you received this, Gmail email sending is working correctly.</p>
                    <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; margin: 20px 0;">
                        <h3 style="color: #28a745;">Email Configuration Details:</h3>
                        <ul>
                            <li><strong>SMTP Service:</strong> Gmail</li>
                            <li><strong>From Address:</strong> ${process.env.EMAIL_USER}</li>
                            <li><strong>Timestamp:</strong> ${new Date().toLocaleString()}</li>
                        </ul>
                    </div>
                    <p style="color: #666; font-size: 14px;">
                        This test was sent from the Hotel Booking Platform backend server.
                    </p>
                </div>
            `,
        };

        await transporter.sendMail(mailOptions);
        res.json({ 
            success: true, 
            message: "Gmail test email sent successfully",
            details: {
                from: process.env.EMAIL_USER,
                to: to,
                timestamp: new Date().toISOString()
            }
        });
    } catch (error) {
        console.error('Gmail test failed:', error);
        res.status(500).json({ 
            success: false, 
            message: "Gmail test failed", 
            error: error.message,
            details: {
                emailConfigured: !!process.env.EMAIL_USER,
                passwordConfigured: !!process.env.EMAIL_PASS
            }
        });
    }
});


app.use('/api/user', userRouter);
app.use('/api/hotels', hotelRouter);
app.use('/api/rooms', roomRouter);
app.use('/api/bookings', bookingRouter);
app.use('/api/payments', paymentRouter);
app.use('/api/admin', adminRouter);
app.use('/api/reviews', reviewRouter);

// Serve React build static files (only in production)
if (process.env.NODE_ENV === 'production') {
    app.use('/static', express.static(path.join(__dirname, 'public/static')));
    app.use(express.static(path.join(__dirname, 'public')));
}

// Serve favicon.svg
app.get('/favicon.svg', (req, res) => {
    const faviconPath = path.join(__dirname, 'public/favicon.svg');
    res.sendFile(faviconPath, (err) => {
        if (err) {
            console.error('Error serving favicon:', err);
            res.status(404).send('Favicon not found');
        }
    });
});

// Serve favicon.ico by redirecting to favicon.svg
app.get('/favicon.ico', (req, res) => {
    res.redirect('/favicon.svg');
});

// 404 handler for unmatched routes
app.use((req, res) => {
    // Handle API routes
    if (req.path.startsWith('/api')) {
        return res.status(404).json({
            success: false,
            message: `Cannot ${req.method} ${req.path}`,
            availableRoutes: [
                'GET /api/test',
                'GET /health',
                'POST /api/contact/submit',
                'POST /test-email',
                'POST /api/user/validate-role',
                'GET /api/user',
                'GET /api/hotels',
                'GET /api/rooms',
                'GET /api/bookings',
                'POST /api/payments/create-order',
                'POST /api/payments/verify',
                'GET /api/payments/create-qr',
                'GET /api/payments/check-qr/:id'
            ]
        });
    }

    // Serve React app for non-API routes in production
    if (process.env.NODE_ENV === 'production') {
        return res.sendFile(path.join(__dirname, 'public/index.html'), (err) => {
            if (err) {
                console.error('Error serving index.html:', err);
                res.status(500).json({
                    success: false,
                    message: 'Internal server error while serving the app'
                });
            }
        });
    }

    // Development fallback
    res.status(404).json({
        success: false,
        message: `Route ${req.path} not found`
    });
});

export default app;

// Only start the server in local development, not in serverless environments like Vercel
if (process.env.NODE_ENV !== 'production') {
    const PORT = process.env.PORT || 4000;
    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
}

