import { Header } from "../components/Header";
import { CountryColumns } from "../components/CountryColumns";
import { Footer } from "../components/Footer";
import { SignInModal } from "../components/SignInModal";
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

interface CountryPageProps {
  countryId: string;
}

export default function CountryPage({ countryId }: CountryPageProps) {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const countryName = countryNames[countryId] || countryId;

  return (
    <div className="bg-gray-100 min-h-screen" dir="rtl">
      <Header onOpenAuth={() => setIsAuthModalOpen(true)} />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Country Categories Grid */}
        <section className="mb-12">
          <h1 className="text-3xl font-bold text-gray-900 mb-8 text-center">{countryName}</h1>
          <CountryColumns countryId={countryId} />
        </section>

        {/* Advertisement Banner */}
        <section className="mb-12">
          <div className="relative bg-gradient-to-br from-green-600 via-emerald-600 to-teal-600 rounded-lg h-32 text-white overflow-hidden shadow-lg">
            <div className="absolute inset-0 bg-black bg-opacity-20"></div>
            <div className="relative z-10 p-6 h-full flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center mb-2">
                  <div className="w-3 h-3 bg-white rounded-full animate-pulse mr-2"></div>
                  <span className="text-xs font-medium bg-yellow-400 text-yellow-900 px-2 py-1 rounded-full">
                    مدفوع
                  </span>
                </div>
                <h3 className="text-xl font-bold mb-1">أخبار {countryName} أولاً بأول!</h3>
                <p className="text-sm opacity-90">
                  تابع آخر التطورات والأخبار المحلية
                </p>
              </div>
              
              <div className="flex items-center space-x-4 space-x-reverse">
                <div className="text-center">
                  <div className="text-2xl font-bold">24/7</div>
                  <div className="text-xs">تغطية</div>
                </div>
                <button className="bg-white text-emerald-600 px-6 py-2 rounded-lg text-sm font-bold hover:bg-gray-100 transition-colors">
                  اشترك الآن
                </button>
              </div>
            </div>
            
            <div className="absolute -right-4 -bottom-4 w-16 h-16 bg-white bg-opacity-10 rounded-full animate-bounce"></div>
            <div className="absolute -left-8 top-4 w-8 h-8 bg-white bg-opacity-10 rounded-full animate-pulse"></div>
          </div>
        </section>
      </main>
      
      <Footer />
      
      {isAuthModalOpen && (
        <SignInModal 
          isOpen={isAuthModalOpen} 
          onClose={() => setIsAuthModalOpen(false)} 
        />
      )}
    </div>
  );
}