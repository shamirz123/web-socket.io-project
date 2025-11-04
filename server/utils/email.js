const nodemailer = require('nodemailer');

// Create transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// Send OTP email
const sendOTPEmail = async (email, otp) => {
  try {
    const mailOptions = {
      from: `"ArtVerse" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Your OTP Code - ArtVerse',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; border-radius: 15px;">
          <h2 style="text-align: center; margin-bottom: 20px;">🎨 ArtVerse</h2>
          <div style="background: rgba(255,255,255,0.1); padding: 20px; border-radius: 10px; text-align: center;">
            <h3 style="margin-bottom: 15px;">Your One-Time Password</h3>
            <div style="font-size: 48px; font-weight: bold; letter-spacing: 10px; margin: 20px 0;">${otp}</div>
            <p style="margin: 0; opacity: 0.8;">This code will expire in 10 minutes</p>
          </div>
          <p style="text-align: center; margin-top: 20px; opacity: 0.7; font-size: 12px;">
            If you didn't request this code, please ignore this email.
          </p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    return true;
  } catch (error) {
    console.error('Email sending error:', error);
    throw new Error('Failed to send email');
  }
};

module.exports = {
  sendOTPEmail,
  transporter
};