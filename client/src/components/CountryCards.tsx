const arabCountries = [
  { id: 'egypt', name: 'مصر', flag: '🇪🇬' },
  { id: 'uae', name: 'الإمارات', flag: '🇦🇪' },
  { id: 'saudi', name: 'السعودية', flag: '🇸🇦' },
  { id: 'jordan', name: 'الأردن', flag: '🇯🇴' },
  { id: 'kuwait', name: 'الكويت', flag: '🇰🇼' },
  { id: 'qatar', name: 'قطر', flag: '🇶🇦' },
  { id: 'bahrain', name: 'البحرين', flag: '🇧🇭' },
  { id: 'oman', name: 'عُمان', flag: '🇴🇲' },
  { id: 'lebanon', name: 'لبنان', flag: '🇱🇧' },
  { id: 'syria', name: 'سوريا', flag: '🇸🇾' },
  { id: 'iraq', name: 'العراق', flag: '🇮🇶' },
  { id: 'algeria', name: 'الجزائر', flag: '🇩🇿' },
  { id: 'tunisia', name: 'تونس', flag: '🇹🇳' },
  { id: 'morocco', name: 'المغرب', flag: '🇲🇦' },
  { id: 'libya', name: 'ليبيا', flag: '🇱🇾' },
  { id: 'sudan', name: 'السودان', flag: '🇸🇩' },
  { id: 'yemen', name: 'اليمن', flag: '🇾🇪' },
  { id: 'somalia', name: 'الصومال', flag: '🇸🇴' },
  { id: 'mauritania', name: 'موريتانيا', flag: '🇲🇷' },
  { id: 'djibouti', name: 'جيبوتي', flag: '🇩🇯' },
  { id: 'comoros', name: 'جزر القمر', flag: '🇰🇲' },
  { id: 'palestine', name: 'فلسطين', flag: '🇵🇸' }
];

export function CountryCards() {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
      {arabCountries.map((country) => (
        <div 
          key={country.id} 
          className="bg-white rounded-lg shadow-sm p-4 text-center hover:shadow-md transition-shadow cursor-pointer"
        >
          <div className="text-4xl mb-2">{country.flag}</div>
          <h3 className="text-sm font-medium text-gray-900">{country.name}</h3>
        </div>
      ))}
    </div>
  );
}
