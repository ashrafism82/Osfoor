import { Header } from "../components/Header";
import { SortableSubcategoryGrid } from "../components/SortableSubcategoryGridFixed";
import { Footer } from "../components/Footer";
import { AdBannerComponent } from "../components/AdBanner";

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

export default function CountryPage({ countryId }: CountryPageProps) {
  const countryNameAr = countryNames[countryId] || countryId;
  const countryNameEn = countryNameMapping[countryId] || countryId;

  return (
    <div className="bg-gray-100 dark:bg-gray-900 min-h-screen" dir="rtl">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Country Categories Grid with Drag-and-Drop Ad Cards */}
        <section className="mb-12">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8 text-center">{countryNameAr}</h1>
          <SortableSubcategoryGrid countryName={countryNameEn} countryNameAr={countryNameAr} />
        </section>

        {/* Country-specific Ad Cards */}
        {countryId === 'egypt' && (
          <AdBannerComponent adType="card" countryId={1} className="mb-8" />
        )}
      </main>
      
      <Footer />
      
      {/* Authentication functionality removed */}
    </div>
  );
}