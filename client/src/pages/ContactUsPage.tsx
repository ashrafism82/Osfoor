import { Header } from "../components/Header";
import { Footer } from "../components/Footer";

import { useState } from "react";
import { 
  Mail, 
  Phone, 
  MapPin, 
  Clock, 
  Send,
  MessageCircle,
  Users,
  Globe
} from "lucide-react";

export default function ContactUsPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
    category: 'عام'
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const response = await fetch('/api/contact-messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        alert('تم إرسال رسالتك بنجاح. سنتواصل معك قريباً');
        setFormData({ name: '', email: '', subject: '', message: '', category: 'عام' });
      } else {
        const error = await response.json();
        alert('حدث خطأ أثناء إرسال الرسالة. يرجى المحاولة مرة أخرى.');
        console.error('Error submitting contact form:', error);
      }
    } catch (error) {
      alert('حدث خطأ أثناء إرسال الرسالة. يرجى المحاولة مرة أخرى.');
      console.error('Error submitting contact form:', error);
    }
  };

  const contactInfo = [
    {
      icon: <MessageCircle className="h-6 w-6" />,
      title: 'تواصل معنا',
      value: 'عبر النموذج أدناه',
      description: 'استخدم النموذج لإرسال رسالتك'
    },
    {
      icon: <Clock className="h-6 w-6" />,
      title: 'الرد على الرسائل',
      value: 'خلال 24 ساعة',
      description: 'نرد على جميع الاستفسارات بأسرع وقت'
    }
  ];

  const categories = [
    'عام',
    'شكوى',
    'اقتراح',
    'دعم تقني',
    'شراكة',
    'إعلان',
    'سياسة الخصوصية',
    'شروط الاستخدام',
    'أخرى'
  ];

  return (
    <div className="bg-gray-100 dark:bg-gray-900 min-h-screen" dir="rtl">
      <Header />
      
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {/* Page Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">تواصل معنا</h1>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            نحن هنا للإجابة على جميع استفساراتكم ومساعدتكم. لا تترددوا في التواصل معنا
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Contact Form */}
          <div className="lg:col-span-2">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-8">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">أرسل لنا رسالة</h2>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      الاسم الكامل *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
                      placeholder="أدخل اسمك الكامل"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      البريد الإلكتروني *
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
                      placeholder="أدخل بريدك الإلكتروني"
                      dir="ltr"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      نوع الاستفسار
                    </label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({...formData, category: e.target.value})}
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
                    >
                      {categories.map((category) => (
                        <option key={category} value={category}>{category}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      الموضوع *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.subject}
                      onChange={(e) => setFormData({...formData, subject: e.target.value})}
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
                      placeholder="موضوع الرسالة"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    الرسالة *
                  </label>
                  <textarea
                    required
                    rows={6}
                    value={formData.message}
                    onChange={(e) => setFormData({...formData, message: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
                    placeholder="اكتب رسالتك هنا..."
                  />
                </div>

                <button
                  type="submit"
                  className="bg-[#EC4E20] text-white px-8 py-3 rounded-lg hover:bg-[#FF9505] transition-colors flex items-center"
                >
                  <Send className="h-5 w-5 ml-2" />
                  إرسال الرسالة
                </button>
              </form>
            </div>
          </div>

          {/* Contact Information */}
          <div className="space-y-6">
            {/* Contact Cards */}
            <div className="space-y-4">
              {contactInfo.map((info, index) => (
                <div key={index} className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
                  <div className="flex items-start">
                    <div className="text-[#EC4E20] ml-4 mt-1">
                      {info.icon}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white mb-1">{info.title}</h3>
                      <p className="text-[#EC4E20] font-medium mb-1">{info.value}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-300">{info.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Social Media */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4">تابعنا على</h3>
              <div className="space-y-3">
                <a href="#" className="flex items-center text-gray-600 dark:text-gray-300 hover:text-[#EC4E20] transition-colors">
                  <MessageCircle className="h-5 w-5 ml-3" />
                  <span>تويتر</span>
                </a>
                <a href="#" className="flex items-center text-gray-600 dark:text-gray-300 hover:text-[#EC4E20] transition-colors">
                  <Users className="h-5 w-5 ml-3" />
                  <span>فيسبوك</span>
                </a>
                <a href="#" className="flex items-center text-gray-600 dark:text-gray-300 hover:text-[#EC4E20] transition-colors">
                  <Globe className="h-5 w-5 ml-3" />
                  <span>لينكد إن</span>
                </a>
              </div>
            </div>

            {/* FAQ */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4">الأسئلة الشائعة</h3>
              <div className="space-y-3 text-sm">
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">كيف يمكنني إنشاء حساب؟</p>
                  <p className="text-gray-600 dark:text-gray-300">اضغط على "تسجيل الدخول" واتبع الخطوات</p>
                </div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">هل الموقع مجاني؟</p>
                  <p className="text-gray-600 dark:text-gray-300">نعم، جميع الخدمات مجانية</p>
                </div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">كيف يمكنني إرسال خبر؟</p>
                  <p className="text-gray-600 dark:text-gray-300">تواصل معنا عبر النموذج أعلاه</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}