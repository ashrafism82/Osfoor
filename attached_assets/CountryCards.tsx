import React from 'react';
interface CountryCard {
  name: string;
  flag: string;
}
export const CountryCards = () => {
  const countries: CountryCard[] = [{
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
  return <div className="mb-12">
      <h2 className="text-2xl font-bold mb-6 text-gray-800 border-b pb-2">
        الدول العربية
      </h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {countries.map(country => <a key={country.name} href={`#${country.name}`} className="bg-white rounded-lg shadow-sm p-4 flex flex-col items-center hover:shadow-md transition-shadow">
            <span className="text-4xl mb-2">{country.flag}</span>
            <span className="text-gray-700 text-center font-medium">
              {country.name}
            </span>
          </a>)}
      </div>
    </div>;
};