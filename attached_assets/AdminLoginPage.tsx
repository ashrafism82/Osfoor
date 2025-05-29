import React, { useState } from 'react';
import { LockIcon, MailIcon, EyeIcon, EyeOffIcon } from 'lucide-react';
export const AdminLoginPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Add admin authentication logic here
  };
  return <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4" dir="rtl">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-8">
        <div className="text-center mb-8">
          <img src="/osfoor.png" alt="عصفور" className="h-12 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-[#EC4E20]">لوحة التحكم</h1>
          <p className="text-gray-600 mt-2">تسجيل دخول المشرف</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              البريد الإلكتروني
            </label>
            <div className="relative">
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent" placeholder="admin@example.com" required dir="ltr" />
              <MailIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              كلمة المرور
            </label>
            <div className="relative">
              <input type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent" placeholder="••••••••" required dir="ltr" />
              <LockIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-[#EC4E20]">
                {showPassword ? <EyeOffIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
              </button>
            </div>
          </div>
          <button type="submit" className="w-full bg-[#EC4E20] text-white py-2.5 rounded-md hover:bg-[#FF9505] transition-colors font-medium">
            تسجيل الدخول
          </button>
        </form>
      </div>
    </div>;
};