import transporter from '../configs/nodemailer.js';
import dotenv from 'dotenv';
dotenv.config();

// Send hotel approval notification to both admin and owner
export const sendHotelApprovalEmail = async (ownerEmail, ownerName, adminEmail, adminName, hotelDetails, isApproved) => {
  const status = isApproved ? 'Approved' : 'Rejected';
  const statusColor = isApproved ? '#28a745' : '#dc3545';
  const statusMessage = isApproved
    ? 'Congratulations! Your hotel has been approved and is now live on our platform.'
    : 'Unfortunately, your hotel registration has been rejected. Please review the feedback below.';

  const clientUrl = (process.env.CLIENT_URL && process.env.CLIENT_URL !== 'undefined' && process.env.CLIENT_URL.trim() !== '' ? process.env.CLIENT_URL : 'https://quickstay-eight-delta.vercel.app').replace(/\/$/, '');

  // Email to hotel owner
  const ownerMailOptions = {
    from: `"Hotel Booking Platform" <${process.env.EMAIL_USER}>`,
    to: ownerEmail,
    subject: `Hotel Registration ${status} - ${hotelDetails.name}`,
    html: `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Hotel Registration ${status}</title>
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            margin: 0;
            padding: 0;
            background-color: #f8f9fa;
            color: #333;
          }
          .container {
            max-width: 600px;
            margin: 0 auto;
            background-color: white;
            box-shadow: 0 4px 25px rgba(0,0,0,0.15);
            border-radius: 12px;
            overflow: hidden;
          }
          .header {
            background: linear-gradient(135deg, #6a11cb 0%, #2575fc 100%);
            padding: 40px 30px;
            text-align: center;
            color: white;
            text-shadow: 1px 1px 3px rgba(0,0,0,0.3);
          }
          .header h1 {
            margin: 0;
            font-size: 32px;
            font-weight: 700;
            font-family: 'Segoe UI Black', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          }
          .content {
            padding: 40px 30px;
          }
          .greeting {
            font-size: 20px;
            margin-bottom: 25px;
            color: #444;
          }
          .greeting strong {
            color: #6a11cb;
            text-shadow: 0 0 5px #6a11cb88;
          }
          .status-box {
            background-color: ${isApproved ? '#d4edda' : '#f8d7da'};
            border: 2px solid ${statusColor};
            border-radius: 12px;
            padding: 25px 30px;
            margin: 25px 0;
            box-shadow: 0 2px 10px ${isApproved ? '#28a74533' : '#dc354533'};
            font-size: 18px;
            color: #333;
            font-weight: 600;
            display: flex;
            align-items: center;
            gap: 15px;
          }
          .status-box h2 {
            color: ${statusColor};
            margin: 0;
            font-size: 18px;
            text-shadow: 1px 1px 2px ${statusColor}aa;
            flex-shrink: 0;
          }
          .hotel-details {
            background-color: #f8f9fa;
            border-radius: 12px;
            padding: 25px 30px;
            margin: 20px 0;
            box-shadow: inset 0 0 10px #e0e0e0;
          }
          .hotel-details img {
            width: 100%;
            max-width: 320px;
            height: 220px;
            object-fit: cover;
            border-radius: 12px;
            margin: 0 auto 20px auto;
            display: block;
            box-shadow: 0 4px 15px rgba(0,0,0,0.1);
          }
          .hotel-details table {
            width: 100%;
            border-collapse: collapse;
            font-size: 16px;
          }
          .hotel-details td {
            padding: 10px 0;
          }
          .hotel-details td:first-child {
            font-weight: 700;
            width: 35%;
            color: #555;
          }
          .hotel-details td:last-child {
            color: #333;
          }
          .admin-feedback {
            background-color: #e9ecef;
            border-left: 6px solid #6a11cb;
            padding: 20px 25px;
            margin: 25px 0;
            font-style: italic;
            color: #495057;
            box-shadow: inset 0 0 8px #c0c0c0;
            border-radius: 8px;
          }
          .button-container {
            text-align: center;
            margin: 40px 0 20px 0;
          }
          .btn {
            background: linear-gradient(135deg, #6a11cb 0%, #2575fc 100%);
            color: white !important;
            padding: 18px 40px;
            text-decoration: none;
            border-radius: 30px;
            font-weight: 700;
            font-size: 18px;
            box-shadow: 0 6px 15px rgba(101, 67, 232, 0.6);
            transition: background 0.3s ease;
            display: inline-block;
          }
          .btn:hover {
            background: linear-gradient(135deg, #2575fc 0%, #6a11cb 100%);
          }
          .footer {
            background-color: #f8f9fa;
            padding: 25px 30px;
            text-align: center;
            border-top: 1px solid #dee2e6;
            font-size: 14px;
            color: #6c757d;
          }
          .footer strong {
            color: #6a11cb;
            font-weight: 700;
          }
          @media (max-width: 620px) {
            .container {
              width: 100% !important;
              border-radius: 0 !important;
              box-shadow: none !important;
            }
            .header, .content, .footer {
              padding-left: 20px !important;
              padding-right: 20px !important;
            }
            .btn {
              width: 100% !important;
              padding: 18px 0 !important;
              font-size: 20px !important;
            }
          }
        </style>
    </head>
    <body>
        <div class="container">
            <!-- Header -->
            <div class="header">
                <h1>Hotel Registration ${status}</h1>
            </div>
            
            <!-- Content -->
            <div class="content">
                <p class="greeting">Dear <strong>${ownerName}</strong>,</p>
                
                <div class="status-box">
                    <h2>${isApproved ? '🎉 Congratulations!' : '⚠️ Registration Update'}</h2>
                    <p>${statusMessage}</p>
                </div>
                
                <h3 style="color: #6a11cb; margin-top: 30px; margin-bottom: 15px;">Hotel Details:</h3>
                <div class="hotel-details">
                    ${hotelDetails.image ? `<img src="${hotelDetails.image}" alt="${hotelDetails.name}" />` : ''}
                    <table>
                        <tr><td>Hotel Name:</td><td>${hotelDetails.name}</td></tr>
                        <tr><td>City:</td><td>${hotelDetails.city}</td></tr>
                        <tr><td>Address:</td><td>${hotelDetails.address}</td></tr>
                        <tr><td>Contact:</td><td>${hotelDetails.contact}</td></tr>
                        <tr><td>Status:</td><td style="color: ${statusColor}; font-weight: 700;">${status}</td></tr>
                    </table>
                </div>
                
                ${hotelDetails.adminNotes ? `
                <h3 style="color: #6a11cb; margin-top: 25px; margin-bottom: 15px;">Admin Feedback:</h3>
                <div class="admin-feedback">
                    <p>"${hotelDetails.adminNotes}"</p>
                </div>
                ` : ''}
                
                <div class="button-container">
<a href="${clientUrl}/owner/dashboard" class="btn" target="_blank" rel="noopener noreferrer">
                        ${isApproved ? 'Access Your Dashboard' : 'Update & Resubmit'}
                    </a>
</div>
                <p style="color: #666; font-size: 14px; text-align: center; margin-top: 20px;">
                    ${isApproved ? 'You can now add rooms, manage bookings, and update your hotel information through your dashboard.' : 'Please review the feedback and update your hotel information to resubmit for approval.'}
                </p>
            </div>
            
            <!-- Footer -->
            <div class="footer">
                <p>Thank you for choosing our platform. If you have any questions, please contact our support team.</p>
                <p><strong>Hotel Booking Platform Team</strong></p>
            </div>
        </div>
    </body>
    </html>
    `
  };

  // Email to admin
  const adminMailOptions = {
    from: `"Hotel Booking Platform" <${process.env.EMAIL_USER}>`,
    to: adminEmail,
    subject: `Hotel ${status} Notification - ${hotelDetails.name}`,
    html: `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Admin Notification - Hotel ${status}</title>
    </head>
    <body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f8f9fa;">
        <div style="max-width: 600px; margin: 0 auto; background-color: white; box-shadow: 0 0 20px rgba(0,0,0,0.1);">
            <!-- Header -->
            <div style="background: linear-gradient(135deg, #28a745 0%, #20c997 100%); padding: 30px; text-align: center; color: white;">
                <h1 style="margin: 0; font-size: 28px; font-weight: 300;">Admin Notification</h1>
                <p style="margin: 10px 0 0 0; font-size: 16px; opacity: 0.9;">Hotel Registration ${status}</p>
            </div>
            
            <!-- Content -->
            <div style="padding: 40px 30px;">
                <p style="font-size: 18px; color: #333; margin-bottom: 20px;">Dear <strong style="color: #28a745;">${adminName}</strong>,</p>
                
                <div style="background-color: ${isApproved ? '#d4edda' : '#f8d7da'}; border: 1px solid ${statusColor}; border-radius: 8px; padding: 20px; margin: 20px 0;">
                    <p style="margin: 0; font-size: 16px; color: #333;">
                        You have successfully <strong>${status.toLowerCase()}</strong> a hotel registration. The hotel owner has been notified via email.
                    </p>
                </div>
                
                <h3 style="color: #28a745; margin-top: 30px; margin-bottom: 15px;">Action Summary:</h3>
                <div style="background-color: #f8f9fa; border-radius: 8px; padding: 20px; margin: 15px 0;">
                    <table style="width: 100%; border-collapse: collapse;">
                        <tr><td style="padding: 8px 0; font-weight: bold; width: 30%;">Hotel Name:</td><td style="padding: 8px 0;">${hotelDetails.name}</td></tr>
                        <tr><td style="padding: 8px 0; font-weight: bold;">Owner:</td><td style="padding: 8px 0;">${ownerName} (${ownerEmail})</td></tr>
                        <tr><td style="padding: 8px 0; font-weight: bold;">City:</td><td style="padding: 8px 0;">${hotelDetails.city}</td></tr>
                        <tr><td style="padding: 8px 0; font-weight: bold;">Action Taken:</td><td style="padding: 8px 0; color: ${statusColor}; font-weight: bold;">${status}</td></tr>
                        <tr><td style="padding: 8px 0; font-weight: bold;">Date:</td><td style="padding: 8px 0;">${new Date().toLocaleDateString()}</td></tr>
                    </table>
                </div>
                
                ${hotelDetails.adminNotes ? `
                <h3 style="color: #28a745; margin-top: 25px; margin-bottom: 15px;">Your Feedback:</h3>
                <div style="background-color: #e9ecef; border-left: 4px solid #28a745; padding: 15px; margin: 15px 0;">
                    <p style="margin: 0; font-style: italic; color: #495057;">"${hotelDetails.adminNotes}"</p>
                </div>
                ` : ''}
                
                <div style="text-align: center; margin: 30px 0;">
                    <a href="${clientUrl}/admin/approve" style="background: linear-gradient(135deg, #28a745 0%, #20c997 100%); color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 16px; display: inline-block;">
                        View Admin Dashboard
                    </a>
                </div>
            </div>
            
            <!-- Footer -->
            <div style="background-color: #f8f9fa; padding: 20px 30px; text-align: center; border-top: 1px solid #dee2e6;">
                <p style="margin: 0; color: #6c757d; font-size: 14px;">
                    This is an automated notification from the Hotel Booking Platform admin system.
                </p>
                <p style="margin: 5px 0 0 0; color: #28a745; font-weight: bold;">Hotel Booking Platform - Admin System</p>
            </div>
        </div>
    </body>
    </html>
    `
  };

  try {
    // Send email to hotel owner
    await transporter.sendMail(ownerMailOptions);
    console.log(`Hotel ${status.toLowerCase()} notification sent to owner: ${ownerEmail}`);
    
    // Send email to admin
    await transporter.sendMail(adminMailOptions);
    console.log(`Admin notification sent to: ${adminEmail}`);
    
    return { success: true, message: `Email notifications sent successfully` };
  } catch (error) {
    console.error("Error sending hotel approval/rejection emails:", error);
    throw error;
  }
};

