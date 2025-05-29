import React, { useState } from 'react';
import { SearchIcon, UserIcon, MenuIcon, ChevronDownIcon } from 'lucide-react';
import { CountryDropdown } from './CountryDropdown';
import { SearchModal } from './SearchModal';
import { MobileMenu } from './MobileMenu';
interface HeaderProps {
  onSignInClick: () => void;
  onCategorySelect: (category: string) => void;
  onCountrySelect: (country: string) => void;
  onProfileClick: () => void;
  isAuthenticated: boolean;
}
export const Header: React.FC<HeaderProps> = ({
  onSignInClick,
  onCategorySelect,
  onCountrySelect,
  onProfileClick,
  isAuthenticated
}) => {
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const mainNavItems = [{
    name: 'الرئيسية'
  }, {
    name: 'أخبار'
  }, {
    name: 'رياضة'
  }, {
    name: 'تكنولوجيا'
  }, {
    name: 'ترفيه'
  }, {
    name: 'أعمال'
  }, {
    name: 'يوتيوب'
  }, {
    name: 'تويتر'
  }, {
    name: 'عروض'
  }];
  const moreMenuItems = [{
    name: 'دين'
  }, {
    name: 'علوم'
  }, {
    name: 'صحة'
  }, {
    name: 'ثقافة'
  }];
  return <header className="bg-white shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex justify-between items-center py-4">
          <div className="flex items-center">
            <button className="sm:hidden p-2" onClick={() => setIsMobileMenuOpen(true)}>
              <MenuIcon className="h-6 w-6 text-[#EC4E20]" />
            </button>
            <img src="/osfoor.png" alt="عصفور" className="h-8 mr-2 cursor-pointer" onClick={() => onCategorySelect(null)} />
          </div>
          <nav className="hidden sm:flex items-center space-x-6 space-x-reverse">
            {mainNavItems.map(item => <button key={item.name} onClick={() => item.name === 'الرئيسية' ? onCategorySelect(null) : onCategorySelect(item.name)} className="text-[#EC4E20] hover:text-[#FF9505]">
                {item.name}
              </button>)}
            <div className="relative">
              <button onClick={() => setIsMoreOpen(!isMoreOpen)} className="flex items-center text-[#EC4E20] hover:text-[#FF9505] px-3 py-2">
                <span>المزيد</span>
                <ChevronDownIcon className="h-4 w-4 mr-1 mt-1" />
              </button>
              {isMoreOpen && <div className="absolute top-full right-0 w-48 bg-white shadow-lg rounded-md py-2 z-50">
                  {moreMenuItems.map(item => <button key={item.name} onClick={() => {
                onCategorySelect(item.name);
                setIsMoreOpen(false);
              }} className="block w-full text-right px-4 py-2 text-[#EC4E20] hover:bg-gray-50 hover:text-[#FF9505]">
                      {item.name}
                    </button>)}
                </div>}
            </div>
            <CountryDropdown onCountrySelect={onCountrySelect} />
          </nav>
          <div className="flex items-center space-x-4 space-x-reverse">
            <button className="p-2" onClick={() => setIsSearchOpen(true)}>
              <SearchIcon className="h-5 w-5 text-[#EC4E20] hover:text-[#FF9505]" />
            </button>
            {isAuthenticated ? <button onClick={onProfileClick} className="flex items-center text-sm text-[#EC4E20] hover:text-[#FF9505]">
                <UserIcon className="h-5 w-5 ml-1" />
                <span>الملف الشخصي</span>
              </button> : <button onClick={onSignInClick} className="flex items-center text-sm text-[#EC4E20] hover:text-[#FF9505]">
                <UserIcon className="h-5 w-5 ml-1" />
                <span>تسجيل الدخول</span>
              </button>}
          </div>
        </div>
      </div>
      <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
      <MobileMenu isOpen={isMobileMenuOpen} onClose={() => setIsMobileMenuOpen(false)} onCategorySelect={onCategorySelect} mainNavItems={mainNavItems} moreMenuItems={moreMenuItems} />
    </header>;
};