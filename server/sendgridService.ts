/**
 * SendGrid Email Service - Updated for 2025 API v3
 * Handles transactional emails for contact forms, notifications, and system alerts
 */

import sgMail from '@sendgrid/mail';

interface EmailParams {
  to: string;
  from: string;
  subject: string;
  text?: string;
  html?: string;
}

interface ContactFormNotification {
  name: string;
  email: string;
  subject: string;
  message: string;
  category: string;
  isAdvertiser?: boolean;
}

class SendGridService {
  private isConfigured: boolean = false;

  constructor() {
    if (!process.env.SENDGRID_API_KEY) {
      console.warn('SendGrid API key not configured. Transactional emails will be disabled.');
      return;
    }

    // Set API key using the updated method
    sgMail.setApiKey(process.env.SENDGRID_API_KEY);
    this.isConfigured = true;
    
    console.log('SendGrid configured successfully for transactional emails');
  }

  /**
   * Send contact form notification to admin
   */
  async sendContactFormNotification(
    adminEmail: string,
    formData: ContactFormNotification
  ): Promise<boolean> {
    if (!this.isConfigured) {
      console.error('SendGrid not configured - cannot send contact form notification');
      return false;
    }

    try {
      const emailSubject = formData.isAdvertiser 
        ? `🔔 طلب إعلان جديد من ${formData.name}`
        : `💬 رسالة جديدة من ${formData.name}`;

      const emailHtml = this.generateContactFormHTML(formData);
      const emailText = this.generateContactFormText(formData);

      const msg = {
        to: adminEmail,
        from: 'admin@osfoor.news', // Must be verified in SendGrid
        subject: emailSubject,
        text: emailText,
        html: emailHtml,
        replyTo: formData.email
      };

      await sgMail.send(msg);

      console.log(`Contact form notification sent to ${adminEmail} for ${formData.name}`);
      return true;
    } catch (error: any) {
      console.error('SendGrid contact form notification error:', error);
      
      // Enhanced error handling for different error types
      if (error.response) {
        const { statusCode, body } = error.response;
        
        switch (statusCode) {
          case 401:
            console.error('❌ SendGrid Authentication Error: Invalid API key');
            break;
          case 403:
            console.error('❌ SendGrid Domain Verification Required:');
            console.error('   1. Go to https://app.sendgrid.com/');
            console.error('   2. Settings → Sender Authentication');
            console.error('   3. Verify domain "osfoor.news" or email "admin@osfoor.news"');
            console.error('   4. Ensure sender email is verified');
            break;
          case 413:
            console.error('❌ SendGrid Error: Email content too large');
            break;
          case 429:
            console.error('❌ SendGrid Rate Limit: Too many requests');
            if (error.response.headers['retry-after']) {
              console.error(`   Retry after: ${error.response.headers['retry-after']} seconds`);
            }
            break;
          default:
            console.error(`❌ SendGrid Error ${statusCode}:`, body);
        }
      }
      
      return false;
    }
  }

  /**
   * Send generic email
   */
  async sendEmail(params: EmailParams): Promise<boolean> {
    if (!this.isConfigured) {
      console.error('SendGrid not configured - cannot send email');
      return false;
    }

    try {
      const msg = {
        to: params.to,
        from: params.from,
        subject: params.subject,
        text: params.text,
        html: params.html,
      };

      await sgMail.send(msg);
      
      console.log(`Email sent successfully to ${params.to}`);
      return true;
    } catch (error: any) {
      console.error('SendGrid email error:', error);
      
      if (error.response) {
        console.error(`SendGrid Error ${error.response.statusCode}:`, error.response.body);
      }
      
      return false;
    }
  }

