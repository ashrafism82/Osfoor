import { useState } from "react";
import { Search, Menu, ChevronDown, Globe } from "lucide-react";

interface HeaderProps {
  onOpenAuth: () => void;
}

export function Header({ onOpenAuth }: HeaderProps) {
  const [isCountryDropdownOpen, setIsCountryDropdownOpen] = useState(false);

  return (
    <header className="bg-white shadow-sm sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex-shrink-0">
            <img src="/osfoor.png" alt="عصفور" className="h-8 w-auto" />
          </div>

          {/* Navigation */}
          <nav className="hidden md:flex space-x-6 space-x-reverse">
            <a href="/" className="text-[#EC4E20] hover:text-[#FF9505] px-3 py-2 rounded-md text-sm font-medium">الرئيسية</a>
            <a href="/category/رياضة" className="text-[#EC4E20] hover:text-[#FF9505] px-3 py-2 rounded-md text-sm font-medium">رياضة</a>
            <a href="/category/تكنولوجيا" className="text-[#EC4E20] hover:text-[#FF9505] px-3 py-2 rounded-md text-sm font-medium">تكنولوجيا</a>
            <a href="/category/ترفيه" className="text-[#EC4E20] hover:text-[#FF9505] px-3 py-2 rounded-md text-sm font-medium">ترفيه</a>
            <a href="/category/أعمال" className="text-[#EC4E20] hover:text-[#FF9505] px-3 py-2 rounded-md text-sm font-medium">أعمال</a>
            <a href="/category/يوتيوب" className="text-[#EC4E20] hover:text-[#FF9505] px-3 py-2 rounded-md text-sm font-medium">يوتيوب</a>
            <a href="/category/تويتر" className="text-[#EC4E20] hover:text-[#FF9505] px-3 py-2 rounded-md text-sm font-medium">تويتر</a>
            <a href="/category/برعاية" className="text-[#EC4E20] hover:text-[#FF9505] px-3 py-2 rounded-md text-sm font-medium">برعاية</a>
            
            {/* More menu */}
            <div className="relative group">
              <button className="text-[#EC4E20] hover:text-[#FF9505] px-3 py-2 rounded-md text-sm font-medium flex items-center">
                المزيد
                <ChevronDown className="mr-1 h-4 w-4" />
              </button>
              
              <div className="absolute left-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                <a href="/category/دين" className="block px-4 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-100">دين</a>
                <a href="/category/علوم" className="block px-4 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-100">علوم</a>
                <a href="/category/صحة" className="block px-4 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-100">صحة</a>
                <a href="/category/ثقافة" className="block px-4 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-100">ثقافة</a>
              </div>
            </div>
          </nav>

          {/* Right side controls */}
          <div className="flex items-center space-x-4 space-x-reverse">
            {/* Country Dropdown */}
            <div className="relative">
              <button 
                onClick={() => setIsCountryDropdownOpen(!isCountryDropdownOpen)}
                className="flex items-center px-3 py-2 text-sm font-medium text-[#EC4E20] hover:text-[#FF9505]"
              >
                <Globe className="h-4 w-4" />
                <span className="mr-2">الدول</span>
                <ChevronDown className="h-4 w-4 mr-1" />
              </button>
              {isCountryDropdownOpen && (
                <div className="absolute left-0 mt-2 w-80 bg-white rounded-md shadow-lg py-3 z-50 border border-gray-200">
                  <div className="grid grid-cols-2 gap-1 px-2">
                    <a href="/country/مصر" className="flex items-center px-3 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-md">
                      <span className="ml-2">🇪🇬</span>
                      مصر
                    </a>
                    <a href="/country/الإمارات" className="flex items-center px-3 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-md">
                      <span className="ml-2">🇦🇪</span>
                      الإمارات
                    </a>
                    <a href="/country/السعودية" className="flex items-center px-3 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-md">
                      <span className="ml-2">🇸🇦</span>
                      السعودية
                    </a>
                    <a href="/country/الأردن" className="flex items-center px-3 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-md">
                      <span className="ml-2">🇯🇴</span>
                      الأردن
                    </a>
                    <a href="/country/الكويت" className="flex items-center px-3 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-md">
                      <span className="ml-2">🇰🇼</span>
                      الكويت
                    </a>
                    <a href="/country/قطر" className="flex items-center px-3 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-md">
                      <span className="ml-2">🇶🇦</span>
                      قطر
                    </a>
                    <a href="/country/البحرين" className="flex items-center px-3 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-md">
                      <span className="ml-2">🇧🇭</span>
                      البحرين
                    </a>
                    <a href="/country/عُمان" className="flex items-center px-3 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-md">
                      <span className="ml-2">🇴🇲</span>
                      عُمان
                    </a>
                    <a href="/country/اليمن" className="flex items-center px-3 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-md">
                      <span className="ml-2">🇾🇪</span>
                      اليمن
                    </a>
                    <a href="/country/العراق" className="flex items-center px-3 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-md">
                      <span className="ml-2">🇮🇶</span>
                      العراق
                    </a>
                    <a href="/country/سوريا" className="flex items-center px-3 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-md">
                      <span className="ml-2">🇸🇾</span>
                      سوريا
                    </a>
                    <a href="/country/لبنان" className="flex items-center px-3 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-md">
                      <span className="ml-2">🇱🇧</span>
                      لبنان
                    </a>
                    <a href="/country/فلسطين" className="flex items-center px-3 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-md">
                      <span className="ml-2">🇵🇸</span>
                      فلسطين
                    </a>
                    <a href="/country/ليبيا" className="flex items-center px-3 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-md">
                      <span className="ml-2">🇱🇾</span>
                      ليبيا
                    </a>
                    <a href="/country/تونس" className="flex items-center px-3 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-md">
                      <span className="ml-2">🇹🇳</span>
                      تونس
                    </a>
                    <a href="/country/الجزائر" className="flex items-center px-3 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-md">
                      <span className="ml-2">🇩🇿</span>
                      الجزائر
                    </a>
                    <a href="/country/المغرب" className="flex items-center px-3 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-md">
                      <span className="ml-2">🇲🇦</span>
                      المغرب
                    </a>
                    <a href="/country/موريتانيا" className="flex items-center px-3 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-md">
                      <span className="ml-2">🇲🇷</span>
                      موريتانيا
                    </a>
                    <a href="/country/السودان" className="flex items-center px-3 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-md">
                      <span className="ml-2">🇸🇩</span>
                      السودان
                    </a>
                    <a href="/country/الصومال" className="flex items-center px-3 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-md">
                      <span className="ml-2">🇸🇴</span>
                      الصومال
                    </a>
                    <a href="/country/جيبوتي" className="flex items-center px-3 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-md">
                      <span className="ml-2">🇩🇯</span>
                      جيبوتي
                    </a>
                    <a href="/country/جزر_القمر" className="flex items-center px-3 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-md">
                      <span className="ml-2">🇰🇲</span>
                      جزر القمر
                    </a>
                  </div>
                </div>
              )}
            </div>

            {/* Search */}
            <div className="relative">
              <input 
                type="text" 
                placeholder="بحث..." 
                className="w-64 px-4 py-2 pr-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-transparent"
              />
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            </div>

            {/* Auth Button */}
            <button 
              onClick={onOpenAuth}
              className="bg-[#EC4E20] text-white px-4 py-2 rounded-md hover:bg-[#FF9505] transition-colors text-sm font-medium"
            >
              تسجيل الدخول
            </button>

            {/* Mobile menu button */}
            <button className="md:hidden text-gray-700 hover:text-[#EC4E20]">
              <Menu className="h-6 w-6" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
