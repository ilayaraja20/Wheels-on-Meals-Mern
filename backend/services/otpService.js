const nodemailer = require('nodemailer');

const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

const sendOTPEmail = async (userEmail, otp) => {
  try {
    const transporter = createTransporter();
    
    const mailOptions = {
      from: `"Wheels on Meals" <${process.env.EMAIL_USER}>`,
      to: userEmail,
      subject: 'Password Reset OTP - Wheels on Meals',
      html: `
        <div style="max-width: 600px; margin: 0 auto; padding: 20px; font-family: Arial, sans-serif;">
          <div style="background-color: #f8f9fa; padding: 30px; border-radius: 10px; text-align: center;">
            <h2 style="color: #333; margin-bottom: 20px;">🍽️ Wheels on Meals</h2>
            <h3 style="color: #666; margin-bottom: 30px;">Password Reset OTP</h3>
          </div>
          
          <div style="background-color: white; padding: 30px; border-radius: 10px; margin-top: 20px;">
            <p style="color: #666; line-height: 1.6;">Hello,</p>
            <p style="color: #666; line-height: 1.6;">We received a request to reset your password for your Wheels on Meals account.</p>
            <p style="color: #666; line-height: 1.6;">Use the OTP below to verify your identity and reset your password:</p>
            
            <div style="text-align: center; margin: 40px 0;">
              <div style="background-color: #007bff; color: white; padding: 20px 30px; 
                         border-radius: 10px; display: inline-block; font-size: 32px; 
                         font-weight: bold; letter-spacing: 5px; font-family: monospace;">
                ${otp}
              </div>
            </div>
            
            <p style="color: #666; line-height: 1.6;">
              <strong>Important:</strong> This OTP will expire in 5 minutes for security reasons.
            </p>
            
            <p style="color: #666; line-height: 1.6;">
              If you didn't request this password reset, please ignore this email. Your password will remain unchanged.
            </p>
          </div>
          
          <div style="text-align: center; margin-top: 30px; padding: 20px; background-color: #f8f9fa; border-radius: 10px;">
            <p style="color: #999; font-size: 12px; margin: 0;">
              © 2026 Wheels on Meals. All rights reserved.
            </p>
            <p style="color: #999; font-size: 12px; margin: 5px 0 0 0;">
              This is an automated message, please do not reply to this email.
            </p>
          </div>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log(`OTP email sent to ${userEmail} with OTP: ${otp}`);
    
  } catch (error) {
    console.error('Error sending OTP email:', error);
    throw error;
  }
};

module.exports = {
  generateOTP,
  sendOTPEmail,
};
