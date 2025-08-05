import sgMail from '@sendgrid/mail';

if (!process.env.SENDGRID_API_KEY) {
  console.warn('SENDGRID_API_KEY not found. Email notifications will not work.');
} else {
  sgMail.setApiKey(process.env.SENDGRID_API_KEY);
}

interface NewAdminUserEmailData {
  fullName: string;
  email: string;
  role: string;
  password: string;
  adminPanelUrl: string;
}

const ROLE_NAMES_AR = {
  manager: 'مدير',
  editor: 'محرر',
  ad_executive: 'مسؤول إعلانات',
  social_media_specialist: 'أخصائي وسائل التواصل الاجتماعي',
  support_specialist: 'أخصائي دعم فني'
};

export async function sendNewAdminUserEmail(data: NewAdminUserEmailData): Promise<boolean> {
  if (!process.env.SENDGRID_API_KEY) {
    console.error('Cannot send email: SENDGRID_API_KEY not configured');
    return false;
  }

  const roleNameAr = ROLE_NAMES_AR[data.role as keyof typeof ROLE_NAMES_AR] || data.role;

  const msg = {
    to: data.email,
    from: 'admin@osfoor.com', // This should be your verified SendGrid sender
    subject: 'مرحباً بك في لوحة إدارة عصفور - Welcome to Osfoor Admin Panel',
    html: `
      <div dir="rtl" style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9;">
        <div style="background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
          <div style="text-align: center; margin-bottom: 30px;">
            <img src="https://osfoor.com/logo.png" alt="Osfoor" style="height: 60px; margin-bottom: 20px;">
            <h1 style="color: #EC4E20; margin: 0;">مرحباً بك في عصفور</h1>
            <p style="color: #666; margin: 10px 0 0 0;">منصة تجميع الأخبار العربية الرائدة</p>
          </div>
          
          <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 25px;">
            <h2 style="color: #333; margin-top: 0;">مرحباً ${data.fullName}،</h2>
            <p style="color: #555; line-height: 1.6;">
              تم تعيينك كمسؤول في منصة عصفور لتجميع الأخبار العربية. نحن متحمسون لانضمامك إلى فريقنا!
            </p>
          </div>
          
          <div style="background-color: #fff3f0; border: 1px solid #EC4E20; padding: 20px; border-radius: 8px; margin-bottom: 25px;">
            <h3 style="color: #EC4E20; margin-top: 0;">معلومات حسابك:</h3>
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 8px 0; color: #666; width: 120px;"><strong>البريد الإلكتروني:</strong></td>
                <td style="padding: 8px 0; color: #333;">${data.email}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #666;"><strong>كلمة المرور:</strong></td>
                <td style="padding: 8px 0; color: #333; font-family: monospace; background: #f5f5f5; padding: 5px 10px; border-radius: 4px;">${data.password}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #666;"><strong>دورك:</strong></td>
                <td style="padding: 8px 0; color: #EC4E20; font-weight: bold;">${roleNameAr}</td>
              </tr>
            </table>
          </div>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${data.adminPanelUrl}" style="display: inline-block; background-color: #EC4E20; color: white; padding: 15px 30px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px;">
              دخول إلى لوحة الإدارة
            </a>
          </div>
          
          <div style="background-color: #f8f9fa; padding: 15px; border-radius: 6px; margin-top: 25px;">
            <p style="color: #666; margin: 0; font-size: 14px; text-align: center;">
              <strong>ملاحظة أمنية:</strong> يُرجى تغيير كلمة المرور فور تسجيل الدخول لأول مرة
            </p>
          </div>
          
          <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee;">
            <p style="color: #999; font-size: 12px; margin: 0;">
              هذه رسالة آلية من منصة عصفور. يُرجى عدم الرد على هذا البريد الإلكتروني.
            </p>
            <p style="color: #999; font-size: 12px; margin: 5px 0 0 0;">
              © 2025 عصفور. جميع الحقوق محفوظة.
            </p>
          </div>
        </div>
      </div>
      
      <!-- English Version -->
      <div dir="ltr" style="font-family: Arial, sans-serif; max-width: 600px; margin: 20px auto 0; padding: 20px; background-color: #f9f9f9;">
        <div style="background-color: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #EC4E20; margin: 0;">Welcome to Osfoor</h1>
            <p style="color: #666; margin: 10px 0 0 0;">Leading Arabic News Aggregation Platform</p>
          </div>
          
          <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 25px;">
            <h2 style="color: #333; margin-top: 0;">Hello ${data.fullName},</h2>
            <p style="color: #555; line-height: 1.6;">
              You have been assigned as an administrator on the Osfoor Arabic news aggregation platform. We're excited to have you join our team!
            </p>
          </div>
          
          <div style="background-color: #fff3f0; border: 1px solid #EC4E20; padding: 20px; border-radius: 8px; margin-bottom: 25px;">
            <h3 style="color: #EC4E20; margin-top: 0;">Your Account Details:</h3>
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 8px 0; color: #666; width: 120px;"><strong>Email:</strong></td>
                <td style="padding: 8px 0; color: #333;">${data.email}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #666;"><strong>Password:</strong></td>
                <td style="padding: 8px 0; color: #333; font-family: monospace; background: #f5f5f5; padding: 5px 10px; border-radius: 4px;">${data.password}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; color: #666;"><strong>Role:</strong></td>
                <td style="padding: 8px 0; color: #EC4E20; font-weight: bold;">${roleNameAr} (${data.role})</td>
              </tr>
            </table>
          </div>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${data.adminPanelUrl}" style="display: inline-block; background-color: #EC4E20; color: white; padding: 15px 30px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px;">
              Access Admin Panel
            </a>
          </div>
          
          <div style="background-color: #f8f9fa; padding: 15px; border-radius: 6px; margin-top: 25px;">
            <p style="color: #666; margin: 0; font-size: 14px; text-align: center;">
              <strong>Security Note:</strong> Please change your password upon first login
            </p>
          </div>
          
          <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee;">
            <p style="color: #999; font-size: 12px; margin: 0;">
              This is an automated message from Osfoor platform. Please do not reply to this email.
            </p>
            <p style="color: #999; font-size: 12px; margin: 5px 0 0 0;">
              © 2025 Osfoor. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    `
  };

  try {
    await sgMail.send(msg);
    console.log(`✅ New admin user email sent to ${data.email}`);
    return true;
  } catch (error) {
    console.error('❌ Failed to send new admin user email:', error);
    return false;
  }
}