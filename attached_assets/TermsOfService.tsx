import React from 'react';
import { Shield, UserCheck, FileText, Eye, AlertTriangle, Mail } from 'lucide-react';
export const TermsOfService = () => {
  const sections = [{
    id: 'overview',
    title: 'نظرة عامة',
    icon: Shield,
    content: `مرحباً بك في عصفور ("الموقع" أو "نحن" أو "خدماتنا"). باستخدامك لموقعنا، فإنك توافق على الالتزام بهذه الشروط والأحكام ("الشروط"). يرجى قراءة هذه الشروط بعناية قبل استخدام الموقع.
نحن نحتفظ بالحق في تعديل هذه الشروط في أي وقت. سيتم إخطار المستخدمين بأي تغييرات جوهرية عبر البريد الإلكتروني أو من خلال إشعار على موقعنا.`
  }, {
    id: 'user-agreement',
    title: 'اتفاقية المستخدم',
    icon: UserCheck,
    content: `1. يجب أن يكون عمرك 13 عاماً على الأقل لاستخدام خدماتنا.
2. أنت مسؤول عن الحفاظ على سرية معلومات حسابك.
3. يجب عليك تقديم معلومات دقيقة وحديثة عند التسجيل.
4. يحظر إنشاء حسابات متعددة لنفس الشخص.
5. نحتفظ بالحق في إنهاء أو تعليق حسابك في حالة انتهاك هذه الشروط.`
  }, {
    id: 'content',
    title: 'المحتوى والاستخدام',
    icon: FileText,
    content: `1. المحتوى المنشور:
   - يجب أن يكون دقيقاً وغير مضلل
   - يجب ألا ينتهك حقوق الملكية الفكرية
   - يجب ألا يحتوي على محتوى غير قانوني أو مسيء
2. حقوق النشر:
   - تحتفظ عصفور بحقوق النشر لجميع المحتويات الأصلية
   - يجب احترام حقوق الملكية الفكرية للآخرين
3. استخدام المحتوى:
   - يُسمح بمشاركة المحتوى مع ذكر المصدر
   - يحظر إعادة نشر المحتوى لأغراض تجارية دون إذن`
  }, {
    id: 'privacy',
    title: 'الخصوصية وحماية البيانات',
    icon: Eye,
    content: `1. جمع البيانات:
   - نجمع معلومات شخصية محدودة للتسجيل
   - نستخدم ملفات تعريف الارتباط لتحسين تجربة المستخدم
2. استخدام البيانات:
   - نستخدم بياناتك لتخصيص المحتوى
   - لا نشارك معلوماتك مع أطراف ثالثة دون موافقتك
3. حماية البيانات:
   - نتخذ إجراءات أمنية لحماية بياناتك
   - نلتزم بقوانين حماية البيانات المعمول بها`
  }, {
    id: 'termination',
    title: 'إنهاء الخدمة',
    icon: AlertTriangle,
    content: `1. يحق لنا إنهاء أو تعليق حسابك في الحالات التالية:
   - انتهاك شروط الاستخدام
   - نشر محتوى غير قانوني
   - التلاعب بالنظام أو إساءة استخدامه
2. عند إنهاء الحساب:
   - سيتم حذف محتواك الشخصي
   - لن تتمكن من الوصول إلى الخدمات المميزة
   - يمكنك طلب نسخة من بياناتك خلال 30 يوماً`
  }, {
    id: 'contact',
    title: 'اتصل بنا',
    icon: Mail,
    content: `إذا كان لديك أي أسئلة حول هذه الشروط، يمكنك استخدام نموذج الاتصال في صفحة اتصل بنا مع اختيار "استفسارات الشروط والأحكام" كغرض للتواصل.`
  }];
  return <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          الشروط والأحكام
        </h1>
        <p className="text-gray-600">
          آخر تحديث: {new Date().toLocaleDateString('ar-AE')}
        </p>
      </div>
      {/* Quick Navigation */}
      <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">المحتويات</h2>
        <nav className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {sections.map(section => <a key={section.id} href={`#${section.id}`} className="flex items-center text-[#EC4E20] hover:text-[#FF9505] transition-colors">
              <section.icon className="h-5 w-5 ml-2" />
              <span>{section.title}</span>
            </a>)}
        </nav>
      </div>
      {/* Content Sections */}
      <div className="space-y-8">
        {sections.map(section => <section key={section.id} id={section.id} className="bg-white rounded-lg shadow-sm p-6 scroll-mt-8">
            <div className="flex items-center mb-4">
              <section.icon className="h-6 w-6 text-[#EC4E20] ml-3" />
              <h2 className="text-xl font-semibold text-gray-900">
                {section.title}
              </h2>
            </div>
            <div className="prose prose-lg max-w-none">
              {section.content.split('\n\n').map((paragraph, index) => <p key={index} className="text-gray-600 whitespace-pre-line">
                  {paragraph}
                </p>)}
            </div>
          </section>)}
      </div>
      {/* Footer Note */}
      <div className="mt-12 text-center text-sm text-gray-500">
        <p>
          بالضغط على "موافق" أو باستخدام موقعنا، فإنك تقر بأنك قد قرأت وفهمت
          وتوافق على الالتزام بهذه الشروط والأحكام.
        </p>
      </div>
    </div>;
};