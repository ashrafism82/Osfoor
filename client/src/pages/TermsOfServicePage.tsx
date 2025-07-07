import { Header } from "../components/Header";
import { Footer } from "../components/Footer";

import { useState } from "react";
import { FileText, Scale, AlertTriangle, Users, Shield, Globe } from "lucide-react";

export default function TermsOfServicePage() {

  return (
    <div className="bg-gray-100 dark:bg-gray-900 min-h-screen" dir="rtl">
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        {/* Page Header */}
        <div className="text-center mb-12">
          <div className="bg-[#EC4E20] text-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <FileText className="h-8 w-8" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">شروط الاستخدام</h1>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            آخر تحديث: 15/01/2025
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-8 space-y-8">
          {/* Introduction */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">مقدمة</h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
              مرحباً بكم في موقع عصفور للأخبار. هذه الشروط والأحكام تحكم استخدامكم لموقعنا وخدماتنا. 
              من خلال الوصول إلى موقعنا أو استخدامه، فإنكم توافقون على الالتزام بهذه الشروط. 
              إذا كنتم لا توافقون على أي جزء من هذه الشروط، فيجب عليكم عدم استخدام موقعنا.
            </p>
          </section>

          {/* Acceptance of Terms */}
          <section>
            <div className="flex items-center mb-4">
              <Scale className="h-6 w-6 text-[#EC4E20] ml-2" />
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">قبول الشروط</h2>
            </div>
            
            <p className="text-gray-700 dark:text-gray-300 mb-4">
              باستخدام موقع عصفور، فإنكم تؤكدون أنكم:
            </p>
            
            <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-2">
              <li>تبلغون من العمر 13 عاماً على الأقل</li>
              <li>تملكون الأهلية القانونية للدخول في هذه الاتفاقية</li>
              <li>تتعهدون بالالتزام بجميع الشروط والأحكام</li>
              <li>تقدمون معلومات صحيحة ودقيقة عند التسجيل</li>
            </ul>
          </section>

          {/* Use of Service */}
          <section>
            <div className="flex items-center mb-4">
              <Users className="h-6 w-6 text-[#EC4E20] ml-2" />
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">استخدام الخدمة</h2>
            </div>
            
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-2">الاستخدام المسموح</h3>
                <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-1">
                  <li>قراءة ومشاركة الأخبار والمقالات</li>
                  <li>إنشاء حساب شخصي وإدارة تفضيلاتك</li>
                  <li>التفاعل مع المحتوى بطريقة قانونية ومسؤولة</li>
                  <li>الوصول إلى الخدمات المجانية المتاحة</li>
                </ul>
              </div>

              <div>
                <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-2">الاستخدام المحظور</h3>
                <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-1">
                  <li>نشر محتوى مسيء أو غير قانوني أو مضلل</li>
                  <li>انتهاك حقوق الطبع والنشر أو الملكية الفكرية</li>
                  <li>محاولة اختراق أو تعطيل الموقع</li>
                  <li>استخدام برامج آلية لجمع البيانات</li>
                  <li>انتحال شخصية أخرى أو تقديم معلومات كاذبة</li>
                </ul>
              </div>
            </div>
          </section>

          {/* User Accounts */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">حسابات المستخدمين</h2>
            
            <p className="text-gray-700 dark:text-gray-300 mb-4">
              عند إنشاء حساب على موقعنا، فإنكم مسؤولون عن:
            </p>
            
            <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-2">
              <li>الحفاظ على سرية معلومات تسجيل الدخول</li>
              <li>جميع الأنشطة التي تحدث تحت حسابكم</li>
              <li>إخطارنا فوراً في حالة الاستخدام غير المصرح به لحسابكم</li>
              <li>تحديث معلوماتكم الشخصية عند الحاجة</li>
            </ul>
          </section>

          {/* Content and Intellectual Property */}
          <section>
            <div className="flex items-center mb-4">
              <Shield className="h-6 w-6 text-[#EC4E20] ml-2" />
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">المحتوى والملكية الفكرية</h2>
            </div>
            
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-2">محتوى الموقع</h3>
                <p className="text-gray-700 dark:text-gray-300">
                  جميع المحتويات المنشورة على موقع عصفور، بما في ذلك النصوص والصور والفيديوهات والتصميم، 
                  محمية بحقوق الطبع والنشر وقوانين الملكية الفكرية. لا يجوز إعادة إنتاج أو توزيع أو تعديل 
                  أي محتوى دون إذن كتابي مسبق.
                </p>
              </div>

              <div>
                <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-2">المحتوى المقدم من المستخدمين</h3>
                <p className="text-gray-700 dark:text-gray-300">
                  عند تقديم أي محتوى إلى موقعنا (تعليقات، آراء، إلخ)، فإنكم تمنحوننا ترخيصاً غير حصري 
                  لاستخدام وعرض وتوزيع هذا المحتوى. تتحملون كامل المسؤولية عن دقة وقانونية المحتوى المقدم.
                </p>
              </div>
            </div>
          </section>

          {/* Privacy and Data */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">الخصوصية والبيانات</h2>
            <p className="text-gray-700 dark:text-gray-300">
              نحن نحترم خصوصيتكم ونحمي معلوماتكم الشخصية وفقاً لسياسة الخصوصية الخاصة بنا. 
              باستخدام موقعنا، فإنكم توافقون على جمع واستخدام معلوماتكم كما هو موضح في سياسة الخصوصية.
            </p>
          </section>

          {/* Disclaimers */}
          <section>
            <div className="flex items-center mb-4">
              <AlertTriangle className="h-6 w-6 text-[#EC4E20] ml-2" />
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">إخلاء المسؤولية</h2>
            </div>
            
            <div className="space-y-4">
              <div>
                <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-2">دقة المعلومات</h3>
                <p className="text-gray-700 dark:text-gray-300">
                  نبذل قصارى جهدنا لضمان دقة المعلومات المنشورة، لكننا لا نضمن صحة أو اكتمال أو حداثة 
                  جميع المحتويات. المعلومات مقدمة "كما هي" دون أي ضمانات.
                </p>
              </div>

              <div>
                <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-2">الروابط الخارجية</h3>
                <p className="text-gray-700 dark:text-gray-300">
                  قد يحتوي موقعنا على روابط لمواقع خارجية. نحن غير مسؤولين عن محتوى أو سياسات هذه المواقع، 
                  ولا نؤيد بالضرورة المعلومات أو الخدمات المقدمة فيها.
                </p>
              </div>
            </div>
          </section>

          {/* Limitation of Liability */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">حدود المسؤولية</h2>
            <p className="text-gray-700 dark:text-gray-300">
              في أقصى الحدود التي يسمح بها القانون، لن نكون مسؤولين عن أي أضرار مباشرة أو غير مباشرة أو 
              عرضية أو خاصة أو تبعية تنشأ من استخدام أو عدم القدرة على استخدام موقعنا، حتى لو تم إبلاغنا 
              بإمكانية حدوث هذه الأضرار.
            </p>
          </section>

          {/* Termination */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">إنهاء الخدمة</h2>
            <p className="text-gray-700 dark:text-gray-300 mb-4">
              نحتفظ بالحق في تعليق أو إنهاء حسابكم وإيقاف وصولكم إلى موقعنا في الحالات التالية:
            </p>
            
            <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-2">
              <li>انتهاك أي من هذه الشروط والأحكام</li>
              <li>استخدام الموقع بطريقة غير قانونية أو ضارة</li>
              <li>عدم الاستخدام لفترة طويلة</li>
              <li>لأسباب أمنية أو قانونية</li>
            </ul>
          </section>

          {/* Governing Law */}
          <section>
            <div className="flex items-center mb-4">
              <Globe className="h-6 w-6 text-[#EC4E20] ml-2" />
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">القانون الحاكم</h2>
            </div>
            
            <p className="text-gray-700 dark:text-gray-300">
              تخضع هذه الشروط والأحكام لقوانين المملكة العربية السعودية وتفسر وفقاً لها. 
              أي نزاع ينشأ من هذه الشروط أو استخدام الموقع سيكون من اختصاص المحاكم السعودية.
            </p>
          </section>

          {/* Changes to Terms */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">التغييرات على الشروط</h2>
            <p className="text-gray-700 dark:text-gray-300">
              نحتفظ بالحق في تعديل هذه الشروط والأحكام في أي وقت. سنقوم بإشعاركم بأي تغييرات جوهرية 
              من خلال نشر الشروط المحدثة على هذه الصفحة. استمراركم في استخدام الموقع بعد هذه التغييرات 
              يعني موافقتكم على الشروط الجديدة.
            </p>
          </section>

          {/* Contact Information */}
          <section className="bg-gray-50 dark:bg-gray-700 p-6 rounded-lg">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">تواصل معنا</h2>
            <p className="text-gray-700 dark:text-gray-300 mb-4">
              إذا كان لديكم أي أسئلة حول شروط الاستخدام هذه، يرجى 
              <a href="/contact" className="text-[#EC4E20] hover:text-[#FF9505] mx-1 underline">التواصل معنا</a>
              عبر صفحة الاتصال. اختر "شروط الاستخدام" من قائمة نوع الاستفسار.
            </p>
          </section>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}