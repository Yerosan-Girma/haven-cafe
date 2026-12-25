const mongoose = require('mongoose');
const { validationResult } = require('express-validator');
const Contact = require('../models/Contact');
const sendEmail = require('../utils/sendEmail');
const escapeHtml = require('../utils/escapeHtml');

// @desc    Submit contact form
// @route   POST /api/contact
// @access  Public
exports.submitContact = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: errors.array().map(e => e.msg).join(', '),
        errors: errors.array()
      });
    }

    const { name, email, phone, subject, message, preferredContact } = req.body;

    const contact = await Contact.create({
      name: String(name).trim(),
      email: String(email).trim().toLowerCase(),
      phone,
      subject: String(subject).trim(),
      message: String(message).trim(),
      preferredContact: preferredContact || 'email'
    });

    try {
      if (process.env.SMTP_EMAIL) {
        await sendEmail({
          email: process.env.SMTP_EMAIL,
          subject: `New Contact Form Submission: ${subject}`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h2>New Contact Form Submission</h2>
              <div style="background: #f9f9f9; padding: 20px; border-radius: 5px; margin: 20px 0;">
                <p><strong>From:</strong> ${escapeHtml(contact.name)}</p>
                <p><strong>Email:</strong> ${escapeHtml(contact.email)}</p>
                ${phone ? `<p><strong>Phone:</strong> ${escapeHtml(phone)}</p>` : ''}
                <p><strong>Subject:</strong> ${escapeHtml(contact.subject)}</p>
                <p><strong>Preferred Contact:</strong> ${escapeHtml(contact.preferredContact)}</p>
                <hr />
                <p><strong>Message:</strong></p>
                <p>${escapeHtml(contact.message)}</p>
              </div>
            </div>
          `
        });
      }

      await sendEmail({
        email: contact.email,
        subject: 'Thank you for contacting Haven Cafe!',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2>Thank You for Contacting Us!</h2>
            <p>Dear ${escapeHtml(contact.name)},</p>
            <p>We have received your message regarding "${escapeHtml(contact.subject)}".</p>
            <p>Our team will review your message and get back to you within 24 hours.</p>
            <p>Best regards,<br/>The Haven Cafe Team</p>
          </div>
        `
      });
    } catch (emailError) {
      console.error('Email sending failed:', emailError.message);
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
        message: messages.join(', ')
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
    const filter = {};
    if (req.query.status) {
      filter.status = req.query.status;
    }

    let query = Contact.find(filter);

    if (req.query.sort) {
      const sortBy = req.query.sort.split(',').join(' ');
      query = query.sort(sortBy);
    } else {
      query = query.sort('-createdAt');
    }

    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const total = await Contact.countDocuments(filter);

    query = query.skip(startIndex).limit(limit);
    const contacts = await query;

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
      total,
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

// @desc    Update contact message status / send reply
// @route   PUT /api/contact/:id
// @access  Private/Admin/Staff
exports.updateContactStatus = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({
        success: false,
        message: 'Contact message not found'
      });
    }

    const contact = await Contact.findById(req.params.id);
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
      if (!status) contact.status = 'replied';

      try {
        await sendEmail({
          email: contact.email,
          subject: `Re: ${contact.subject}`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h2>Response to Your Inquiry</h2>
              <p>Dear ${escapeHtml(contact.name)},</p>
              <div style="background: #f9f9f9; padding: 20px; border-radius: 5px; margin: 20px 0;">
                <p><strong>Your original message:</strong></p>
                <p>${escapeHtml(contact.message.substring(0, 200))}${contact.message.length > 200 ? '...' : ''}</p>
                <hr />
                <p><strong>Our response:</strong></p>
                <p>${escapeHtml(replyMessage)}</p>
              </div>
              <p>Best regards,<br/>The Haven Cafe Team</p>
            </div>
          `
        });
      } catch (emailError) {
        console.error('Reply email failed:', emailError.message);
      }
    }

    await contact.save();

    res.json({
      success: true,
      data: contact
    });
  } catch (error) {
    console.error(error);
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({
        success: false,
        message: messages.join(', ')
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server Error'
    });
  }
};
