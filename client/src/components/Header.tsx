import { useState } from "react";
import { Search, Menu, ChevronDown, ChevronUp, Globe, X, User, Sun, Moon } from "lucide-react";
import { trackEvent } from "@/lib/analytics";

import { useTheme } from "@/contexts/ThemeContext";

interface HeaderProps {
  // No authentication props needed
}

export function Header({}: HeaderProps) {
  const [isCountryDropdownOpen, setIsCountryDropdownOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { theme, setTheme, actualTheme } = useTheme();
  const [isGulfCountriesOpen, setIsGulfCountriesOpen] = useState(false);
  const [isLevantCountriesOpen, setIsLevantCountriesOpen] = useState(false);
  const [isAfricanCountriesOpen, setIsAfricanCountriesOpen] = useState(false);
  const [isMoreCategoriesOpen, setIsMoreCategoriesOpen] = useState(false);
  const [isCountriesOpen, setIsCountriesOpen] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      trackEvent('search_submit', 'search', searchQuery.trim());
      // Navigate to search results page
      window.location.href = `/search?q=${encodeURIComponent(searchQuery.trim())}`;
    }
  };

  return (
    <header className="bg-white dark:bg-gray-800 shadow-sm sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex-shrink-0">
            <a href="/" onClick={() => trackEvent('navigation_click', 'header', 'logo')}>
              <img src="/osfoor.png" alt="عصفور" className="h-8 w-auto cursor-pointer" />
            </a>
          </div>

          {/* Mobile menu button and theme toggle - positioned on right for RTL */}
          <div className="md:hidden flex items-center space-x-2 space-x-reverse">
            {/* Theme Toggle for Mobile */}
            <button
              onClick={() => {
                const nextTheme = actualTheme === 'light' ? 'dark' : 'light';
                setTheme(nextTheme);
                trackEvent('theme_toggle', 'mobile_header', nextTheme);
              }}
              className="p-2 text-[#EC4E20] hover:text-[#FF9505] transition-colors"
              title={actualTheme === 'light' ? 'تبديل إلى الوضع الليلي' : 'تبديل إلى الوضع النهاري'}
            >
              {actualTheme === 'light' ? (
                <Moon className="h-5 w-5" />
              ) : (
                <Sun className="h-5 w-5" />
              )}
            </button>
            
            {/* Mobile menu button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 text-[#EC4E20] hover:text-[#FF9505] transition-colors"
            >
              {isMobileMenuOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </button>
          </div>

          {/* Navigation */}
          <nav className="hidden md:flex space-x-6 space-x-reverse">
            <a href="/" onClick={() => trackEvent('navigation_click', 'header', 'homepage')} className="text-[#EC4E20] hover:text-[#FF9505] px-3 py-2 rounded-md text-sm font-medium">الرئيسية</a>
            <a href="/politics" onClick={() => trackEvent('navigation_click', 'header', 'politics')} className="text-[#EC4E20] hover:text-[#FF9505] px-3 py-2 rounded-md text-sm font-medium">سياسة</a>
            <a href="/sports" onClick={() => trackEvent('navigation_click', 'header', 'sports')} className="text-[#EC4E20] hover:text-[#FF9505] px-3 py-2 rounded-md text-sm font-medium">رياضة</a>
            <a href="/technology" onClick={() => trackEvent('navigation_click', 'header', 'technology')} className="text-[#EC4E20] hover:text-[#FF9505] px-3 py-2 rounded-md text-sm font-medium">تكنولوجيا</a>
            <a href="/business" onClick={() => trackEvent('navigation_click', 'header', 'business')} className="text-[#EC4E20] hover:text-[#FF9505] px-3 py-2 rounded-md text-sm font-medium">أعمال</a>
            <a href="/youtube" onClick={() => trackEvent('navigation_click', 'header', 'youtube')} className="text-[#EC4E20] hover:text-[#FF9505] px-3 py-2 rounded-md text-sm font-medium">يوتيوب</a>
            <a href="/twitter" onClick={() => trackEvent('navigation_click', 'header', 'twitter')} className="text-[#EC4E20] hover:text-[#FF9505] px-3 py-2 rounded-md text-sm font-medium">تويتر</a>

            
            {/* More menu */}
            <div className="relative group">
              <button className="text-[#EC4E20] hover:text-[#FF9505] px-3 py-2 rounded-md text-sm font-medium flex items-center">
                المزيد
                <ChevronDown className="mr-1 h-4 w-4" />
              </button>
              
              <div className="absolute left-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                <a href="/religion" className="block px-4 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-100">دين</a>
                <a href="/science" className="block px-4 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-100">علوم</a>
                <a href="/health" className="block px-4 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-100">صحة</a>
                <a href="/culture" className="block px-4 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-100">ثقافة</a>
                <a href="/entertainment" className="block px-4 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-100">ترفيه</a>
              </div>
            </div>

            {/* Countries menu */}
            <div className="relative group">
              <button className="text-[#EC4E20] hover:text-[#FF9505] px-3 py-2 rounded-md text-sm font-medium flex items-center">
                <Globe className="h-4 w-4" />
                <span className="mr-2">الدول</span>
                <ChevronDown className="h-4 w-4 mr-1" />
              </button>
              
              <div className="absolute left-0 mt-2 w-80 bg-white rounded-md shadow-lg py-3 z-50 border border-gray-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                <div className="grid grid-cols-2 gap-1 px-2">
                  <a href="/countries/saudi-arabia" className="flex items-center px-3 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-md">
                    <span className="ml-2">🇸🇦</span>
                    السعودية
                  </a>
                  <a href="/countries/uae" className="flex items-center px-3 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-md">
                    <span className="ml-2">🇦🇪</span>
                    الإمارات
                  </a>
                  <a href="/countries/egypt" className="flex items-center px-3 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-md">
                    <span className="ml-2">🇪🇬</span>
                    مصر
                  </a>
                  <a href="/countries/qatar" className="flex items-center px-3 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-md">
                    <span className="ml-2">🇶🇦</span>
                    قطر
                  </a>
                  <a href="/countries/kuwait" className="flex items-center px-3 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-md">
                    <span className="ml-2">🇰🇼</span>
                    الكويت
                  </a>
                  <a href="/countries/bahrain" className="flex items-center px-3 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-md">
                    <span className="ml-2">🇧🇭</span>
                    البحرين
                  </a>
                  <a href="/countries/oman" className="flex items-center px-3 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-md">
                    <span className="ml-2">🇴🇲</span>
                    عُمان
                  </a>
                  <a href="/countries/jordan" className="flex items-center px-3 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-md">
                    <span className="ml-2">🇯🇴</span>
                    الأردن
                  </a>
                  <a href="/countries/lebanon" className="flex items-center px-3 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-md">
                    <span className="ml-2">🇱🇧</span>
                    لبنان
                  </a>
                  <a href="/countries/syria" className="flex items-center px-3 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-md">
                    <span className="ml-2">🇸🇾</span>
                    سوريا
                  </a>
                  <a href="/countries/palestine" className="flex items-center px-3 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-md">
                    <span className="ml-2">🇵🇸</span>
                    فلسطين
                  </a>
                  <a href="/countries/iraq" className="flex items-center px-3 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-md">
                    <span className="ml-2">🇮🇶</span>
                    العراق
                  </a>
                  <a href="/countries/libya" className="flex items-center px-3 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-md">
                    <span className="ml-2">🇱🇾</span>
                    ليبيا
                  </a>
                  <a href="/countries/tunisia" className="flex items-center px-3 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-md">
                    <span className="ml-2">🇹🇳</span>
                    تونس
                  </a>
                  <a href="/countries/algeria" className="flex items-center px-3 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-md">
                    <span className="ml-2">🇩🇿</span>
                    الجزائر
                  </a>
                  <a href="/countries/morocco" className="flex items-center px-3 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-md">
                    <span className="ml-2">🇲🇦</span>
                    المغرب
                  </a>
                  <a href="/countries/sudan" className="flex items-center px-3 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-md">
                    <span className="ml-2">🇸🇩</span>
                    السودان
                  </a>
                  <a href="/countries/somalia" className="flex items-center px-3 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-md">
                    <span className="ml-2">🇸🇴</span>
                    الصومال
                  </a>
                  <a href="/countries/djibouti" className="flex items-center px-3 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-md">
                    <span className="ml-2">🇩🇯</span>
                    جيبوتي
                  </a>
                  <a href="/countries/comoros" className="flex items-center px-3 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-md">
                    <span className="ml-2">🇰🇲</span>
                    جزر القمر
                  </a>
                  <a href="/countries/mauritania" className="flex items-center px-3 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-md">
                    <span className="ml-2">🇲🇷</span>
                    موريتانيا
                  </a>
                  <a href="/countries/yemen" className="flex items-center px-3 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-md">
                    <span className="ml-2">🇾🇪</span>
                    اليمن
                  </a>
                </div>
              </div>
            </div>
          </nav>



          {/* Right side controls */}
          <div className="hidden md:flex items-center space-x-4 space-x-reverse">

            {/* Search */}
            <div className="relative">
              {!isSearchOpen ? (
                <button 
                  onClick={() => {
                    setIsSearchOpen(true);
                    trackEvent('search_open', 'header', 'search_button');
                  }}
                  className="p-2 text-[#EC4E20] hover:text-[#FF9505] transition-colors"
                >
                  <Search className="h-5 w-5" />
                </button>
              ) : (
                <div className="fixed inset-0 bg-black bg-opacity-50 z-50" onClick={() => setIsSearchOpen(false)}>
                  <div className="bg-white w-full max-w-2xl mx-auto mt-20 rounded-lg shadow-xl" onClick={(e) => e.stopPropagation()}>
                    <div className="p-4 border-b border-gray-200">
                      <form onSubmit={handleSearch} className="relative">
                        <input 
                          type="text" 
                          placeholder="البحث عن أخبار، مقالات، فعاليات..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="w-full px-4 py-3 pr-12 pl-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-200 focus:border-gray-400 text-gray-900"
                          autoFocus
                        />
                        <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                        <button 
                          type="button"
                          onClick={() => {
                            setIsSearchOpen(false);
                            setSearchQuery("");
                          }}
                          className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        >
                          <X className="h-5 w-5" />
                        </button>
                      </form>
                    </div>
                    
                    {/* Live Search Results */}
                    {searchQuery && (
                      <div className="p-4 max-h-96 overflow-y-auto">
                        <h3 className="text-sm font-medium text-gray-900 mb-3">نتائج البحث</h3>
                        <div className="space-y-3">
                          <div className="p-3 hover:bg-gray-50 rounded-lg cursor-pointer border border-gray-100">
                            <h4 className="font-medium text-gray-900 text-sm">البحث عن: "{searchQuery}"</h4>
                            <p className="text-xs text-gray-500 mt-1">اضغط Enter للبحث في جميع الأقسام</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Theme Toggle */}
            <div className="flex items-center">
              <button
                onClick={() => {
                  const nextTheme = actualTheme === 'light' ? 'dark' : 'light';
                  setTheme(nextTheme);
                  trackEvent('theme_toggle', 'header', nextTheme);
                }}
                className="p-2 text-[#EC4E20] hover:text-[#FF9505] transition-colors rounded-md hover:bg-gray-100 dark:hover:bg-gray-700"
                title={actualTheme === 'light' ? 'تبديل إلى الوضع الليلي' : 'تبديل إلى الوضع النهاري'}
              >
                {actualTheme === 'light' ? (
                  <Moon className="h-5 w-5" />
                ) : (
                  <Sun className="h-5 w-5" />
                )}
              </button>
            </div>

            {/* Login/signup functionality removed - will be implemented in future update */}
          </div>
        </div>
      </div>

      {/* Mobile Navigation Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-black bg-opacity-50" onClick={() => setIsMobileMenuOpen(false)}>
          <div 
            className="fixed top-16 right-0 w-80 h-full bg-white shadow-lg z-50 overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4">
              {/* Search in mobile */}
              <div className="mb-6">
                <form onSubmit={handleSearch} className="relative">
                  <input 
                    type="text" 
                    placeholder="البحث..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#EC4E20] focus:border-[#EC4E20] text-gray-900"
                  />
                  <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                </form>
              </div>

              {/* User Profile Section - removed */}

              {/* Navigation Links */}
              <nav className="space-y-1">
                <a 
                  href="/" 
                  onClick={() => {
                    trackEvent('navigation_click', 'mobile_menu', 'home');
                    setIsMobileMenuOpen(false);
                  }}
                  className="block px-4 py-3 text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-lg font-medium"
                >
                  الرئيسية
                </a>
                
                <a 
                  href="/politics" 
                  onClick={() => {
                    trackEvent('navigation_click', 'mobile_menu', 'politics');
                    setIsMobileMenuOpen(false);
                  }}
                  className="block px-4 py-3 text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-lg font-medium"
                >
                  سياسة
                </a>
                
                <a 
                  href="/category/رياضة" 
                  onClick={() => {
                    trackEvent('navigation_click', 'mobile_menu', 'sports');
                    setIsMobileMenuOpen(false);
                  }}
                  className="block px-4 py-3 text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-lg font-medium"
                >
                  رياضة
                </a>
                
                <a 
                  href="/category/تكنولوجيا" 
                  onClick={() => {
                    trackEvent('navigation_click', 'mobile_menu', 'technology');
                    setIsMobileMenuOpen(false);
                  }}
                  className="block px-4 py-3 text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-lg font-medium"
                >
                  تكنولوجيا
                </a>
                
                <a 
                  href="/category/ترفيه" 
                  onClick={() => {
                    trackEvent('navigation_click', 'mobile_menu', 'entertainment');
                    setIsMobileMenuOpen(false);
                  }}
                  className="block px-4 py-3 text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-lg font-medium"
                >
                  ترفيه
                </a>
                
                <a 
                  href="/category/أعمال" 
                  onClick={() => {
                    trackEvent('navigation_click', 'mobile_menu', 'business');
                    setIsMobileMenuOpen(false);
                  }}
                  className="block px-4 py-3 text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-lg font-medium"
                >
                  أعمال
                </a>
                
                <a 
                  href="/youtube" 
                  onClick={() => {
                    trackEvent('navigation_click', 'mobile_menu', 'youtube');
                    setIsMobileMenuOpen(false);
                  }}
                  className="block px-4 py-3 text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-lg font-medium"
                >
                  يوتيوب
                </a>
                
                <a 
                  href="/twitter" 
                  onClick={() => {
                    trackEvent('navigation_click', 'mobile_menu', 'twitter');
                    setIsMobileMenuOpen(false);
                  }}
                  className="block px-4 py-3 text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-lg font-medium"
                >
                  تويتر
                </a>

                {/* More Categories - Collapsible */}
                <div className="mt-4">
                  <button
                    onClick={() => setIsMoreCategoriesOpen(!isMoreCategoriesOpen)}
                    className="w-full flex items-center justify-between px-4 py-3 text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-lg font-medium"
                  >
                    <span>المزيد</span>
                    {isMoreCategoriesOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </button>
                  {isMoreCategoriesOpen && (
                    <div className="mt-1 space-y-1">
                      <a 
                        href="/religion" 
                        onClick={() => { trackEvent('mobile_category_click', 'mobile_menu', 'religion'); setIsMobileMenuOpen(false); }}
                        className="flex items-center px-6 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-lg"
                      >
                        دين
                      </a>
                      <a 
                        href="/science" 
                        onClick={() => { trackEvent('mobile_category_click', 'mobile_menu', 'science'); setIsMobileMenuOpen(false); }}
                        className="flex items-center px-6 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-lg"
                      >
                        علوم
                      </a>
                      <a 
                        href="/health" 
                        onClick={() => { trackEvent('mobile_category_click', 'mobile_menu', 'health'); setIsMobileMenuOpen(false); }}
                        className="flex items-center px-6 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-lg"
                      >
                        صحة
                      </a>
                      <a 
                        href="/culture" 
                        onClick={() => { trackEvent('mobile_category_click', 'mobile_menu', 'culture'); setIsMobileMenuOpen(false); }}
                        className="flex items-center px-6 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-lg"
                      >
                        ثقافة
                      </a>
                    </div>
                  )}
                </div>

                {/* Countries - Collapsible */}
                <div className="mt-4">
                  <button
                    onClick={() => setIsCountriesOpen(!isCountriesOpen)}
                    className="w-full flex items-center justify-between px-4 py-3 text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-lg font-medium"
                  >
                    <span className="flex items-center">
                      <Globe className="h-4 w-4 ml-2" />
                      البلدان
                    </span>
                    {isCountriesOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </button>
                  {isCountriesOpen && (
                    <div className="mt-1 space-y-1">
                      {/* Gulf Countries (Asia) */}
                      <div className="mb-2">
                        <button
                          onClick={() => setIsGulfCountriesOpen(!isGulfCountriesOpen)}
                          className="w-full flex items-center justify-between px-6 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-lg font-medium"
                        >
                          <span>آسيا</span>
                          {isGulfCountriesOpen ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                        </button>
                        {isGulfCountriesOpen && (
                          <div className="mt-1 space-y-1">
                            <a href="/countries/saudi-arabia" onClick={() => { trackEvent('mobile_country_click', 'mobile_menu', 'saudi-arabia'); setIsMobileMenuOpen(false); }} className="flex items-center px-8 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-lg">
                              <span className="ml-3">🇸🇦</span> السعودية
                            </a>
                            <a href="/countries/uae" onClick={() => { trackEvent('mobile_country_click', 'mobile_menu', 'uae'); setIsMobileMenuOpen(false); }} className="flex items-center px-8 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-lg">
                              <span className="ml-3">🇦🇪</span> الإمارات
                            </a>
                            <a href="/countries/qatar" onClick={() => { trackEvent('mobile_country_click', 'mobile_menu', 'qatar'); setIsMobileMenuOpen(false); }} className="flex items-center px-8 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-lg">
                              <span className="ml-3">🇶🇦</span> قطر
                            </a>
                            <a href="/countries/kuwait" onClick={() => { trackEvent('mobile_country_click', 'mobile_menu', 'kuwait'); setIsMobileMenuOpen(false); }} className="flex items-center px-8 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-lg">
                              <span className="ml-3">🇰🇼</span> الكويت
                            </a>
                            <a href="/countries/bahrain" onClick={() => { trackEvent('mobile_country_click', 'mobile_menu', 'bahrain'); setIsMobileMenuOpen(false); }} className="flex items-center px-8 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-lg">
                              <span className="ml-3">🇧🇭</span> البحرين
                            </a>
                            <a href="/countries/oman" onClick={() => { trackEvent('mobile_country_click', 'mobile_menu', 'oman'); setIsMobileMenuOpen(false); }} className="flex items-center px-8 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-lg">
                              <span className="ml-3">🇴🇲</span> عُمان
                            </a>
                            <a href="/countries/yemen" onClick={() => { trackEvent('mobile_country_click', 'mobile_menu', 'yemen'); setIsMobileMenuOpen(false); }} className="flex items-center px-8 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-lg">
                              <span className="ml-3">🇾🇪</span> اليمن
                            </a>
                          </div>
                        )}
                      </div>

                      {/* Levant & Iraq Countries */}
                      <div className="mb-2">
                        <button
                          onClick={() => setIsLevantCountriesOpen(!isLevantCountriesOpen)}
                          className="w-full flex items-center justify-between px-6 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-lg font-medium"
                        >
                          <span>بلاد الشام والعراق</span>
                          {isLevantCountriesOpen ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                        </button>
                        {isLevantCountriesOpen && (
                          <div className="mt-1 space-y-1">
                            <a href="/countries/syria" onClick={() => { trackEvent('mobile_country_click', 'mobile_menu', 'syria'); setIsMobileMenuOpen(false); }} className="flex items-center px-8 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-lg">
                              <span className="ml-3">🇸🇾</span> سوريا
                            </a>
                            <a href="/countries/lebanon" onClick={() => { trackEvent('mobile_country_click', 'mobile_menu', 'lebanon'); setIsMobileMenuOpen(false); }} className="flex items-center px-8 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-lg">
                              <span className="ml-3">🇱🇧</span> لبنان
                            </a>
                            <a href="/countries/jordan" onClick={() => { trackEvent('mobile_country_click', 'mobile_menu', 'jordan'); setIsMobileMenuOpen(false); }} className="flex items-center px-8 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-lg">
                              <span className="ml-3">🇯🇴</span> الأردن
                            </a>
                            <a href="/countries/palestine" onClick={() => { trackEvent('mobile_country_click', 'mobile_menu', 'palestine'); setIsMobileMenuOpen(false); }} className="flex items-center px-8 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-lg">
                              <span className="ml-3">🇵🇸</span> فلسطين
                            </a>
                            <a href="/countries/iraq" onClick={() => { trackEvent('mobile_country_click', 'mobile_menu', 'iraq'); setIsMobileMenuOpen(false); }} className="flex items-center px-8 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-lg">
                              <span className="ml-3">🇮🇶</span> العراق
                            </a>
                          </div>
                        )}
                      </div>

                      {/* African Countries */}
                      <div className="mb-2">
                        <button
                          onClick={() => setIsAfricanCountriesOpen(!isAfricanCountriesOpen)}
                          className="w-full flex items-center justify-between px-6 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-lg font-medium"
                        >
                          <span>دول أفريقيا</span>
                          {isAfricanCountriesOpen ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                        </button>
                        {isAfricanCountriesOpen && (
                          <div className="mt-1 space-y-1">
                            <a href="/countries/egypt" onClick={() => { trackEvent('mobile_country_click', 'mobile_menu', 'egypt'); setIsMobileMenuOpen(false); }} className="flex items-center px-8 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-lg">
                              <span className="ml-3">🇪🇬</span> مصر
                            </a>
                            <a href="/countries/libya" onClick={() => { trackEvent('mobile_country_click', 'mobile_menu', 'libya'); setIsMobileMenuOpen(false); }} className="flex items-center px-8 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-lg">
                              <span className="ml-3">🇱🇾</span> ليبيا
                            </a>
                            <a href="/countries/tunisia" onClick={() => { trackEvent('mobile_country_click', 'mobile_menu', 'tunisia'); setIsMobileMenuOpen(false); }} className="flex items-center px-8 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-lg">
                              <span className="ml-3">🇹🇳</span> تونس
                            </a>
                            <a href="/countries/algeria" onClick={() => { trackEvent('mobile_country_click', 'mobile_menu', 'algeria'); setIsMobileMenuOpen(false); }} className="flex items-center px-8 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-lg">
                              <span className="ml-3">🇩🇿</span> الجزائر
                            </a>
                            <a href="/countries/morocco" onClick={() => { trackEvent('mobile_country_click', 'mobile_menu', 'morocco'); setIsMobileMenuOpen(false); }} className="flex items-center px-8 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-lg">
                              <span className="ml-3">🇲🇦</span> المغرب
                            </a>
                            <a href="/countries/sudan" onClick={() => { trackEvent('mobile_country_click', 'mobile_menu', 'sudan'); setIsMobileMenuOpen(false); }} className="flex items-center px-8 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-lg">
                              <span className="ml-3">🇸🇩</span> السودان
                            </a>
                            <a href="/countries/somalia" onClick={() => { trackEvent('mobile_country_click', 'mobile_menu', 'somalia'); setIsMobileMenuOpen(false); }} className="flex items-center px-8 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-lg">
                              <span className="ml-3">🇸🇴</span> الصومال
                            </a>
                            <a href="/countries/djibouti" onClick={() => { trackEvent('mobile_country_click', 'mobile_menu', 'djibouti'); setIsMobileMenuOpen(false); }} className="flex items-center px-8 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-lg">
                              <span className="ml-3">🇩🇯</span> جيبوتي
                            </a>
                            <a href="/countries/mauritania" onClick={() => { trackEvent('mobile_country_click', 'mobile_menu', 'mauritania'); setIsMobileMenuOpen(false); }} className="flex items-center px-8 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-lg">
                              <span className="ml-3">🇲🇷</span> موريتانيا
                            </a>
                            <a href="/countries/comoros" onClick={() => { trackEvent('mobile_country_click', 'mobile_menu', 'comoros'); setIsMobileMenuOpen(false); }} className="flex items-center px-8 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-50 rounded-lg">
                              <span className="ml-3">🇰🇲</span> جزر القمر
                            </a>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* User authentication section removed */}
              </nav>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}