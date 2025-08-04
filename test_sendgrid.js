// Quick test to verify SendGrid is working
import { sendGridService } from './server/sendgridService.js';

const testEmail = 'admin@osfoor.com'; // Replace with your email

// Test contact form notification
const testFormData = {
  name: 'اختبار النظام',
  email: 'test@example.com',
  subject: 'اختبار إعداد SendGrid',
  message: 'هذه رسالة اختبار للتأكد من عمل خدمة البريد الإلكتروني بشكل صحيح.\n\nإذا وصلتك هذه الرسالة، فإن إعداد SendGrid يعمل بنجاح.',
  category: 'اختبار',
  isAdvertiser: false
};

console.log('🧪 Testing SendGrid configuration...');

sendGridService.sendContactFormNotification(testEmail, testFormData)
  .then(success => {
    if (success) {
      console.log('✅ SendGrid test successful! Check your email inbox.');
    } else {
      console.log('❌ SendGrid test failed - check the logs above.');
    }
    process.exit(success ? 0 : 1);
  })
  .catch(error => {
    console.error('❌ SendGrid test error:', error);
    process.exit(1);
  });