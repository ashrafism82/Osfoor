import React, { useState } from 'react';
import { ChevronDownIcon } from 'lucide-react';
interface CountryDropdownProps {
  onCountrySelect: (country: string) => void;
}
export const CountryDropdown: React.FC<CountryDropdownProps> = ({
  onCountrySelect
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const countries = [{
    name: 'الأردن',
    flag: '🇯🇴'
  }, {
    name: 'الإمارات',
    flag: '🇦🇪'
  }, {
    name: 'البحرين',
    flag: '🇧🇭'
  }, {
    name: 'تونس',
    flag: '🇹🇳'
  }, {
    name: 'الجزائر',
    flag: '🇩🇿'
  }, {
    name: 'جزر القمر',
    flag: '🇰🇲'
  }, {
    name: 'جيبوتي',
    flag: '🇩🇯'
  }, {
    name: 'السعودية',
    flag: '🇸🇦'
  }, {
    name: 'السودان',
    flag: '🇸🇩'
  }, {
    name: 'سوريا',
    flag: '🇸🇾'
  }, {
    name: 'الصومال',
    flag: '🇸🇴'
  }, {
    name: 'العراق',
    flag: '🇮🇶'
  }, {
    name: 'عُمان',
    flag: '🇴🇲'
  }, {
    name: 'فلسطين',
    flag: '🇵🇸'
  }, {
    name: 'قطر',
    flag: '🇶🇦'
  }, {
    name: 'الكويت',
    flag: '🇰🇼'
  }, {
    name: 'لبنان',
    flag: '🇱🇧'
  }, {
    name: 'ليبيا',
    flag: '🇱🇾'
  }, {
    name: 'مصر',
    flag: '🇪🇬'
  }, {
    name: 'المغرب',
    flag: '🇲🇦'
  }, {
    name: 'موريتانيا',
    flag: '🇲🇷'
  }, {
    name: 'اليمن',
    flag: '🇾🇪'
  }];
  return <div className="relative">
      <button onClick={() => setIsOpen(!isOpen)} className="flex items-center text-[#EC4E20] hover:text-[#FF9505] px-3 py-2">
        <span>الدول</span>
        <ChevronDownIcon className="h-4 w-4 mr-1 mt-1" />
      </button>
      {isOpen && <div className="absolute top-full right-0 w-48 bg-white shadow-lg rounded-md py-2 z-50 max-h-[400px] overflow-y-auto">
          {countries.map(country => <button key={country.name} onClick={() => {
        onCountrySelect(country.name);
        setIsOpen(false);
      }} className="flex items-center w-full px-4 py-2 text-right text-[#EC4E20] hover:bg-gray-50 hover:text-[#FF9505]">
              <span className="ml-2">{country.flag}</span>
              <span>{country.name}</span>
            </button>)}
        </div>}
    </div>;
};