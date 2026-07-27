const Contact = require('../models/Contact');
const sendEmail = require('../utils/sendEmail');

// @desc    Submit contact form
// @route   POST /api/contact
// @access  Public
exports.submitContact = async (req, res) => {
  try {
    const { name, email, phone, subject, message, preferredContact } = req.body;

    // Create contact message
    const contact = await Contact.create({
      name,
      email,
      phone,
      subject,
      message,
      preferredContact: preferredContact || 'email'
    });

    // Send notification email to café owner
    try {
      await sendEmail({
        email: process.env.SMTP_EMAIL, // Send to café owner
        subject: `New Contact Form Submission: ${subject}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2>New Contact Form Submission</h2>
            
            <div style="background: #f9f9f9; padding: 20px; border-radius: 5px; margin: 20px 0;">
              <p><strong>From:</strong> ${name}</p>
              <p><strong>Email:</strong> ${email}</p>
              ${phone ? `<p><strong>Phone:</strong> ${phone}</p>` : ''}
              <p><strong>Subject:</strong> ${subject}</p>
              <p><strong>Preferred Contact:</strong> ${preferredContact || 'email'}</p>
              <hr />
              <p><strong>Message:</strong></p>
              <p>${message}</p>
            </div>
            
            <p style="color: #666; font-size: 12px;">
              Submitted on: ${new Date().toLocaleString()}
            </p>
          </div>
        `
      });

      // Send auto-reply to customer
      await sendEmail({
        email: email,
        subject: 'Thank you for contacting us!',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2>Thank You for Contacting Us!</h2>
            <p>Dear ${name},</p>
            <p>We have received your message regarding "${subject}".</p>
            <p>Our team will review your message and get back to you within 24 hours.</p>
            
            <div style="background: #f9f9f9; padding: 20px; border-radius: 5px; margin: 20px 0;">
              <p><strong>Your Message:</strong></p>
              <p>${message.substring(0, 200)}${message.length > 200 ? '...' : ''}</p>
            </div>
            
            <p>Best regards,<br/>The Café Team</p>
          </div>
        `
      });
    } catch (emailError) {
      console.error('Email sending failed:', emailError);
      // Don't fail the contact submission if email fails
    }

    res.status(201).json({
      success: true,
      data: contact,
      message: 'Your message has been sent successfully!'
    });
  } catch (error) {
    console.error(error);
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({
        success: false,
        message: messages
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server Error'
    });
  }
};

// @desc    Get all contact messages
// @route   GET /api/contact
// @access  Private/Admin/Staff
exports.getContacts = async (req, res) => {
  try {
    let query = Contact.find();

    // Filter by status
    if (req.query.status) {
      query = query.find({ status: req.query.status });
    }

    // Sort
    if (req.query.sort) {
      const sortBy = req.query.sort.split(',').join(' ');
      query = query.sort(sortBy);
    } else {
      query = query.sort('-createdAt');
    }

    // Pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const total = await Contact.countDocuments();

    query = query.skip(startIndex).limit(limit);

    const contacts = await query;

    // Pagination result
    const pagination = {};

    if (endIndex < total) {
      pagination.next = { page: page + 1, limit };
    }

    if (startIndex > 0) {
      pagination.prev = { page: page - 1, limit };
    }

    res.json({
      success: true,
      count: contacts.length,
      pagination,
      data: contacts
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server Error'
    });
  }
};

// @desc    Update contact message status
// @route   PUT /api/contact/:id
// @access  Private/Admin/Staff
exports.updateContactStatus = async (req, res) => {
  try {
    let contact = await Contact.findById(req.params.id);

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact message not found'
      });
    }

    const { status, replyMessage } = req.body;

    if (status) contact.status = status;
    if (replyMessage) {
      contact.replyMessage = replyMessage;
      contact.repliedAt = Date.now();
      
      // Send reply email to customer
      try {
        await sendEmail({
          email: contact.email,
          subject: `Re: ${contact.subject}`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h2>Response to Your Inquiry</h2>
              <p>Dear ${contact.name},</p>
              
              <div style="background: #f9f9f9; padding: 20px; border-radius: 5px; margin: 20px 0;">
                <p><strong>Your original message:</strong></p>
                <p>${contact.message.substring(0, 200)}${contact.message.length > 200 ? '...' : ''}</p>
                <hr />
                <p><strong>Our response:</strong></p>
                <p>${replyMessage}</p>
              </div>
              
              <p>Best regards,<br/>The Café Team</p>
            </div>
          `
        });
      } catch (emailError) {
        console.error('Reply email failed:', emailError);
      }
    }

    await contact.save();

    res.json({
      success: true,
      data: contact
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server Error'
    });
  }
};