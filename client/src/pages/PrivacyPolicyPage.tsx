import { Header } from "../components/Header";
import { Footer } from "../components/Footer";

import { useState } from "react";
import { Shield, Eye, Lock, Users, Database, Globe } from "lucide-react";

export default function PrivacyPolicyPage() {

  return (
    <div className="bg-gray-100 dark:bg-gray-900 min-h-screen" dir="rtl">
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        {/* Page Header */}
        <div className="text-center mb-12">
          <div className="bg-[#EC4E20] text-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <Shield className="h-8 w-8" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">سياسة الخصوصية</h1>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            آخر تحديث: 15/01/2025
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-8 space-y-8">
          {/* Introduction */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">مقدمة</h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
              نحن في موقع عصفور نقدر خصوصيتك ونلتزم بحماية معلوماتك الشخصية. توضح هذه السياسة كيف نجمع 
              ونستخدم ونحمي ونشارك معلوماتك عند استخدامك لموقعنا وخدماتنا. من خلال استخدام موقعنا، 
              فإنك توافق على جمع واستخدام المعلومات وفقاً لهذه السياسة.
            </p>
          </section>

          {/* Information We Collect */}
          <section>
            <div className="flex items-center mb-4">
              <Database className="h-6 w-6 text-[#EC4E20] ml-2" />
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">المعلومات التي نجمعها</h2>
            </div>
            
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-2">المعلومات الشخصية</h3>
                <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-1">
                  <li>الاسم الكامل</li>
                  <li>عنوان البريد الإلكتروني</li>
                  <li>رقم الهاتف</li>
                  <li>الموقع الجغرافي</li>
                  <li>تفضيلات الأخبار والمواضيع</li>
                </ul>
              </div>

              <div>
                <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-2">معلومات الاستخدام</h3>
                <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-1">
                  <li>عنوان IP الخاص بك</li>
                  <li>نوع المتصفح ونظام التشغيل</li>
                  <li>الصفحات التي تزورها على موقعنا</li>
                  <li>الوقت والتاريخ الخاص بزيارتك</li>
                  <li>مصدر الإحالة</li>
                </ul>
              </div>

              <div>
                <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-2">ملفات تعريف الارتباط</h3>
                <p className="text-gray-700 dark:text-gray-300">
                  نستخدم ملفات تعريف الارتباط لتحسين تجربتك على موقعنا وتذكر تفضيلاتك. يمكنك اختيار 
                  قبول أو رفض هذه الملفات من خلال إعدادات المتصفح الخاص بك.
                </p>
              </div>
            </div>
          </section>

          {/* How We Use Information */}
          <section>
            <div className="flex items-center mb-4">
              <Eye className="h-6 w-6 text-[#EC4E20] ml-2" />
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">كيف نستخدم معلوماتك</h2>
            </div>
            
            <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-2">
              <li>تقديم وتحسين خدماتنا</li>
              <li>تخصيص المحتوى وفقاً لاهتماماتك</li>
              <li>إرسال إشعارات الأخبار والتحديثات</li>
              <li>الرد على استفساراتك وطلبات الدعم</li>
              <li>تحليل استخدام الموقع لتحسين الأداء</li>
              <li>حماية الموقع من الاستخدام غير المصرح به</li>
              <li>الامتثال للمتطلبات القانونية</li>
            </ul>
          </section>

          {/* Information Sharing */}
          <section>
            <div className="flex items-center mb-4">
              <Users className="h-6 w-6 text-[#EC4E20] ml-2" />
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">مشاركة المعلومات</h2>
            </div>
            
            <p className="text-gray-700 dark:text-gray-300 mb-4">
              نحن لا نبيع أو نؤجر أو نشارك معلوماتك الشخصية مع أطراف ثالثة، باستثناء الحالات التالية:
            </p>
            
            <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-2">
              <li>عندما نحصل على موافقتك الصريحة</li>
              <li>لحماية حقوقنا أو سلامة المستخدمين</li>
              <li>للامتثال للقوانين أو الأوامر القضائية</li>
              <li>مع مقدمي الخدمات الذين يساعدوننا في تشغيل الموقع</li>
              <li>في حالة دمج أو استحواذ على شركتنا</li>
            </ul>
          </section>

          {/* Data Security */}
          <section>
            <div className="flex items-center mb-4">
              <Lock className="h-6 w-6 text-[#EC4E20] ml-2" />
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">أمان البيانات</h2>
            </div>
            
            <p className="text-gray-700 dark:text-gray-300 mb-4">
              نتخذ تدابير أمنية مناسبة لحماية معلوماتك الشخصية من الوصول غير المصرح به أو الكشف أو التعديل أو التدمير:
            </p>
            
            <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-2">
              <li>تشفير البيانات أثناء النقل والتخزين</li>
              <li>استخدام جدران الحماية وأنظمة الأمان المتقدمة</li>
              <li>الوصول المحدود للموظفين المخولين فقط</li>
              <li>المراجعة المنتظمة للممارسات الأمنية</li>
              <li>النسخ الاحتياطي المنتظم للبيانات</li>
            </ul>
          </section>

          {/* Your Rights */}
          <section>
            <div className="flex items-center mb-4">
              <Globe className="h-6 w-6 text-[#EC4E20] ml-2" />
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">حقوقك</h2>
            </div>
            
            <p className="text-gray-700 dark:text-gray-300 mb-4">لديك الحقوق التالية فيما يتعلق بمعلوماتك الشخصية:</p>
            
            <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-2">
              <li>الوصول إلى معلوماتك الشخصية ومراجعتها</li>
              <li>تحديث أو تصحيح معلوماتك</li>
              <li>حذف حسابك ومعلوماتك</li>
              <li>الاعتراض على معالجة معلوماتك</li>
              <li>طلب نقل بياناتك</li>
              <li>سحب موافقتك في أي وقت</li>
            </ul>
          </section>

          {/* Children's Privacy */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">خصوصية الأطفال</h2>
            <p className="text-gray-700 dark:text-gray-300">
              موقعنا مخصص للأشخاص البالغين من العمر 13 عاماً فما فوق. نحن لا نجمع عمداً معلومات شخصية 
              من الأطفال دون سن 13 عاماً. إذا علمنا أننا جمعنا معلومات من طفل دون هذا السن، 
              فسنحذف هذه المعلومات على الفور.
            </p>
          </section>

          {/* Changes to Policy */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">التغييرات على هذه السياسة</h2>
            <p className="text-gray-700 dark:text-gray-300">
              قد نحدث هذه السياسة من وقت لآخر. سنخطرك بأي تغييرات مهمة عن طريق نشر السياسة الجديدة 
              على هذه الصفحة وإرسال إشعار عبر البريد الإلكتروني. ننصحك بمراجعة هذه السياسة بانتظام 
              للبقاء على اطلاع على كيفية حماية معلوماتك.
            </p>
          </section>

          {/* Contact Information */}
          <section className="bg-gray-50 dark:bg-gray-700 p-6 rounded-lg">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">تواصل معنا</h2>
            <p className="text-gray-700 dark:text-gray-300 mb-4">
              إذا كان لديك أي أسئلة حول سياسة الخصوصية هذه أو ممارسات الخصوصية لدينا، يرجى 
              <a href="/contact" className="text-[#EC4E20] hover:text-[#FF9505] mx-1 underline">التواصل معنا</a>
              عبر صفحة الاتصال. اختر "سياسة الخصوصية" من قائمة نوع الاستفسار.
            </p>
          </section>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}