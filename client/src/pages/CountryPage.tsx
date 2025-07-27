import { Header } from "../components/Header";
import { AdminCountryPage } from "../components/AdminCountryPage";
import { Footer } from "../components/Footer";
import { TopAdBanner, BottomAdBanner, BackgroundAd } from "../components/AdBanner";

import { useState } from "react";

const countryNames: Record<string, string> = {
  'saudi-arabia': 'المملكة العربية السعودية',
  'uae': 'دولة الإمارات العربية المتحدة', 
  'egypt': 'جمهورية مصر العربية',
  'qatar': 'دولة قطر',
  'kuwait': 'دولة الكويت',
  'bahrain': 'مملكة البحرين',
  'oman': 'سلطنة عُمان',
  'jordan': 'المملكة الأردنية الهاشمية',
  'lebanon': 'الجمهورية اللبنانية',
  'syria': 'الجمهورية العربية السورية',
  'palestine': 'دولة فلسطين',
  'iraq': 'جمهورية العراق',
  'libya': 'دولة ليبيا',
  'tunisia': 'الجمهورية التونسية',
  'algeria': 'الجمهورية الجزائرية الديمقراطية الشعبية',
  'morocco': 'المملكة المغربية',
  'sudan': 'جمهورية السودان',
  'somalia': 'جمهورية الصومال',
  'djibouti': 'جمهورية جيبوتي',
  'comoros': 'جزر القمر',
  'mauritania': 'الجمهورية الإسلامية الموريتانية',
  'yemen': 'الجمهورية اليمنية'
};

// Map URL slugs to admin country names
const countryNameMapping: Record<string, string> = {
  'saudi-arabia': 'Saudi Arabia',
  'uae': 'UAE',
  'egypt': 'Egypt',
  'qatar': 'Qatar',
  'kuwait': 'Kuwait',
  'bahrain': 'Bahrain',
  'oman': 'Oman',
  'jordan': 'Jordan',
  'lebanon': 'Lebanon',
  'syria': 'Syria',
  'palestine': 'Palestine',
  'iraq': 'Iraq',
  'libya': 'Libya',
  'tunisia': 'Tunisia',
  'algeria': 'Algeria',
  'morocco': 'Morocco',
  'sudan': 'Sudan',
  'somalia': 'Somalia',
  'djibouti': 'Djibouti',
  'comoros': 'Comoros',
  'mauritania': 'Mauritania',
  'yemen': 'Yemen'
};

interface CountryPageProps {
  countryId: string;
}

// Map country URL slugs to database IDs (corrected to match actual database values)
const countryIdMapping: Record<string, number> = {
  'egypt': 1,           // Egypt: 1 ✓
  'saudi-arabia': 3,    // Saudi Arabia: 3 (was 2)
  'uae': 2,             // UAE: 2 (was 3)
  'qatar': 6,           // Qatar: 6 (was 4)
  'kuwait': 5,          // Kuwait: 5 ✓
  'bahrain': 22,        // Bahrain: 22 (was 6)
  'oman': 23,           // Oman: 23 (was 7)
  'jordan': 4,          // Jordan: 4 (was 8)
  'lebanon': 11,        // Lebanon: 11 (was 9)
  'syria': 13,          // Syria: 13 (was 10)
  'palestine': 14,      // Palestine: 14 (was 11)
  'iraq': 12,           // Iraq: 12 ✓
  'libya': 18,          // Libya: 18 (was 13)
  'tunisia': 17,        // Tunisia: 17 ✓
  'algeria': 16,        // Algeria: 16 (was 15)
  'morocco': 15,        // Morocco: 15 (was 16)
  'sudan': 19,          // Sudan: 19 (was 14)
  'somalia': 25,        // Somalia: 25 (was 18)
  'djibouti': 26,       // Djibouti: 26 (was 19)
  'comoros': 28,        // Comoros: 28 (was 20)
  'mauritania': 27,     // Mauritania: 27 (was 21)
  'yemen': 24           // Yemen: 24 (was 22)
};

export default function CountryPage({ countryId }: CountryPageProps) {
  const countryNameAr = countryNames[countryId] || countryId;
  const countryNameEn = countryNameMapping[countryId] || countryId;
  const countryDbId = countryIdMapping[countryId];

  return (
    <div className="relative min-h-screen" dir="rtl">
      {/* Background Ad for this country */}
      {countryDbId && <BackgroundAd countryId={countryDbId} />}
      
      {/* Navigation - Always full opacity */}
      <div className="relative z-20">
        <Header />
      </div>
      
      {/* Main Content with background overlay */}
      <div className="relative z-10 min-h-screen">
        <div 
          className="absolute inset-0 bg-gray-100 dark:bg-gray-900 backdrop-blur-[2px]" 
          style={{ opacity: 'var(--background-ad-contrast, 0.85)' }}
        ></div>
        <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-8">
          {/* Top Ad Banner */}
          {countryDbId && <TopAdBanner countryId={countryDbId} className="mb-8" />}
          
          {/* Country Categories Grid */}
          <section className="mb-12">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8 text-center">{countryNameAr}</h1>
            <AdminCountryPage countryName={countryNameEn} countryNameAr={countryNameAr} />
          </section>

          {/* Bottom Ad Banner */}
          {countryDbId && <BottomAdBanner countryId={countryDbId} className="mb-8" />}
        </main>
      </div>
      
      {/* Footer - Always full opacity */}
      <div className="relative z-20">
        <Footer />
      </div>
    </div>
  );
}