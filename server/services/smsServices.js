import dotenv from 'dotenv';
import twilio from 'twilio';
dotenv.config();

// Initialize Twilio client
const twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

// SMS service configuration
// For production, you would use services like:
// - Twilio
// - AWS SNS
// - TextLocal
// - MSG91
// For now, we'll simulate SMS sending

export const sendBookingConfirmationSMS = async (phoneNumber, bookingDetails) => {
    try {
        // Format the SMS message
        const message = formatBookingConfirmationMessage(bookingDetails);

        // Send SMS using Twilio
        const result = await twilioClient.messages.create({
            body: message,
            from: process.env.TWILIO_PHONE_NUMBER,
            to: phoneNumber
        });

        console.log('📱 SMS SENT SUCCESSFULLY');
        console.log('=================');
        console.log(`To: ${phoneNumber}`);
        console.log(`Message: ${message}`);
        console.log(`Message SID: ${result.sid}`);
        console.log('=================');

        // Return SMS result
        const smsResult = {
            success: true,
            messageId: result.sid,
            phoneNumber,
            message,
            sentAt: new Date(),
            cost: parseFloat(result.price) || 0.05,
            provider: 'Twilio'
        };

        return smsResult;
    } catch (error) {
        console.error('SMS sending failed:', error);
        throw new Error(`SMS delivery failed: ${error.message}`);
    }
};

export const sendBookingUpdateSMS = async (phoneNumber, updateType, bookingDetails) => {
    try {
        let message;

        switch (updateType) {
            case 'confirmation':
                message = formatBookingConfirmationMessage(bookingDetails);
                break;
            case 'reminder':
                message = formatBookingReminderMessage(bookingDetails);
                break;
            case 'cancellation':
                message = formatBookingCancellationMessage(bookingDetails);
                break;
            case 'modification':
                message = formatBookingModificationMessage(bookingDetails);
                break;
            default:
                throw new Error(`Unknown update type: ${updateType}`);
        }

        // Send SMS using Twilio
        const result = await twilioClient.messages.create({
            body: message,
            from: process.env.TWILIO_PHONE_NUMBER,
            to: phoneNumber
        });

        console.log(`📱 ${updateType.toUpperCase()} SMS sent to ${phoneNumber}: ${result.sid}`);

        return {
            success: true,
            messageId: result.sid,
            phoneNumber,
            message,
            type: updateType,
            sentAt: new Date(),
            cost: parseFloat(result.price) || 0.05,
            provider: 'Twilio'
        };
    } catch (error) {
        console.error(`SMS ${updateType} failed:`, error);
        throw error;
    }
};

// Message formatting functions
const formatBookingConfirmationMessage = (bookingDetails) => {
    const {
        orderReference,
        hotelName,
        roomType,
        checkInDate,
        checkOutDate,
        checkInTime,
        checkOutTime,
        guests,
        totalPrice
    } = bookingDetails;

    return '🏨 BOOKING CONFIRMED!';
};

const formatBookingReminderMessage = (bookingDetails) => {
    const { orderReference, hotelName, checkInDate, checkInTime } = bookingDetails;

    return `🔔 Check-in reminder: ${hotelName}, ${checkInDate} ${checkInTime}`;
};

const formatBookingCancellationMessage = (bookingDetails) => {
    const { orderReference, hotelName, refundAmount } = bookingDetails;

    return `❌ Booking cancelled: ${hotelName}, Ref: ${orderReference}`;
};

const formatBookingModificationMessage = (bookingDetails) => {
    const { orderReference, hotelName, checkInDate, checkInTime } = bookingDetails;

    return `✏ Booking updated: ${hotelName}, Ref: ${orderReference}`;
};

// Utility functions
export const validatePhoneNumber = (phoneNumber) => {
    // Remove all non-digit characters except +
    const cleaned = phoneNumber.replace(/[^\d+]/g, '');

    // Check for valid Indian mobile number patterns
    const indianMobileRegex = /^(\+91|91|0)?[6-9]\d{9}$/;
    const internationalRegex = /^\+\d{7,15}$/;

    return indianMobileRegex.test(cleaned) || internationalRegex.test(cleaned);
};

export const formatPhoneNumber = (phoneNumber) => {
    // Standardize phone number format
    let cleaned = phoneNumber.replace(/[^\d+]/g, '');

    // Add country code if missing (assume Indian number)
    if (cleaned.match(/^[6-9]\d{9}$/)) {
        cleaned = '+91' + cleaned;
    } else if (cleaned.match(/^91[6-9]\d{9}$/)) {
        cleaned = '+' + cleaned;
    } else if (cleaned.match(/^0[6-9]\d{9}$/)) {
        cleaned = '+91' + cleaned.substring(1);
    }

    return cleaned;
};

export const initializeSMSService = () => {
    try {
        console.log('📱 Initializing SMS Service with Twilio...');

        // Check if credentials are present
        if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN || !process.env.TWILIO_PHONE_NUMBER) {
            console.warn('⚠️ Twilio environment variables not configured - SMS functionality disabled');
            return {
                provider: 'Twilio',
                status: 'disabled',
                reason: 'Missing credentials',
                timestamp: new Date()
            };
        }

        console.log('✅ Twilio client initialized successfully');

        return {
            provider: 'Twilio',
            status: 'initialized',
            timestamp: new Date()
        };
    } catch (error) {
        console.warn('⚠️ SMS Service initialization failed:', error.message);
        return {
            provider: 'Twilio',
            status: 'failed',
            error: error.message,
            timestamp: new Date()
        };
    }
};