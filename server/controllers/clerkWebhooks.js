import User from "../models/User.js";
import { Webhook } from "svix";
import transporter from "../configs/nodemailer.js";

// Function to send welcome email for new users
const sendWelcomeEmail = async (userEmail, username, role) => {
    try {
        if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
            console.log('Email credentials not configured, skipping welcome email');
            return;
        }

        const roleDisplayName = role === 'hotelOwner' ? 'Hotel Owner' :
                               role === 'admin' ? 'Administrator' : 'User';

        const nextSteps = role === 'admin' ?
            ['1. Access your admin dashboard', '2. Review platform analytics', '3. Manage hotel approvals and user access'] :
            role === 'hotelOwner' ?
            ['1. Complete your role selection if needed', '2. Register your hotel properties', '3. Start managing your bookings'] :
            ['1. Complete your role selection (Hotel Owner or User)', '2. Explore our platform features', '3. Start booking amazing hotels!'];

        const mailOptions = {
            from: `"Hotel Booking" <${process.env.SMTP_USER}>`,
            to: userEmail,
            subject: `Welcome to Hotel Booking Platform - ${roleDisplayName} Access`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                    <h2 style="color: #333; text-align: center;">🏨 Welcome to Hotel Booking Platform!</h2>

                    <div style="background-color: #f8f9fa; padding: 20px; border-radius: 10px; margin: 20px 0;">
                        <h3 style="color: #007bff; margin-bottom: 15px;">Hello ${username}!</h3>
                        <p style="color: #666; line-height: 1.6;">
                            Thank you for creating an account with Hotel Booking Platform. Your account has been successfully created with <strong>${roleDisplayName}</strong> access!
                        </p>

                        <div style="background-color: white; padding: 15px; border-radius: 8px; margin: 15px 0;">
                            <h4 style="color: #333; margin-bottom: 10px;">Next Steps:</h4>
                            ${nextSteps.map(step => `<p style="margin: 5px 0;">${step}</p>`).join('')}
                        </div>

                        <div style="text-align: center; margin: 20px 0;">
                            <p style="color: #666;">
                                We're excited to have you on board!
                            </p>
                        </div>
                    </div>

                    <div style="text-align: center; margin: 30px 0;">
                        <p style="color: #999; font-size: 12px;">
                            This is an automated message. Please do not reply to this email.
                        </p>
                    </div>
                </div>
            `
        };

        await transporter.sendMail(mailOptions);
        console.log(`Welcome email sent to: ${userEmail} (${roleDisplayName})`);
    } catch (error) {
        console.error('Error sending welcome email:', error);
    }
};

const ADMIN_EMAILS = [
    'quickstay559@gmail.com'
];

const clerkWebhooks = async (req, res) => {
    try {
        const whook = new Webhook(process.env.CLERK_WEBHOOK_SECRET);

        const headers = {
            "svix-id": req.headers["svix-id"],
            "svix-timestamp": req.headers["svix-timestamp"],
            "svix-signature": req.headers["svix-signature"]
        };

        await whook.verify(JSON.stringify(req.body), headers);

        const {data, type} = req.body;

        // Validate email exists
        if (!data.email_addresses || !data.email_addresses[0] || !data.email_addresses[0].email_address) {
            console.error('No email address found in webhook data for user:', data.id);
            return res.json({success: false, message: "No email address provided"});
        }

        const userEmail = data.email_addresses[0].email_address;

        // Determine role based on email whitelist for admin
        let assignedRole = 'user';
        // Only specific admin email can access admin role
        if (ADMIN_EMAILS.includes(userEmail)) {
            assignedRole = 'admin';
        }

        // Include role if admin, or on creation
        const userData = {
            _id : data.id,
            email : userEmail,
            username : data.first_name && data.last_name 
                ? `${data.first_name} ${data.last_name}` 
                : data.username || userEmail,
            firstName: data.first_name || '',
            lastName: data.last_name || '',
            image : data.image_url,
            ...(assignedRole === 'admin' || type === "user.created" ? { role: assignedRole } : {})
        };

        console.log(`Processing webhook: ${type} for user: ${data.id}, email: ${userData.email}, assignedRole: ${assignedRole}`);

        switch (type) {
            case "user.created": {
                // Check if user already exists (idempotent operation)
                const existingUser = await User.findById(data.id);
                if (existingUser) {
                    console.log('User already exists, updating instead of creating:', data.id);
                    const updatedUser = await User.findByIdAndUpdate(data.id, userData, { new: true });
                    console.log('User updated successfully:', updatedUser._id, updatedUser.email, updatedUser.role);
                } else {
                    const newUser = await User.create(userData);
                    console.log('User created successfully:', newUser._id, newUser.email, newUser.role);

                    // Send welcome email for new users
                    await sendWelcomeEmail(userData.email, userData.username, assignedRole);
                }
                break;
            }

            case "user.updated": {
                const updatedUser = await User.findByIdAndUpdate(data.id, userData, { new: true });
                if (!updatedUser) {
                    console.log('User not found for update:', data.id);
                    return res.json({success: false, message: "User not found"});
                }
                console.log('User updated successfully:', updatedUser._id, updatedUser.email);
                break;
            }

            default:
                console.log('Unhandled webhook type:', type);
                break;
        }
        res.json({success: true, message: "Webhook received"});

    } catch (error) {
        console.log('Webhook error:', error);
        res.json({success: false, message: error.message});
    }
};

export default clerkWebhooks;
