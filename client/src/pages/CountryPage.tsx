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

// Map country URL slugs to database IDs (Egypt is ID 1 based on API response)
const countryIdMapping: Record<string, number> = {
  'egypt': 1,
  'saudi-arabia': 2,
  'uae': 3,
  'qatar': 4,
  'kuwait': 5,
  'bahrain': 6,
  'oman': 7,
  'jordan': 8,
  'lebanon': 9,
  'syria': 10,
  'palestine': 11,
  'iraq': 12,
  'libya': 13,
  'tunisia': 17,  // Fixed: Tunisia is ID 17 in database, not 14
  'algeria': 15,
  'morocco': 16,
  'sudan': 14,    // Sudan moved to ID 14
  'somalia': 18,
  'djibouti': 19,
  'comoros': 20,
  'mauritania': 21,
  'yemen': 22
};

export default function CountryPage({ countryId }: CountryPageProps) {
  const countryNameAr = countryNames[countryId] || countryId;
  const countryNameEn = countryNameMapping[countryId] || countryId;
  const countryDbId = countryIdMapping[countryId];

  return (
    <div className="relative min-h-screen" dir="rtl">
      {/* Background Ad for this country */}
      {countryDbId && <BackgroundAd countryId={countryDbId} />}
      
      {/* Main Content */}
      <div className="relative z-10 bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm min-h-screen">
        <Header />
        
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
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
        
        <Footer />
      </div>
    </div>
  );
}