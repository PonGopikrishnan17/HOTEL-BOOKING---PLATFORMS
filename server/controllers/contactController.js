import { sendContactFormEmail } from '../services/emailServices.js';

export const submitContactForm = async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;

    // Basic validation
    if (!name || !email || !message) {
      return res.status(400).json({ success: false, message: 'Name, email, and message are required' });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email address' });
    }

    console.log('📧 Attempting to send contact form email...');
    console.log('From:', name, '(' + email + ')');
    console.log('Subject:', subject || 'General Inquiry');

    // Send email
    await sendContactFormEmail({ name, email, phone, subject, message });

    console.log('✅ Contact form email sent successfully');
    res.status(200).json({ success: true, message: 'Message sent successfully. We will get back to you soon.' });
  } catch (error) {
    console.error('❌ Contact form submission error:', error);
    console.error('Error details:', {
      message: error.message,
      code: error.code,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
    
    res.status(500).json({ 
      success: false, 
      message: 'Failed to send message. Please try again.',
      debug: process.env.NODE_ENV === 'development' ? {
        error: error.message,
        emailConfigured: !!process.env.EMAIL_USER,
        passwordConfigured: !!process.env.EMAIL_PASS
      } : undefined
    });
  }
};

