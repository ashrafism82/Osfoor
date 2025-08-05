import { MailService } from '@sendgrid/mail';

if (!process.env.SENDGRID_API_KEY) {
  throw new Error("SENDGRID_API_KEY environment variable must be set");
}

const mailService = new MailService();
mailService.setApiKey(process.env.SENDGRID_API_KEY);

interface AdminWelcomeEmailParams {
  to: string;
  fullName: string;
  email: string;
  password: string;
  role: string;
  adminPanelUrl?: string;
}

export async function sendAdminWelcomeEmail(params: AdminWelcomeEmailParams): Promise<boolean> {
  try {
    const adminPanelUrl = params.adminPanelUrl || `${process.env.REPLIT_DOMAINS?.split(',')[0] ? `https://${process.env.REPLIT_DOMAINS.split(',')[0]}` : 'http://localhost:5000'}/admin`;
    
    const roleNameMap: Record<string, string> = {
      'manager': 'مدير',
      'editor': 'محرر', 
      'ad_executive': 'مدير إعلانات',
      'social_media_specialist': 'أخصائي وسائل التواصل',
      'support_specialist': 'أخصائي دعم'
    };

    const roleName = roleNameMap[params.role] || params.role;

    await mailService.send({
      to: params.to,
      from: 'admin@osfoor.news', // This should be verified domain
      subject: 'مرحباً بك في لوحة تحكم عصفور - تم إنشاء حسابك الإداري',
      html: `
        <!DOCTYPE html>
        <html dir="rtl" lang="ar">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>مرحباً بك في عصفور</title>
          <style>
            body {
              font-family: 'Arial', sans-serif;
              background-color: #f5f5f5;
              margin: 0;
              padding: 20px;
              direction: rtl;
            }
            .container {
              max-width: 600px;
              margin: 0 auto;
              background-color: white;
              border-radius: 10px;
              box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
              overflow: hidden;
            }
            .header {
              background: linear-gradient(135deg, #EC4E20 0%, #FF9505 100%);
              color: white;
              padding: 30px;
              text-align: center;
            }
            .header h1 {
              margin: 0;
              font-size: 28px;
              font-weight: bold;
            }
            .content {
              padding: 30px;
            }
            .welcome-text {
              font-size: 18px;
              color: #333;
              line-height: 1.6;
              margin-bottom: 20px;
            }
            .credentials-box {
              background-color: #f8f9fa;
              border: 2px solid #EC4E20;
              border-radius: 8px;
              padding: 20px;
              margin: 20px 0;
            }
            .credential-item {
              margin: 10px 0;
              font-size: 16px;
            }
            .credential-label {
              font-weight: bold;
              color: #EC4E20;
            }
            .credential-value {
              background-color: #e9ecef;
              padding: 8px 12px;
              border-radius: 4px;
              font-family: monospace;
              color: #333;
              margin-right: 10px;
              display: inline-block;
              min-width: 200px;
            }
            .login-button {
              display: inline-block;
              background: linear-gradient(135deg, #EC4E20 0%, #FF9505 100%);
              color: white;
              text-decoration: none;
              padding: 15px 30px;
              border-radius: 25px;
              font-size: 18px;
              font-weight: bold;
              margin: 20px 0;
              text-align: center;
              transition: transform 0.2s;
            }
            .login-button:hover {
              transform: translateY(-2px);
            }
            .footer {
              background-color: #f8f9fa;
              padding: 20px;
              text-align: center;
              color: #666;
              border-top: 1px solid #dee2e6;
            }
            .role-badge {
              background-color: #EC4E20;
              color: white;
              padding: 5px 15px;
              border-radius: 20px;
              font-size: 14px;
              font-weight: bold;
              display: inline-block;
              margin: 10px 0;
            }
            .security-note {
              background-color: #fff3cd;
              border: 1px solid #ffeaa7;
              border-radius: 6px;
              padding: 15px;
              margin: 20px 0;
              color: #856404;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🕊️ مرحباً بك في عصفور</h1>
            </div>
            
            <div class="content">
              <p class="welcome-text">
                مرحباً <strong>${params.fullName}</strong>،
              </p>
              
              <p class="welcome-text">
                تم إنشاء حسابك الإداري بنجاح في منصة عصفور للأخبار. يسعدنا انضمامك إلى فريقنا كـ
                <span class="role-badge">${roleName}</span>
              </p>
              
              <div class="credentials-box">
                <h3 style="color: #EC4E20; margin-top: 0;">بيانات تسجيل الدخول:</h3>
                
                <div class="credential-item">
                  <span class="credential-label">البريد الإلكتروني:</span>
                  <span class="credential-value">${params.email}</span>
                </div>
                
                <div class="credential-item">
                  <span class="credential-label">كلمة المرور:</span>
                  <span class="credential-value">${params.password}</span>
                </div>
              </div>
              
              <div class="security-note">
                <strong>ملاحظة أمنية مهمة:</strong>
                يُرجى تغيير كلمة المرور فور تسجيل الدخول الأول لضمان أمان حسابك.
              </div>
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="${adminPanelUrl}" class="login-button">
                  دخول لوحة التحكم
                </a>
              </div>
              
              <p class="welcome-text">
                رابط لوحة التحكم: <a href="${adminPanelUrl}" style="color: #EC4E20;">${adminPanelUrl}</a>
              </p>
              
              <p class="welcome-text">
                أهلاً وسهلاً بك في فريق عصفور! نحن متحمسون للعمل معك لتقديم أفضل تجربة إخبارية للعالم العربي.
              </p>
            </div>
            
            <div class="footer">
              <p>© 2025 عصفور - منصة الأخبار العربية الشاملة</p>
              <p>إذا كان لديك أي استفسارات، لا تتردد في التواصل معنا</p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
مرحباً ${params.fullName}،

تم إنشاء حسابك الإداري بنجاح في منصة عصفور للأخبار.

بيانات تسجيل الدخول:
البريد الإلكتروني: ${params.email}
كلمة المرور: ${params.password}
الدور: ${roleName}

رابط لوحة التحكم: ${adminPanelUrl}

يُرجى تغيير كلمة المرور فور تسجيل الدخول الأول لضمان أمان حسابك.

أهلاً وسهلاً بك في فريق عصفور!

© 2025 عصفور - منصة الأخبار العربية الشاملة
      `
    });

    console.log(`Admin welcome email sent successfully to ${params.to}`);
    return true;
  } catch (error) {
    console.error('SendGrid email error:', error);
    return false;
  }
}

export { mailService };