  /**
   * Generate HTML email template for contact form
   */
  private generateContactFormHTML(formData: ContactFormNotification): string {
    const isAdvertiser = formData.isAdvertiser;
    const headerColor = isAdvertiser ? '#EC4E20' : '#2563eb';
    const headerText = isAdvertiser ? 'طلب إعلان جديد' : 'رسالة جديدة';
    const categoryText = isAdvertiser ? 'إعلان' : formData.category;

    return `
      <!DOCTYPE html>
      <html dir="rtl" lang="ar">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>رسالة من موقع عصفور</title>
      </head>
      <body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f8fafc; margin: 0; padding: 20px; direction: rtl;">
        <div style="max-width: 600px; margin: 0 auto; background-color: white; border-radius: 8px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); overflow: hidden;">
          
          <!-- Header -->
          <div style="background: linear-gradient(135deg, ${headerColor} 0%, #ff9505 100%); color: white; padding: 30px; text-align: center;">
            <h1 style="margin: 0; font-size: 24px; font-weight: bold;">${headerText}</h1>
            <p style="margin: 10px 0 0 0; opacity: 0.9;">موقع عصفور - منصة الأخبار العربية</p>
          </div>

          <!-- Content -->
          <div style="padding: 30px;">
            <div style="background-color: #f1f5f9; border-radius: 6px; padding: 20px; margin-bottom: 20px;">
              <h2 style="color: #1e293b; margin: 0 0 15px 0; font-size: 18px;">تفاصيل الرسالة:</h2>
              
              <div style="margin-bottom: 15px;">
                <strong style="color: #475569;">الاسم:</strong>
                <span style="color: #1e293b; margin-right: 10px;">${formData.name}</span>
              </div>
              
              <div style="margin-bottom: 15px;">
                <strong style="color: #475569;">البريد الإلكتروني:</strong>
                <a href="mailto:${formData.email}" style="color: ${headerColor}; text-decoration: none; margin-right: 10px;">${formData.email}</a>
              </div>
              
              <div style="margin-bottom: 15px;">
                <strong style="color: #475569;">الموضوع:</strong>
                <span style="color: #1e293b; margin-right: 10px;">${formData.subject}</span>
              </div>
              
              <div style="margin-bottom: 15px;">
                <strong style="color: #475569;">الفئة:</strong>
                <span style="background-color: ${headerColor}; color: white; padding: 4px 8px; border-radius: 4px; font-size: 12px; margin-right: 10px;">${categoryText}</span>
              </div>
            </div>

            <div style="background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 6px; padding: 20px;">
              <h3 style="color: #1e293b; margin: 0 0 15px 0; font-size: 16px;">محتوى الرسالة:</h3>
              <div style="color: #374151; line-height: 1.6; white-space: pre-wrap;">${formData.message}</div>
            </div>

            <!-- Action Buttons -->
            <div style="margin-top: 30px; text-align: center;">
              <a href="mailto:${formData.email}?subject=رد على: ${formData.subject}" 
                 style="background-color: ${headerColor}; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block; margin: 0 10px;">
                الرد على الرسالة
              </a>
              <a href="/admin/contact-messages" 
                 style="background-color: #64748b; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block; margin: 0 10px;">
                إدارة الرسائل
              </a>
            </div>
          </div>

          <!-- Footer -->
          <div style="background-color: #f8fafc; padding: 20px; text-align: center; border-top: 1px solid #e2e8f0;">
            <p style="color: #64748b; margin: 0; font-size: 14px;">
              هذه رسالة آلية من موقع عصفور<br>
              للتحكم في إعدادات الإشعارات، قم بزيارة لوحة التحكم
            </p>
          </div>

        </div>
      </body>
      </html>
    `;
  }

  /**
   * Generate plain text email for contact form
   */
  private generateContactFormText(formData: ContactFormNotification): string {
    const headerText = formData.isAdvertiser ? 'طلب إعلان جديد' : 'رسالة جديدة';
    const categoryText = formData.isAdvertiser ? 'إعلان' : formData.category;

    return `
${headerText} - موقع عصفور

تفاصيل الرسالة:
الاسم: ${formData.name}
البريد الإلكتروني: ${formData.email}  
الموضوع: ${formData.subject}
الفئة: ${categoryText}

محتوى الرسالة:
${formData.message}

---
هذه رسالة آلية من موقع عصفور
للرد على هذه الرسالة، استخدم البريد الإلكتروني: ${formData.email}
    `.trim();
  }

  /**
   * Test SendGrid configuration
   */
  async testConfiguration(testEmail: string): Promise<boolean> {
    if (!this.isConfigured || !this.mailService) {
      return false;
    }

    try {
      await this.sendEmail({
        to: testEmail,
        from: 'noreply@osfoor.com',
        subject: 'اختبار إعداد SendGrid - موقع عصفور',
        text: 'هذه رسالة اختبار للتأكد من عمل خدمة البريد الإلكتروني بشكل صحيح.',
        html: '<p style="direction: rtl;">هذه رسالة اختبار للتأكد من عمل خدمة البريد الإلكتروني بشكل صحيح.</p>'
      });
      
      return true;
    } catch (error) {
      console.error('SendGrid test failed:', error);
      return false;
    }
  }
}

export const sendGridService = new SendGridService();