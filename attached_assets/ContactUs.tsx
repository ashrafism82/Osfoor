import React, { useState } from 'react';
import { Mail, Phone, MapPin, Clock, Send, Loader, CheckCircle, AlertCircle } from 'lucide-react';
export const ContactUs = () => {
  const [purpose, setPurpose] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
    companyName: '',
    businessType: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'success' | 'error' | null>(null);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    setIsSubmitting(false);
    setSubmitStatus('success');
    // Reset after 3 seconds
    setTimeout(() => setSubmitStatus(null), 3000);
  };
  const contactInfo = [{
    icon: Mail,
    title: 'البريد الإلكتروني',
    content: 'contact@osfoor.news'
  }, {
    icon: Clock,
    title: 'ساعات العمل',
    content: 'الأحد - الخميس: 9 صباحاً - 5 مساءً'
  }];
  return <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">اتصل بنا</h1>
        <p className="text-gray-600 max-w-2xl mx-auto">
          نرحب بآرائكم واقتراحاتكم. سواء كنتم مستخدمين تودون اقتراح تحسينات، أو
          مصادر إخبارية ترغبون في الانضمام، أو معلنين مهتمين بالتعاون، نحن هنا
          للاستماع إليكم.
        </p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
        {contactInfo.map(item => <div key={item.title} className="bg-white rounded-lg shadow-sm p-6 text-center">
            <div className="inline-block p-3 bg-[#EC4E20] bg-opacity-10 rounded-full mb-4">
              <item.icon className="h-6 w-6 text-[#EC4E20]" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {item.title}
            </h3>
            <p className="text-gray-600">{item.content}</p>
          </div>)}
      </div>
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Purpose Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                الغرض من التواصل*
              </label>
              <select value={purpose} onChange={e => setPurpose(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC4E20]" required>
                <option value="">اختر الغرض</option>
                <option value="suggestion">اقتراح تحسينات</option>
                <option value="source">اقتراح مصدر إخباري</option>
                <option value="advertising">الإعلان في عصفور</option>
                <option value="privacy">استفسارات سياسة الخصوصية</option>
                <option value="terms">استفسارات الشروط والأحكام</option>
                <option value="other">أخرى</option>
              </select>
            </div>
            {/* Basic Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  الاسم*
                </label>
                <input type="text" value={formData.name} onChange={e => setFormData({
                ...formData,
                name: e.target.value
              })} className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC4E20]" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  البريد الإلكتروني*
                </label>
                <input type="email" value={formData.email} onChange={e => setFormData({
                ...formData,
                email: e.target.value
              })} className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC4E20]" required />
              </div>
            </div>
            {/* Additional Fields for Advertisers */}
            {purpose === 'advertising' && <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    اسم الشركة
                  </label>
                  <input type="text" value={formData.companyName} onChange={e => setFormData({
                ...formData,
                companyName: e.target.value
              })} className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC4E20]" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    نوع النشاط التجاري
                  </label>
                  <input type="text" value={formData.businessType} onChange={e => setFormData({
                ...formData,
                businessType: e.target.value
              })} className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC4E20]" />
                </div>
              </div>}
            {/* Phone (Optional) */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                رقم الهاتف (اختياري)
              </label>
              <input type="tel" value={formData.phone} onChange={e => setFormData({
              ...formData,
              phone: e.target.value
            })} className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC4E20]" dir="ltr" />
            </div>
            {/* Subject */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                الموضوع*
              </label>
              <input type="text" value={formData.subject} onChange={e => setFormData({
              ...formData,
              subject: e.target.value
            })} className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC4E20]" required />
            </div>
            {/* Message */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                الرسالة*
              </label>
              <textarea value={formData.message} onChange={e => setFormData({
              ...formData,
              message: e.target.value
            })} rows={6} className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC4E20]" required />
            </div>
            {/* Submit Button */}
            <div className="flex items-center justify-end">
              <button type="submit" disabled={isSubmitting} className="px-6 py-2 bg-[#EC4E20] text-white rounded-md hover:bg-[#FF9505] transition-colors disabled:opacity-50 flex items-center">
                {isSubmitting ? <Loader className="h-5 w-5 ml-2 animate-spin" /> : <Send className="h-5 w-5 ml-2" />}
                إرسال
              </button>
            </div>
            {/* Submission Status */}
            {submitStatus && <div className={`flex items-center p-4 rounded-md ${submitStatus === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                {submitStatus === 'success' ? <CheckCircle className="h-5 w-5 ml-2" /> : <AlertCircle className="h-5 w-5 ml-2" />}
                {submitStatus === 'success' ? 'تم إرسال رسالتك بنجاح. سنتواصل معك قريباً.' : 'حدث خطأ أثناء إرسال الرسالة. يرجى المحاولة مرة أخرى.'}
              </div>}
          </form>
        </div>
      </div>
    </div>;
};