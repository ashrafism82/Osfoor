/**
 * SendGrid Setup Test Script
 * This script tests your SendGrid API key and sends a test email
 */

import sgMail from '@sendgrid/mail';

// Check if API key is configured
if (!process.env.SENDGRID_API_KEY) {
  console.error('❌ SENDGRID_API_KEY environment variable not found');
  console.log('Please set your SendGrid API key:');
  console.log('export SENDGRID_API_KEY="your_api_key_here"');
  process.exit(1);
}

// Set API key
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

// Test email configuration
const testEmail = {
  to: 'hala@osfoor.news', // Your admin email
  from: 'hala@osfoor.news', // Must be verified in SendGrid
  subject: 'SendGrid Test - Osfoor News Platform',
  text: 'This is a test email to verify SendGrid integration is working correctly.',
  html: `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #EC4E20;">SendGrid Test Email</h2>
      <p>This is a test email to verify that your SendGrid integration is working correctly for the Osfoor News Platform.</p>
      <p><strong>Configuration Details:</strong></p>
      <ul>
        <li>From: hala@osfoor.news</li>
        <li>To: hala@osfoor.news</li>
        <li>API Key: Configured ✅</li>
      </ul>
      <p>If you receive this email, your SendGrid setup is working properly!</p>
      <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
      <p style="color: #666; font-size: 12px;">This email was sent from the Osfoor News Platform test script.</p>
    </div>
  `
};

async function testSendGrid() {
  console.log('🔧 Testing SendGrid configuration...');
  console.log(`📧 API Key: ${process.env.SENDGRID_API_KEY.substring(0, 20)}...`);
  console.log(`📤 From: ${testEmail.from}`);
  console.log(`📥 To: ${testEmail.to}`);
  
  try {
    await sgMail.send(testEmail);
    console.log('✅ Test email sent successfully!');
    console.log('📬 Check your inbox at hala@osfoor.news');
    console.log('');
    console.log('Next steps:');
    console.log('1. Verify domain "osfoor.news" in SendGrid Dashboard');
    console.log('2. Or verify single sender "hala@osfoor.news"');
    console.log('3. Visit: https://app.sendgrid.com/settings/sender_auth');
  } catch (error) {
    console.error('❌ SendGrid test failed:', error.message);
    
    if (error.response) {
      const { statusCode, body } = error.response;
      console.error(`Status: ${statusCode}`);
      console.error('Body:', body);
      
      switch (statusCode) {
        case 401:
          console.log('🔑 Invalid API key - check your SENDGRID_API_KEY');
          break;
        case 403:
          console.log('🔒 Domain/email verification required:');
          console.log('   1. Go to https://app.sendgrid.com/');
          console.log('   2. Settings → Sender Authentication');
          console.log('   3. Verify domain "osfoor.news" or email "hala@osfoor.news"');
          break;
        case 429:
          console.log('⏱️  Rate limit exceeded - wait a moment and try again');
          break;
        default:
          console.log('📋 Check SendGrid documentation for error details');
      }
    }
  }
}

// Run the test
testSendGrid();