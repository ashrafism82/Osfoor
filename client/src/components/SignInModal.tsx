import { X, Mail, Lock, Eye, EyeOff, User } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";

interface SignInModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SignInModal({ isOpen, onClose }: SignInModalProps) {
  const { login } = useAuth();
  const [currentStep, setCurrentStep] = useState<'login' | 'signup' | 'preferences' | 'forgot-password' | 'verify-code' | 'reset-password'>('login');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmNewPassword, setShowConfirmNewPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    rememberMe: false,
    resetEmail: '',
    verificationCode: '',
    newPassword: '',
    confirmNewPassword: ''
  });

  if (!isOpen) return null;

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate login success
    setCurrentStep('preferences');
  };

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      alert('كلمات المرور غير متطابقة');
      return;
    }
    // Simulate signup success
    setCurrentStep('preferences');
  };

  const handlePreferencesComplete = () => {
    // Simulate successful login with user data
    const userData = {
      id: '1',
      name: formData.name || 'مستخدم جديد',
      email: formData.email,
      profilePhoto: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face'
    };
    
    // Login user and close modal
    login(userData);
    onClose();
    window.location.href = '/dashboard';
  };

  const handleForgotPassword = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate sending verification code
    setCurrentStep('verify-code');
  };

  const handleVerifyCode = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate code verification
    setCurrentStep('reset-password');
  };

  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.newPassword !== formData.confirmNewPassword) {
      alert('كلمات المرور الجديدة غير متطابقة');
      return;
    }
    // Simulate password reset success
    alert('تم تغيير كلمة المرور بنجاح');
    setCurrentStep('login');
    setFormData({
      ...formData,
      resetEmail: '',
      verificationCode: '',
      newPassword: '',
      confirmNewPassword: ''
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md relative max-h-[90vh] overflow-y-auto">
        <button 
          onClick={onClose}
          className="absolute top-4 left-4 text-gray-400 hover:text-[#EC4E20] transition-colors z-10"
        >
          <X className="h-6 w-6" />
        </button>
        
        <div className="p-8">
          {/* Logo */}
          <div className="flex justify-center mb-6">
            <img src="/osfoor.png" alt="عصفور" className="h-8" />
          </div>
          
          {currentStep === 'login' && (
            <>
              <h2 className="text-2xl font-bold mb-6 text-[#EC4E20] text-center">
                تسجيل الدخول
              </h2>
              
              <form onSubmit={handleLogin} className="space-y-5">
                {/* Email Input */}
                <div className="relative">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    البريد الإلكتروني
                  </label>
                  <div className="relative">
                    <input 
                      type="email" 
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent" 
                      placeholder="your@email.com" 
                      dir="ltr"
                      required 
                    />
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                  </div>
                </div>
                
                {/* Password Input */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    كلمة المرور
                  </label>
                  <div className="relative">
                    <input 
                      type={showPassword ? 'text' : 'password'}
                      value={formData.password}
                      onChange={(e) => setFormData({...formData, password: e.target.value})}
                      className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent" 
                      placeholder="••••••••" 
                      dir="ltr"
                      required 
                    />
                    <button 
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-[#EC4E20]"
                    >
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                    <Lock className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                  </div>
                </div>
                
                {/* Remember Me & Forgot Password */}
                <div className="flex items-center justify-between text-sm">
                  <label className="flex items-center">
                    <input 
                      type="checkbox" 
                      checked={formData.rememberMe}
                      onChange={(e) => setFormData({...formData, rememberMe: e.target.checked})}
                      className="rounded border-gray-300 text-[#EC4E20] focus:ring-[#EC4E20]" 
                    />
                    <span className="mr-2 text-gray-600">تذكرني</span>
                  </label>
                  <button 
                    type="button" 
                    onClick={() => setCurrentStep('forgot-password')}
                    className="text-[#EC4E20] hover:text-[#FF9505] transition-colors"
                  >
                    نسيت كلمة المرور؟
                  </button>
                </div>
                
                {/* Submit Button */}
                <button 
                  type="submit"
                  className="w-full bg-[#EC4E20] text-white py-2.5 rounded-md hover:bg-[#FF9505] transition-colors font-medium"
                >
                  تسجيل الدخول
                </button>
                
                {/* Switch to Signup */}
                <div className="text-center text-sm">
                  <span className="text-gray-600">ليس لديك حساب؟ </span>
                  <button 
                    type="button"
                    onClick={() => setCurrentStep('signup')}
                    className="text-[#EC4E20] hover:text-[#FF9505] transition-colors font-medium"
                  >
                    سجل الآن
                  </button>
                </div>
              </form>
            </>
          )}

          {currentStep === 'signup' && (
            <>
              <h2 className="text-2xl font-bold mb-6 text-[#EC4E20] text-center">
                إنشاء حساب جديد
              </h2>
              
              <form onSubmit={handleSignup} className="space-y-5">
                {/* Name Input */}
                <div className="relative">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    الاسم الكامل
                  </label>
                  <div className="relative">
                    <input 
                      type="text" 
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent" 
                      placeholder="أحمد محمد" 
                      required 
                    />
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                  </div>
                </div>

                {/* Email Input */}
                <div className="relative">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    البريد الإلكتروني
                  </label>
                  <div className="relative">
                    <input 
                      type="email" 
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent" 
                      placeholder="your@email.com" 
                      dir="ltr"
                      required 
                    />
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                  </div>
                </div>
                
                {/* Password Input */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    كلمة المرور
                  </label>
                  <div className="relative">
                    <input 
                      type={showPassword ? 'text' : 'password'}
                      value={formData.password}
                      onChange={(e) => setFormData({...formData, password: e.target.value})}
                      className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent" 
                      placeholder="••••••••" 
                      dir="ltr"
                      required 
                    />
                    <button 
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-[#EC4E20]"
                    >
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                    <Lock className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                  </div>
                </div>
                
                {/* Confirm Password Input */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    تأكيد كلمة المرور
                  </label>
                  <div className="relative">
                    <input 
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={formData.confirmPassword}
                      onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                      className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent" 
                      placeholder="••••••••" 
                      dir="ltr"
                      required 
                    />
                    <button 
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-[#EC4E20]"
                    >
                      {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                    <Lock className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                  </div>
                </div>
                
                {/* Submit Button */}
                <button 
                  type="submit"
                  className="w-full bg-[#EC4E20] text-white py-2.5 rounded-md hover:bg-[#FF9505] transition-colors font-medium"
                >
                  إنشاء حساب
                </button>
                
                {/* Switch to Login */}
                <div className="text-center text-sm">
                  <span className="text-gray-600">لديك حساب بالفعل؟ </span>
                  <button 
                    type="button"
                    onClick={() => setCurrentStep('login')}
                    className="text-[#EC4E20] hover:text-[#FF9505] transition-colors font-medium"
                  >
                    تسجيل الدخول
                  </button>
                </div>
              </form>
            </>
          )}

          {currentStep === 'preferences' && (
            <>
              <h2 className="text-2xl font-bold mb-4 text-[#EC4E20] text-center">
                أهلاً بك، {formData.name || 'مستخدم جديد'}!
              </h2>
              <p className="text-gray-600 text-center mb-6">
                اختر اهتماماتك لنقدم لك أخباراً مخصصة
              </p>
              
              <div className="space-y-4">
                {/* Quick Category Selection */}
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { name: 'رياضة', icon: '⚽' },
                    { name: 'تكنولوجيا', icon: '💻' },
                    { name: 'أعمال', icon: '💼' },
                    { name: 'صحة', icon: '🏥' },
                    { name: 'ثقافة', icon: '🎭' },
                    { name: 'علوم', icon: '🔬' }
                  ].map((category) => (
                    <label key={category.name} className="flex items-center p-3 border border-gray-200 rounded-lg hover:border-[#EC4E20] cursor-pointer">
                      <input type="checkbox" className="mr-3 text-[#EC4E20] focus:ring-[#EC4E20]" />
                      <span className="text-lg ml-2">{category.icon}</span>
                      <span className="text-sm font-medium">{category.name}</span>
                    </label>
                  ))}
                </div>
                
                <button 
                  onClick={handlePreferencesComplete}
                  className="w-full bg-[#EC4E20] text-white py-2.5 rounded-md hover:bg-[#FF9505] transition-colors font-medium mt-6"
                >
                  ابدأ تصفح الأخبار المخصصة
                </button>
                
                <button 
                  onClick={handlePreferencesComplete}
                  className="w-full text-gray-600 py-2 text-sm hover:text-[#EC4E20] transition-colors"
                >
                  تخطي الآن (يمكنك تخصيص التفضيلات لاحقاً)
                </button>
              </div>
            </>
          )}

          {currentStep === 'forgot-password' && (
            <>
              <h2 className="text-2xl font-bold mb-6 text-[#EC4E20] text-center">
                استعادة كلمة المرور
              </h2>
              <p className="text-gray-600 text-center mb-6">
                أدخل بريدك الإلكتروني وسنرسل لك رمز التحقق
              </p>
              
              <form onSubmit={handleForgotPassword} className="space-y-5">
                {/* Email Input */}
                <div className="relative">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    البريد الإلكتروني
                  </label>
                  <div className="relative">
                    <input 
                      type="email" 
                      value={formData.resetEmail}
                      onChange={(e) => setFormData({...formData, resetEmail: e.target.value})}
                      className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent" 
                      placeholder="your@email.com" 
                      dir="ltr"
                      required 
                    />
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                  </div>
                </div>
                
                {/* Submit Button */}
                <button 
                  type="submit"
                  className="w-full bg-[#EC4E20] text-white py-2.5 rounded-md hover:bg-[#FF9505] transition-colors font-medium"
                >
                  إرسال رمز التحقق
                </button>
                
                {/* Back to Login */}
                <div className="text-center text-sm">
                  <button 
                    type="button"
                    onClick={() => setCurrentStep('login')}
                    className="text-[#EC4E20] hover:text-[#FF9505] transition-colors font-medium"
                  >
                    العودة لتسجيل الدخول
                  </button>
                </div>
              </form>
            </>
          )}

          {currentStep === 'verify-code' && (
            <>
              <h2 className="text-2xl font-bold mb-6 text-[#EC4E20] text-center">
                تحقق من بريدك الإلكتروني
              </h2>
              <p className="text-gray-600 text-center mb-6">
                أدخل الرمز المكون من 6 أرقام الذي أرسلناه إلى<br />
                <span className="font-medium text-[#EC4E20]">{formData.resetEmail}</span>
              </p>
              
              <form onSubmit={handleVerifyCode} className="space-y-5">
                {/* Verification Code Input */}
                <div className="relative">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    رمز التحقق
                  </label>
                  <input 
                    type="text" 
                    value={formData.verificationCode}
                    onChange={(e) => setFormData({...formData, verificationCode: e.target.value})}
                    className="w-full px-4 py-3 text-center text-2xl font-mono border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent" 
                    placeholder="123456" 
                    maxLength={6}
                    dir="ltr"
                    required 
                  />
                </div>
                
                {/* Resend Code */}
                <div className="text-center text-sm">
                  <span className="text-gray-600">لم تستلم الرمز؟ </span>
                  <button 
                    type="button"
                    className="text-[#EC4E20] hover:text-[#FF9505] transition-colors font-medium"
                  >
                    إعادة إرسال
                  </button>
                </div>
                
                {/* Submit Button */}
                <button 
                  type="submit"
                  className="w-full bg-[#EC4E20] text-white py-2.5 rounded-md hover:bg-[#FF9505] transition-colors font-medium"
                >
                  تحقق من الرمز
                </button>
                
                {/* Back to Previous Step */}
                <div className="text-center text-sm">
                  <button 
                    type="button"
                    onClick={() => setCurrentStep('forgot-password')}
                    className="text-gray-600 hover:text-[#EC4E20] transition-colors"
                  >
                    تغيير البريد الإلكتروني
                  </button>
                </div>
              </form>
            </>
          )}

          {currentStep === 'reset-password' && (
            <>
              <h2 className="text-2xl font-bold mb-6 text-[#EC4E20] text-center">
                إنشاء كلمة مرور جديدة
              </h2>
              <p className="text-gray-600 text-center mb-6">
                أدخل كلمة المرور الجديدة لحسابك
              </p>
              
              <form onSubmit={handleResetPassword} className="space-y-5">
                {/* New Password Input */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    كلمة المرور الجديدة
                  </label>
                  <div className="relative">
                    <input 
                      type={showNewPassword ? 'text' : 'password'}
                      value={formData.newPassword}
                      onChange={(e) => setFormData({...formData, newPassword: e.target.value})}
                      className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent" 
                      placeholder="••••••••" 
                      dir="ltr"
                      required 
                    />
                    <button 
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-[#EC4E20]"
                    >
                      {showNewPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                    <Lock className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                  </div>
                </div>
                
                {/* Confirm New Password Input */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    تأكيد كلمة المرور الجديدة
                  </label>
                  <div className="relative">
                    <input 
                      type={showConfirmNewPassword ? 'text' : 'password'}
                      value={formData.confirmNewPassword}
                      onChange={(e) => setFormData({...formData, confirmNewPassword: e.target.value})}
                      className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent" 
                      placeholder="••••••••" 
                      dir="ltr"
                      required 
                    />
                    <button 
                      type="button"
                      onClick={() => setShowConfirmNewPassword(!showConfirmNewPassword)}
                      className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-[#EC4E20]"
                    >
                      {showConfirmNewPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                    <Lock className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                  </div>
                </div>
                
                {/* Password Requirements */}
                <div className="text-xs text-gray-500 space-y-1">
                  <p>• كلمة المرور يجب أن تحتوي على 8 أحرف على الأقل</p>
                  <p>• يُفضل استخدام أحرف كبيرة وصغيرة وأرقام</p>
                </div>
                
                {/* Submit Button */}
                <button 
                  type="submit"
                  className="w-full bg-[#EC4E20] text-white py-2.5 rounded-md hover:bg-[#FF9505] transition-colors font-medium"
                >
                  تحديث كلمة المرور
                </button>
                
                {/* Back to Login */}
                <div className="text-center text-sm">
                  <button 
                    type="button"
                    onClick={() => setCurrentStep('login')}
                    className="text-gray-600 hover:text-[#EC4E20] transition-colors"
                  >
                    العودة لتسجيل الدخول
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
