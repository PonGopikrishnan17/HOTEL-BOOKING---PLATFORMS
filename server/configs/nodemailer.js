import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

const transporter = nodemailer.createTransport({
  service: "Gmail",
  host: "smtp.gmail.com",
  port: 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
  tls: {
    rejectUnauthorized: false
  }
});

// Verify connection configuration only if credentials are available
if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
  transporter.verify(function(error, success) {
    if (error) {
      console.warn('Nodemailer transporter verification failed:', error.message);
    } else {
      console.log('✅ Nodemailer transporter is ready to send messages');
    }
  });
} else {
  console.warn('⚠️ Email credentials not configured - email functionality disabled');
}

export default transporter;