export const sendContactFormEmail = async ({ name, email, phone, subject, message }) => {
  const adminEmail = process.env.EMAIL_USER;
  const clientUrl = (process.env.CLIENT_URL && process.env.CLIENT_URL !== 'undefined' && process.env.CLIENT_URL.trim() !== '' ? process.env.CLIENT_URL : 'https://quickstay-eight-delta.vercel.app').replace(/\/$/, '');

  const mailOptions = {
    from: `"Contact Form" <${process.env.EMAIL_USER}>`,
    to: adminEmail,
    subject: `New Contact Form Submission: ${subject || 'General Inquiry'}`,
    html: `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>New Contact Form Submission</title>
        <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f8f9fa; color: #333; }
            .container { max-width: 600px; margin: 0 auto; background-color: white; box-shadow: 0 4px 25px rgba(0,0,0,0.15); border-radius: 12px; overflow: hidden; }
            .header { background: linear-gradient(135deg, #6a11cb 0%, #2575fc 100%); padding: 40px 30px; text-align: center; color: white; }
            .header h1 { margin: 0; font-size: 28px; font-weight: 700; }
            .content { padding: 40px 30px; }
            .greeting { font-size: 18px; margin-bottom: 25px; color: #444; }
            .greeting strong { color: #6a11cb; }
            .contact-details { background-color: #f8f9fa; border-radius: 8px; padding: 25px; margin: 20px 0; }
            .contact-details table { width: 100%; border-collapse: collapse; font-size: 16px; }
            .contact-details td { padding: 10px 0; }
            .contact-details td:first-child { font-weight: 700; width: 30%; color: #555; }
            .message-section { background-color: #e9ecef; border-left: 4px solid #6a11cb; padding: 20px; margin: 25px 0; border-radius: 8px; }
            .message-section h3 { color: #6a11cb; margin-top: 0; }
            .message-section p { margin: 10px 0; line-height: 1.6; }
            .button-container { text-align: center; margin: 30px 0; }
.btn { background: linear-gradient(135deg, #6a11cb 0%, #2575fc 100%); color: white !important; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: 700; font-size: 16px; display: inline-block; }
            .footer { background-color: #f8f9fa; padding: 20px 30px; text-align: center; border-top: 1px solid #dee2e6; font-size: 14px; color: #6c757d; }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>🔔 New Contact Form Submission</h1>
            </div>
            <div class="content">
                <p class="greeting">Hello Admin,</p>
                <p class="greeting">You have received a new message from the contact form.</p>
                
                <div class="contact-details">
                    <table>
                        <tr><td>Name:</td><td>${name}</td></tr>
                        <tr><td>Email:</td><td><a href="mailto:${email}">${email}</a></td></tr>
                        ${phone ? `<tr><td>Phone:</td><td>${phone}</td></tr>` : ''}
                        <tr><td>Subject:</td><td>${subject || 'General Inquiry'}</td></tr>
                        <tr><td>Date:</td><td>${new Date().toLocaleString()}</td></tr>
                    </table>
                </div>
                
                <div class="message-section">
                    <h3>Message:</h3>
                    <p>${message.replace(/\n/g, '<br>')}</p>
                </div>
                
                <div class="button-container">
                    <a href="mailto:${email}" class="btn" style="color: white !important;">Reply to Customer</a>
                    <a href="${clientUrl}/admin/approve" class="btn" style="margin-left: 10px; color: white !important;">View Dashboard</a>
                </div>
                
                <p style="color: #666; font-size: 14px; text-align: center; margin-top: 20px;">
                    This is an automated notification. Please respond to the customer within 24 hours.
                </p>
            </div>
            <div class="footer">
                <p>Hotel Booking Platform - Contact Form System</p>
            </div>
        </div>
    </body>
    </html>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`Contact form email sent to admin from ${email}`);
  } catch (error) {
    console.error('Error sending contact form email:', error);
    throw error;
  }
};

// Send notification to admins when new feedback is submitted
export const sendAdminNotification = async ({ type, reviewId, userName, userEmail, rating, comment, reviewType, hotelName }) => {
  if (type !== 'NEW_FEEDBACK') return;

  const adminEmails = ['quickstay559@gmail.com']; // Admin emails
  const clientUrl = (process.env.CLIENT_URL && process.env.CLIENT_URL !== 'undefined' && process.env.CLIENT_URL.trim() !== '' ? process.env.CLIENT_URL : 'https://quickstay-eight-delta.vercel.app').replace(/\/$/, '');

  const mailOptions = {
    from: `"QuickStay Feedback System" <${process.env.EMAIL_USER}>`,
    to: adminEmails.join(', '),
    subject: `🌟 New ${reviewType === 'general' ? 'General' : 'Hotel'} Feedback Pending Approval`,
    html: `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>New Feedback Notification</title>
        <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f8f9fa; color: #333; }
            .container { max-width: 600px; margin: 0 auto; background-color: white; box-shadow: 0 4px 25px rgba(0,0,0,0.15); border-radius: 12px; overflow: hidden; }
            .header { background: linear-gradient(135deg, #ffc107 0%, #ff8c00 100%); padding: 40px 30px; text-align: center; color: white; }
            .header h1 { margin: 0; font-size: 28px; font-weight: 700; }
            .content { padding: 40px 30px; }
            .greeting { font-size: 18px; margin-bottom: 25px; color: #444; }
            .greeting strong { color: #ffc107; }
            .feedback-details { background-color: #fff3cd; border: 1px solid #ffeaa7; border-radius: 8px; padding: 25px; margin: 20px 0; }
            .feedback-details table { width: 100%; border-collapse: collapse; font-size: 16px; }
            .feedback-details td { padding: 10px 0; }
            .feedback-details td:first-child { font-weight: 700; width: 30%; color: #555; }
            .rating-display { display: flex; align-items: center; }
            .star { color: #ffc107; font-size: 18px; }
            .comment-section { background-color: #e9ecef; border-left: 4px solid #ffc107; padding: 20px; margin: 25px 0; border-radius: 8px; }
            .comment-section h3 { color: #ffc107; margin-top: 0; }
            .comment-section p { margin: 10px 0; line-height: 1.6; font-style: italic; }
            .button-container { text-align: center; margin: 30px 0; }
            .btn { background: linear-gradient(135deg, #ffc107 0%, #ff8c00 100%); color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: 700; font-size: 16px; display: inline-block; margin: 0 5px; }
            .footer { background-color: #f8f9fa; padding: 20px 30px; text-align: center; border-top: 1px solid #dee2e6; font-size: 14px; color: #6c757d; }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>🌟 New Feedback Received!</h1>
                <p style="margin: 10px 0 0 0; font-size: 16px; opacity: 0.9;">Admin Review Required</p>
            </div>
            <div class="content">
                <p class="greeting">Hello Admin,</p>
                <p class="greeting">A new ${reviewType === 'general' ? 'general' : 'hotel'} feedback has been submitted and is waiting for your approval.</p>
                
                <div class="feedback-details">
                    <table>
                        <tr><td>Customer Name:</td><td>${userName}</td></tr>
                        <tr><td>Email:</td><td><a href="mailto:${userEmail}">${userEmail}</a></td></tr>
                        <tr><td>Rating:</td><td class="rating-display">
                            ${'★'.repeat(rating)}${'☆'.repeat(5-rating)} (${rating}/5)
                        </td></tr>
                        <tr><td>Feedback Type:</td><td>${reviewType === 'general' ? 'General Platform Feedback' : `Hotel Review: ${hotelName}`}</td></tr>
                        <tr><td>Submitted:</td><td>${new Date().toLocaleString()}</td></tr>
                        <tr><td>Status:</td><td><span style="background: #ffc107; color: white; padding: 4px 8px; border-radius: 4px; font-size: 12px;">PENDING APPROVAL</span></td></tr>
                    </table>
                </div>
                
                <div class="comment-section">
                    <h3>Customer Comment:</h3>
                    <p>"${comment}"</p>
                </div>
                
                <div class="button-container">
                    <a href="${clientUrl}/admin/feedback" class="btn">Review & Approve</a>
                    <a href="${clientUrl}/admin/dashboard" class="btn">Admin Dashboard</a>
                </div>
                
                <p style="color: #666; font-size: 14px; text-align: center; margin-top: 20px; background: #f8f9fa; padding: 15px; border-radius: 8px;">
                    💡 <strong>Action Required:</strong> Please review this feedback within 24 hours. 
                    Approved feedback will be displayed publicly on the platform.
                </p>
            </div>
            <div class="footer">
                <p>QuickStay Platform - Feedback Management System</p>
                <p><strong>This is an automated notification</strong></p>
            </div>
        </div>
    </body>
    </html>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`Admin notification sent for new ${reviewType} feedback from ${userName}`);
  } catch (error) {
    console.error('Error sending admin feedback notification:', error);
    throw error;
  }
};

export const sendBookingConfirmationEmail = async (email, name, bookingDetails, hotelImage = null) => {
  const clientUrl = (process.env.CLIENT_URL && process.env.CLIENT_URL !== 'undefined' && process.env.CLIENT_URL.trim() !== '' ? process.env.CLIENT_URL : 'https://quickstay-eight-delta.vercel.app').replace(/\/$/, '');

const mailOptions = {
from: `"Hotel Booking Team" <${process.env.EMAIL_USER}>`,
to: email,
subject: "Booking Confirmation - Hotel Booking Platform",
html: `
<div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 30px; background-color: #f9f9f9; color: #333;">
  <h1 style="color: #0078D7; border-bottom: 2px solid #0078D7; padding-bottom: 10px;">Hotel Booking - Reservation Confirmed</h1>
  <p style="font-size: 18px;">Dear <strong style="color: #0078D7;">${name}</strong>,</p>

  <p style="font-size: 16px; margin-top: 10px;">Thank you for choosing us! Your reservation has been successfully received.</p>

  <h2 style="color: #0078D7; margin-top: 30px;">Booking Details:</h2>
  <table style="border-collapse: collapse; width: 100%; background-color: #fff; box-shadow: 0 0 10px rgba(0,0,0,0.1); font-size: 16px; font-weight: 600;">
    ${hotelImage ? `<tr><td colspan="2" style="padding: 18px; text-align: center; border-bottom: 1px solid #ddd;"><img src="${hotelImage}" alt="Hotel Image" style="max-width: 320px; height: auto; border-radius: 8px;"></td></tr>` : ''}
    <tr>
      <td style="border: 1px solid #ddd; padding: 14px; font-weight: 700; width: 40%;">Hotel:</td>
      <td style="border: 1px solid #ddd; padding: 14px; font-weight: 500;">${bookingDetails.hotelName}</td>
    </tr>
    <tr style="background-color: #f2f2f2;">
      <td style="border: 1px solid #ddd; padding: 14px; font-weight: 700;">Room Type:</td>
      <td style="border: 1px solid #ddd; padding: 14px; font-weight: 500;">${bookingDetails.roomType}</td>
    </tr>
    <tr>
      <td style="border: 1px solid #ddd; padding: 14px; font-weight: 700;">Check-in Date:</td>
      <td style="border: 1px solid #ddd; padding: 14px; font-weight: 500;">${bookingDetails.checkInDate}</td>
    </tr>
    <tr style="background-color: #f2f2f2;">
      <td style="border: 1px solid #ddd; padding: 14px; font-weight: 700;">Check-out Date:</td>
      <td style="border: 1px solid #ddd; padding: 14px; font-weight: 500;">${bookingDetails.checkOutDate}</td>
    </tr>
    <tr>
      <td style="border: 1px solid #ddd; padding: 14px; font-weight: 700;">Guests:</td>
      <td style="border: 1px solid #ddd; padding: 14px; font-weight: 500;">${bookingDetails.guests}</td>
    </tr>
    <tr style="background-color: #f2f2f2;">
      <td style="border: 1px solid #ddd; padding: 14px; font-weight: 700;">Total Price:</td>
      <td style="border: 1px solid #ddd; padding: 14px; font-weight: 500;">$${bookingDetails.totalPrice}</td>
    </tr>
    <tr>
      <td style="border: 1px solid #ddd; padding: 14px; font-weight: 700;">Payment Method:</td>
      <td style="border: 1px solid #ddd; padding: 14px; font-weight: 500;">
        ${
          bookingDetails.paymentMethod === 'Pay at Hotel'
            ? `<a href="${clientUrl}/my-bookings" style="display: inline-block; padding: 14px 30px; background-color: #0078D7; color: white; text-decoration: none; border-radius: 8px; font-weight: 700; font-size: 18px; transition: background-color 0.3s ease;">Pay Now</a>`
            : bookingDetails.paymentMethod
        }
      </td>
    </tr>
  </table>

  <p style="margin-top: 25px; font-size: 20px; font-family: 'Georgia', serif; color: #333; line-height: 1.6; letter-spacing: 0.03em; font-weight: 600;">
    Our team will review your reservation and contact you soon. Please ensure your registered email address remains active for future communications.
  </p>
  <p style="font-size: 20px; font-style: italic; color: #444; font-family: 'Georgia', serif; line-height: 1.7; letter-spacing: 0.04em; font-weight: 700; margin-top: 15px;">
    Enjoy peace of mind with our <strong style="color: #0056b3;">Best Price Guarantee</strong> - you always get the most value for your stay.
  </p>
  <p style="margin-top: 35px; font-size: 20px; font-family: 'Georgia', serif; color: #333; line-height: 1.6; letter-spacing: 0.03em; font-weight: 600;">
    We appreciate your interest in our platform and wish you a wonderful stay.
  </p>

  <br>
  <p style="font-size: 18px; font-weight: 500; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #333; margin-bottom: 5px;">Warm regards,</p>
  <p style="font-weight: 700; color: #0078D7; font-size: 18px;">Hotel Booking Team</p>
</div>
`,
};

try {
await transporter.sendMail(mailOptions);
console.log(`Confirmation email sent to ${email}`);
} catch (error) {
console.error("Error sending email:", error);
throw error;
  }
};
