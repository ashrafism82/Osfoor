import { useState } from "react";
import { Search, Menu, ChevronDown, Globe, X, User } from "lucide-react";
import { trackEvent } from "@/lib/analytics";

interface HeaderProps {
  onOpenAuth: () => void;
}

export function Header({ onOpenAuth }: HeaderProps) {
  const [isCountryDropdownOpen, setIsCountryDropdownOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(true); // This would come from context/state management
  
  // User profile photo - would come from user context/state in real app
  const userProfilePhoto = "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face"; // Set to null when no photo uploaded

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
            <img src="/osfoor.png" alt="عصفور" className="h-8 w-auto" />
          </div>

          {/* Navigation */}
          <nav className="hidden md:flex space-x-6 space-x-reverse">
            <a href="/" onClick={() => trackEvent('navigation_click', 'header', 'home')} className="text-[#EC4E20] hover:text-[#FF9505] px-3 py-2 rounded-md text-sm font-medium">الرئيسية</a>
            <a href="/category/رياضة" onClick={() => trackEvent('navigation_click', 'header', 'sports')} className="text-[#EC4E20] hover:text-[#FF9505] px-3 py-2 rounded-md text-sm font-medium">رياضة</a>
            <a href="/category/تكنولوجيا" onClick={() => trackEvent('navigation_click', 'header', 'technology')} className="text-[#EC4E20] hover:text-[#FF9505] px-3 py-2 rounded-md text-sm font-medium">تكنولوجيا</a>
            <a href="/category/ترفيه" onClick={() => trackEvent('navigation_click', 'header', 'entertainment')} className="text-[#EC4E20] hover:text-[#FF9505] px-3 py-2 rounded-md text-sm font-medium">ترفيه</a>
            <a href="/category/أعمال" onClick={() => trackEvent('navigation_click', 'header', 'business')} className="text-[#EC4E20] hover:text-[#FF9505] px-3 py-2 rounded-md text-sm font-medium">أعمال</a>
            <a href="/category/يوتيوب" onClick={() => trackEvent('navigation_click', 'header', 'youtube')} className="text-[#EC4E20] hover:text-[#FF9505] px-3 py-2 rounded-md text-sm font-medium">يوتيوب</a>
            <a href="/category/تويتر" onClick={() => trackEvent('navigation_click', 'header', 'twitter')} className="text-[#EC4E20] hover:text-[#FF9505] px-3 py-2 rounded-md text-sm font-medium">تويتر</a>
            <a href="/sponsored" onClick={() => trackEvent('navigation_click', 'header', 'sponsored')} className="text-[#EC4E20] hover:text-[#FF9505] px-3 py-2 rounded-md text-sm font-medium">برعاية</a>
            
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
          <div className="flex items-center space-x-4 space-x-reverse">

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

            {/* User Menu */}
            {isAuthenticated ? (
              <div className="relative">
                <button 
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center space-x-2 space-x-reverse text-[#EC4E20] hover:text-[#FF9505] transition-colors"
                >
                  {userProfilePhoto ? (
                    <img 
                      src={userProfilePhoto} 
                      alt="الصورة الشخصية"
                      className="w-8 h-8 rounded-full object-cover border-2 border-[#EC4E20]"
                    />
                  ) : (
                    <div className="w-8 h-8 bg-[#EC4E20] rounded-full flex items-center justify-center">
                      <User className="h-4 w-4 text-white" />
                    </div>
                  )}
                  <ChevronDown className="h-4 w-4" />
                </button>
                
                {isUserMenuOpen && (
                  <div className="absolute left-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 border border-gray-200">
                    <a href="/profile" className="block px-4 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-100">
                      الملف الشخصي
                    </a>
                    <a href="/dashboard" className="block px-4 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-100">
                      لوحتي الشخصية
                    </a>
                    <a href="/settings" className="block px-4 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-100">
                      الإعدادات
                    </a>
                    <hr className="my-1" />
                    <button 
                      onClick={() => setIsAuthenticated(false)}
                      className="block w-full text-right px-4 py-2 text-sm text-[#EC4E20] hover:text-[#FF9505] hover:bg-gray-100"
                    >
                      تسجيل الخروج
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button 
                onClick={onOpenAuth}
                className="flex items-center space-x-2 space-x-reverse text-[#EC4E20] hover:text-[#FF9505] px-3 py-2 rounded-md text-sm font-medium transition-colors border border-[#EC4E20] hover:border-[#FF9505]"
              >
                <User className="h-4 w-4" />
                <span>تسجيل الدخول</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}