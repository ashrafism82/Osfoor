import React from 'react';
import { Shield, Database, Share2, Key, Cookie, UserCheck, Users, Mail, Lock } from 'lucide-react';
export const PrivacyPolicy = () => {
  const sections = [{
    id: 'overview',
    title: 'نظرة عامة',
    icon: Shield,
    content: `مرحباً بك في سياسة الخصوصية الخاصة بموقع عصفور. نحن نلتزم بحماية خصوصيتك وبياناتك الشخصية. توضح هذه السياسة كيفية جمع واستخدام وحماية معلوماتك الشخصية.
نحن نراجع ونحدث هذه السياسة بشكل دوري لضمان توافقها مع أفضل الممارسات وأحدث التشريعات المتعلقة بحماية البيانات.`
  }, {
    id: 'data-collection',
    title: 'البيانات التي نجمعها',
    icon: Database,
    content: `1. المعلومات الشخصية:
   - الاسم وعنوان البريد الإلكتروني
   - معلومات الحساب والتفضيلات
   - سجل تفاعلاتك مع الموقع
2. المعلومات التلقائية:
   - عنوان IP الخاص بك
   - نوع المتصفح ونظام التشغيل
   - الصفحات التي تزورها
   - الوقت الذي تقضيه على الموقع
3. المعلومات الاختيارية:
   - الموقع الجغرافي
   - التفضيلات الإخبارية
   - معلومات الملف الشخصي`
  }, {
    id: 'data-usage',
    title: 'كيف نستخدم بياناتك',
    icon: Share2,
    content: `1. الأغراض الأساسية:
   - تقديم الخدمات وتخصيصها
   - تحسين تجربة المستخدم
   - إرسال التنبيهات والتحديثات
2. التحليل والتطوير:
   - تحليل استخدام الموقع
   - تحسين خدماتنا
   - تطوير ميزات جديدة
3. التواصل:
   - الرد على استفساراتك
   - إرسال النشرات الإخبارية (إذا اخترت الاشتراك)
   - إخطارات الأمان المهمة`
  }, {
    id: 'data-sharing',
    title: 'مشاركة البيانات',
    icon: Key,
    content: `1. لا نبيع بياناتك الشخصية لأطراف ثالثة.
2. قد نشارك البيانات في الحالات التالية:
   - مع مقدمي الخدمات الموثوق بهم
   - عند الضرورة القانونية
   - بموافقتك الصريحة
3. الأطراف الثالثة الموثوقة:
   - خدمات التحليلات
   - مزودي خدمات الاستضافة
   - شركاء الإعلانات (إذا تم تفعيلها)`
  }, {
    id: 'cookies',
    title: 'سياسة ملفات تعريف الارتباط',
    icon: Cookie,
    content: `1. أنواع ملفات تعريف الارتباط التي نستخدمها:
   - ملفات ضرورية لتشغيل الموقع
   - ملفات تحليلية لتحسين الأداء
   - ملفات تخصيص المحتوى
2. التحكم في ملفات تعريف الارتباط:
   - يمكنك تعديل إعدادات المتصفح
   - إدارة تفضيلات ملفات التعريف
   - رفض ملفات تعريف الارتباط غير الضرورية`
  }, {
    id: 'user-rights',
    title: 'حقوق المستخدم',
    icon: UserCheck,
    content: `1. لديك الحق في:
   - الوصول إلى بياناتك الشخصية
   - تصحيح المعلومات غير الدقيقة
   - حذف بياناتك
   - الاعتراض على معالجة البيانات
2. كيفية ممارسة حقوقك:
   - تقديم طلب عبر البريد الإلكتروني
   - تعديل إعدادات حسابك
   - الاتصال بفريق الدعم`
  }, {
    id: 'children-privacy',
    title: 'خصوصية الأطفال',
    icon: Users,
    content: `1. لا نجمع عن قصد معلومات من الأطفال دون سن 13 عاماً.
2. إذا كنت ولي أمر وتعتقد أن طفلك قد قدم معلومات شخصية:
   - سنتخذ خطوات لإزالة هذه المعلومات
   - يرجى الاتصال بنا لمساعدتك
3. حماية الأطفال:
   - نتخذ تدابير إضافية لحماية خصوصية الأطفال
   - نمتثل لقوانين حماية خصوصية الأطفال`
  }, {
    id: 'security',
    title: 'الأمان والحماية',
    icon: Lock,
    content: `1. التدابير الأمنية:
   - تشفير البيانات
   - جدران الحماية
   - المراقبة المستمرة
2. حماية الحساب:
   - المصادقة الثنائية (اختياري)
   - تتبع محاولات الدخول
   - تنبيهات الأمان
3. التزامنا:
   - مراجعة وتحديث الإجراءات الأمنية
   - تدريب الموظفين على أفضل ممارسات الأمان
   - الاستجابة السريعة للحوادث الأمنية`
  }, {
    id: 'contact',
    title: 'اتصل بنا',
    icon: Mail,
    content: `إذا كان لديك أي أسئلة حول سياسة الخصوصية، يمكنك استخدام نموذج الاتصال في صفحة اتصل بنا مع اختيار "استفسارات سياسة الخصوصية" كغرض للتواصل.`
  }];
  return <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          سياسة الخصوصية
        </h1>
        <p className="text-gray-600">
          آخر تحديث: {new Date().toLocaleDateString('en-SA')}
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
          باستخدامك لموقعنا، فإنك توافق على ممارسات جمع البيانات الموضحة في
          سياسة الخصوصية هذه.
        </p>
      </div>
    </div>;
};