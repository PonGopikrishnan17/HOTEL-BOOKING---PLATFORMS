import React, { useState } from 'react'
import { assets } from '../assets/assets'
import toast from 'react-hot-toast'

const ContactUs = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  })
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsSubmitting(true)

    // Basic validation
    if (!formData.name || !formData.email || !formData.message) {
      toast.error('Please fill in all required fields')
      setIsSubmitting(false)
      return
    }

    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'https://quickstay-eight-delta.vercel.app';
      console.log('Submitting to:', `${backendUrl}/api/contact/submit`);
      
      const response = await fetch(`${backendUrl}/api/contact/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      console.log('Response status:', response.status);
      console.log('Response headers:', response.headers);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();

      if (data.success) {
        toast.success('Message sent successfully! We\'ll get back to you soon.')
        
        // Reset form
        setFormData({
          name: '',
          email: '',
          phone: '',
          subject: '',
          message: ''
        })
      } else {
        toast.error(data.message || 'Failed to send message. Please try again.')
      }
    } catch (error) {
      console.error('Submission error:', error);
      
      // Provide more specific error messages
      if (error.message.includes('405')) {
        toast.error('Contact form is temporarily unavailable. Please try again later or contact us directly.');
      } else if (error.message.includes('Failed to fetch') || error.message.includes('network')) {
        toast.error('Network error. Please check your connection and try again.');
      } else if (error.message.includes('Unexpected end of JSON input')) {
        toast.error('Server response error. Please try again or contact support.');
      } else {
        toast.error('Failed to send message. Please try again or contact us directly at quickstay559@gmail.com');
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const contactMethods = [
    {
      icon: '📧',
      title: 'Email Us',
      value: 'quickstay559@gmail.com',
      link: 'https://mail.google.com/mail/?view=cm&fs=1&to=quickstay559@gmail.com',
      description: 'Send us an email anytime'
    },
    {
      icon: '📞',
      title: 'Call Us',
      value: '+91 6383897263',
      link: 'tel:+916383897263',
      description: '24/7 customer support'
    },
    {
      icon: '💬',
      title: 'WhatsApp',
      value: '+91 6383897263',
      link: 'https://wa.me/916383897263?text=Hello%2C%20I%20need%20help%20with%20QuickStay',
      description: 'Quick support via WhatsApp'
    },
    {
      icon: '🏢',
      title: 'Visit Us',
      value: 'Coimbatore, Tamil Nadu',
      link: 'https://maps.google.com/?q=Coimbatore,Tamil+Nadu',
      description: 'Our headquarters'
    }
  ]

  return (
    <div className='py-28 px-4 md:px-16 lg:px-24 xl:px-32 min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50'>
      {/* Header Section */}
      <div className='text-center mb-12'>
        <h1 className='text-4xl md:text-5xl font-playfair font-bold bg-gradient-to-r from-slate-700 via-blue-700 to-indigo-700 bg-clip-text text-transparent mb-4'>
          Contact Us
        </h1>
        <p className='text-slate-600 text-lg max-w-2xl mx-auto'>
          Have questions about your booking or need assistance? We're here to help! 
          Get in touch with our friendly support team.
        </p>
      </div>

      <div className='grid lg:grid-cols-2 gap-12 max-w-7xl mx-auto'>
        {/* Contact Form */}
        <div className='bg-white rounded-2xl shadow-xl p-8 border border-slate-100'>
          <h2 className='text-2xl font-bold bg-gradient-to-r from-slate-700 via-blue-700 to-indigo-700 bg-clip-text text-transparent mb-6'>Send us a Message</h2>
          
          <form onSubmit={handleSubmit} className='space-y-6'>
            <div className='grid md:grid-cols-2 gap-4'>
              <div>
                <label htmlFor="name" className='block text-sm font-medium text-slate-700 mb-2'>
                  Full Name <span className='text-rose-500'>*</span>
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  className='w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors'
                  placeholder='Enter your full name'
                />
              </div>
              
              <div>
                <label htmlFor="phone" className='block text-sm font-medium text-slate-700 mb-2'>
                  Phone Number
                </label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  className='w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors'
                  placeholder='+91 9876543210'
                />
              </div>
            </div>

            <div>
              <label htmlFor="email" className='block text-sm font-medium text-slate-700 mb-2'>
                Email Address <span className='text-rose-500'>*</span>
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                required
                className='w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors'
                placeholder='your.email@example.com'
              />
            </div>

            <div>
              <label htmlFor="subject" className='block text-sm font-medium text-slate-700 mb-2'>
                Subject
              </label>
              <select
                id="subject"
                name="subject"
                value={formData.subject}
                onChange={handleInputChange}
                className='w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors'
              >
                <option value="">Select a subject</option>
                <option value="booking-inquiry">Booking Inquiry</option>
                <option value="booking-modification">Booking Modification</option>
                <option value="cancellation">Cancellation Request</option>
                <option value="payment-issue">Payment Issue</option>
                <option value="hotel-partnership">Hotel Partnership</option>
                <option value="technical-support">Technical Support</option>
                <option value="general-inquiry">General Inquiry</option>
                <option value="feedback">Feedback & Suggestions</option>
              </select>
            </div>

            <div>
              <label htmlFor="message" className='block text-sm font-medium text-slate-700 mb-2'>
                Message <span className='text-rose-500'>*</span>
              </label>
              <textarea
                id="message"
                name="message"
                value={formData.message}
                onChange={handleInputChange}
                required
                rows={6}
                className='w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors resize-none'
                placeholder='Please describe your inquiry in detail...'
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className={`w-full bg-gradient-to-r from-slate-700 via-blue-700 to-indigo-700 text-white py-4 rounded-lg font-semibold text-lg transition-all duration-300 transform hover:scale-105 hover:shadow-lg ${
                isSubmitting ? 'opacity-75 cursor-not-allowed' : ''
              }`}
            >
              {isSubmitting ? (
                <span className='flex items-center justify-center gap-2'>
                  <div className='w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin'></div>
                  Sending Message...
                </span>
              ) : (
                'Send Message'
              )}
            </button>
          </form>
        </div>

        {/* Contact Information */}
        <div className='space-y-8'>
          {/* Contact Methods Grid */}
          <div className='grid gap-6'>
            {contactMethods.map((method, index) => (
              <a
                key={index}
                href={method.link}
                target={method.link.startsWith('http') ? '_blank' : '_self'}
                rel={method.link.startsWith('http') ? 'noopener noreferrer' : ''}
                className='bg-white rounded-xl p-6 shadow-lg border border-slate-100 hover:shadow-xl transition-all duration-300 transform hover:scale-105 group'
              >
                <div className='flex items-start gap-4'>
                  <div className='text-3xl bg-gradient-to-br from-slate-100 via-blue-100 to-indigo-100 p-3 rounded-lg group-hover:from-slate-200 group-hover:via-blue-200 group-hover:to-indigo-200 transition-colors'>
                    {method.icon}
                  </div>
                  <div>
                    <h3 className='font-bold text-lg text-slate-800 mb-1'>{method.title}</h3>
                    <p className='text-slate-600 font-medium'>{method.value}</p>
                    <p className='text-sm text-slate-500 mt-1'>{method.description}</p>
                  </div>
                </div>
              </a>
            ))}
          </div>

          {/* Business Hours */}
          <div className='bg-gradient-to-r from-slate-700 via-blue-700 to-indigo-700 rounded-xl p-6 text-white'>
            <h3 className='text-xl font-bold mb-4'>Business Hours</h3>
            <div className='space-y-2'>
              <div className='flex justify-between'>
                <span>Monday - Friday</span>
                <span>9:00 AM - 8:00 PM</span>
              </div>
              <div className='flex justify-between'>
                <span>Saturday</span>
                <span>10:00 AM - 6:00 PM</span>
              </div>
              <div className='flex justify-between'>
                <span>Sunday</span>
                <span>10:00 AM - 4:00 PM</span>
              </div>
              <div className='border-t border-white/30 pt-2 mt-3'>
                <p className='text-sm opacity-90'>
                  💡 For urgent matters outside business hours, use WhatsApp for faster response
                </p>
              </div>
            </div>
          </div>

          {/* FAQ Section */}
          <div className='bg-white rounded-xl p-6 shadow-lg border border-slate-100'>
            <h3 className='text-xl font-bold text-slate-800 mb-4'>Quick Help</h3>
            <div className='space-y-3'>
              <div>
                <p className='font-semibold text-slate-700'>Need to modify your booking?</p>
                <p className='text-sm text-slate-600'>Visit "My Bookings" or call us directly</p>
              </div>
              <div>
                <p className='font-semibold text-slate-700'>Payment issues?</p>
                <p className='text-sm text-slate-600'>Check your email for payment confirmation or contact support</p>
              </div>
              <div>
                <p className='font-semibold text-slate-700'>Want to list your hotel?</p>
                <p className='text-sm text-slate-600'>Register as a hotel owner to get started</p>
              </div>
            </div>
          </div>

          {/* Map Section */}
          <div className='bg-white rounded-xl shadow-lg border border-slate-100 overflow-hidden'>
            <div className='p-6 pb-0'>
              <h3 className='text-xl font-bold text-slate-800 mb-2'>Our Location</h3>
              <p className='text-slate-600 mb-4'>Visit our headquarters in Coimbatore</p>
            </div>
            <div className='h-48 bg-gradient-to-br from-slate-100 via-blue-100 to-indigo-100 flex items-center justify-center'>
              <div className='text-center text-slate-600'>
                <div className='text-4xl mb-2'>🗺️</div>
                <p className='font-medium'>Interactive Map</p>
                <p className='text-sm'>Coimbatore, Tamil Nadu</p>
                <a
                  href="https://maps.google.com/?q=Coimbatore,Tamil+Nadu"
                  target="_blank"
                  rel="noopener noreferrer"
                  className='inline-block mt-2 text-blue-600 hover:text-blue-800 font-medium text-sm'
                >
                  View on Google Maps →
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom CTA Section */}
      <div className='mt-16 text-center bg-white rounded-2xl shadow-lg p-8 border border-gray-100'>
        <h2 className='text-2xl font-bold text-gray-800 mb-4'>
          Still have questions?
        </h2>
        <p className='text-gray-600 mb-6'>
          Our support team is available 24/7 to help you with any inquiries
        </p>
        <div className='flex flex-col sm:flex-row gap-4 justify-center'>
          <a
            href="tel:+916383897263"
            className='bg-gradient-to-r from-green-500 to-green-600 text-white px-8 py-3 rounded-lg font-semibold hover:from-green-600 hover:to-green-700 transition-all duration-300 transform hover:scale-105'
          >
            📞 Call Now
          </a>
          <a
            href="https://wa.me/916383897263?text=Hello%2C%20I%20need%20help%20with%20QuickStay"
            target="_blank"
            rel="noopener noreferrer"
            className='bg-gradient-to-r from-blue-500 to-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:from-blue-600 hover:to-blue-700 transition-all duration-300 transform hover:scale-105'
          >
            💬 WhatsApp
          </a>
        </div>
      </div>
    </div>
  )
}

export default ContactUs