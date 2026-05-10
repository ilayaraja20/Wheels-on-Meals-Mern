require('dotenv').config();
const nodemailer = require('nodemailer');

async function testEmail() {
  console.log('Testing email configuration...');
  console.log('Email User:', process.env.EMAIL_USER);
  console.log('Email Host:', process.env.EMAIL_HOST);
  console.log('Email Port:', process.env.EMAIL_PORT);
  console.log('Email Pass exists:', !!process.env.EMAIL_PASS);
  
  try {
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
      debug: true,
      logger: true
    });

    console.log('Testing transporter connection...');
    await transporter.verify();
    console.log('✅ Transporter connection successful!');

    const testMailOptions = {
      from: `"Wheels on Meals Test" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_USER,
      subject: 'Test Email - Wheels on Meals',
      html: `
        <h2>Test Email</h2>
        <p>This is a test email from Wheels on Meals application.</p>
        <p>If you receive this, email configuration is working correctly!</p>
      `,
    };

    console.log('Sending test email...');
    const result = await transporter.sendMail(testMailOptions);
    console.log('✅ Test email sent successfully!');
    console.log('Message ID:', result.messageId);
    console.log('Response:', result.response);

  } catch (error) {
    console.error('❌ Email test failed:', error);
    console.error('Error code:', error.code);
    console.error('Error message:', error.message);
    
    if (error.code === 'EAUTH') {
      console.log('\n🔧 Possible solutions:');
      console.log('1. Enable 2-factor authentication on your Gmail account');
      console.log('2. Generate an App Password from Google Account settings');
      console.log('3. Use the App Password instead of your regular password');
      console.log('4. Make sure "Less secure app access" is enabled if not using App Password');
    }
  }
}

testEmail();
