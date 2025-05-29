import React, { useState } from 'react';
import { XIcon, MailIcon, LockIcon, EyeIcon, EyeOffIcon } from 'lucide-react';
interface SignInModalProps {
  onClose: () => void;
  onSuccess: () => void;
}
export const SignInModal: React.FC<SignInModalProps> = ({
  onClose,
  onSuccess
}) => {
  const [isSignIn, setIsSignIn] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const handleSubmit = () => {
    // Add your authentication logic here
    onSuccess();
  };
  return <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md relative">
        <button onClick={onClose} className="absolute top-4 left-4 text-gray-400 hover:text-[#EC4E20] transition-colors" aria-label="إغلاق">
          <XIcon className="h-6 w-6" />
        </button>
        <div className="p-8">
          {/* Logo */}
          <div className="flex justify-center mb-6">
            <img src="/osfoor.png" alt="عصفور" className="h-8" />
          </div>
          <h2 className="text-2xl font-bold mb-6 text-[#EC4E20] text-center">
            {isSignIn ? 'تسجيل الدخول' : 'إنشاء حساب جديد'}
          </h2>
          <div className="space-y-5">
            {/* Email Input */}
            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                البريد الإلكتروني
              </label>
              <div className="relative">
                <input type="email" className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent" placeholder="your@email.com" dir="ltr" />
                <MailIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              </div>
            </div>
            {/* Password Input */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                كلمة المرور
              </label>
              <div className="relative">
                <input type={showPassword ? 'text' : 'password'} className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent" placeholder="••••••••" dir="ltr" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-[#EC4E20]" aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}>
                  {showPassword ? <EyeOffIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
                </button>
                <LockIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              </div>
            </div>
            {/* Confirm Password Input (Sign Up only) */}
            {!isSignIn && <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  تأكيد كلمة المرور
                </label>
                <div className="relative">
                  <input type={showConfirmPassword ? 'text' : 'password'} className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent" placeholder="••••••••" dir="ltr" />
                  <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-[#EC4E20]" aria-label={showConfirmPassword ? 'إخفاء تأكيد كلمة المرور' : 'إظهار تأكيد كلمة المرور'}>
                    {showConfirmPassword ? <EyeOffIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
                  </button>
                  <LockIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                </div>
              </div>}
            {/* Remember Me & Forgot Password (Sign In only) */}
            {isSignIn && <div className="flex items-center justify-between text-sm">
                <label className="flex items-center">
                  <input type="checkbox" className="rounded border-gray-300 text-[#EC4E20] focus:ring-[#EC4E20]" />
                  <span className="mr-2 text-gray-600">تذكرني</span>
                </label>
                <button className="text-[#EC4E20] hover:text-[#FF9505] transition-colors">
                  نسيت كلمة المرور؟
                </button>
              </div>}
            {/* Submit Button */}
            <button onClick={handleSubmit} className="w-full bg-[#EC4E20] text-white py-2.5 rounded-md hover:bg-[#FF9505] transition-colors font-medium">
              {isSignIn ? 'تسجيل الدخول' : 'إنشاء حساب'}
            </button>
            {/* Toggle Sign In/Sign Up */}
            <div className="text-center text-sm">
              <span className="text-gray-600">
                {isSignIn ? 'ليس لديك حساب؟ ' : 'لديك حساب بالفعل؟ '}
              </span>
              <button onClick={() => setIsSignIn(!isSignIn)} className="text-[#EC4E20] hover:text-[#FF9505] transition-colors font-medium">
                {isSignIn ? 'سجل الآن' : 'تسجيل الدخول'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>;
};