const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
  const { SMTP_HOST, SMTP_PORT, SMTP_EMAIL, SMTP_PASSWORD } = process.env;

  if (!SMTP_HOST || !SMTP_EMAIL || !SMTP_PASSWORD) {
    return { skipped: true, reason: 'SMTP not configured' };
  }

  const fromEmail = process.env.FROM_EMAIL || SMTP_EMAIL;
  const fromName = process.env.FROM_NAME || 'Haven Cafe';

  try {
    const transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT) || 587,
      auth: {
        user: SMTP_EMAIL,
        pass: SMTP_PASSWORD
      }
    });

    const message = {
      from: `${fromName} <${fromEmail}>`,
      to: options.email,
      subject: options.subject,
      html: options.html
    };

    const info = await transporter.sendMail(message);
    console.log('Message sent: %s', info.messageId);
    return info;
  } catch (error) {
    console.error('Email error:', error);
    throw new Error('Email could not be sent');
  }
};

module.exports = sendEmail;
