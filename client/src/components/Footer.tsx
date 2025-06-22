import { Twitter, Facebook, Instagram, Youtube, Lightbulb } from "lucide-react";
import osfoorFooterLogo from "@assets/osfoor_footer.png";
import { trackEvent } from "@/lib/analytics";

export function Footer() {
  return (
    <footer className="bg-[#353531] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Logo and Description */}
          <div>
            <div className="flex items-center mb-4">
              <a href="/" onClick={() => trackEvent('footer_navigation', 'footer', 'logo')}>
                <img 
                  src={osfoorFooterLogo} 
                  alt="عصفور"
                  className="h-12 object-contain cursor-pointer"
                />
              </a>
            </div>
            <p className="text-gray-300 text-sm">
              موقع إخباري شامل يوفر آخر الأخبار من العالم العربي في جميع المجالات
            </p>
            <div className="mt-3 space-y-3">
              <a href="/blog" onClick={() => trackEvent('footer_link', 'footer', 'blog')} className="text-gray-300 hover:text-[#FF9505] text-sm block">مدونة المنتج</a>
              <a href="/experiments" onClick={() => trackEvent('footer_link', 'footer', 'experiments')} className="text-gray-300 hover:text-[#FF9505] text-sm flex items-center">
                <Lightbulb className="w-4 h-4 ml-1" />
                التجارب
              </a>
              <div>
                <h4 className="text-sm font-medium mb-2 text-gray-200">تابعنا</h4>
                <div className="flex space-x-3 space-x-reverse">
                  <a href="#" onClick={() => trackEvent('social_media_click', 'footer', 'twitter')} className="text-gray-300 hover:text-[#FF9505]">
                    <Twitter className="h-5 w-5" />
                  </a>
                  <a href="#" onClick={() => trackEvent('social_media_click', 'footer', 'facebook')} className="text-gray-300 hover:text-[#FF9505]">
                    <Facebook className="h-5 w-5" />
                  </a>
                  <a href="#" onClick={() => trackEvent('social_media_click', 'footer', 'instagram')} className="text-gray-300 hover:text-[#FF9505]">
                    <Instagram className="h-5 w-5" />
                  </a>
                  <a href="#" onClick={() => trackEvent('social_media_click', 'footer', 'youtube')} className="text-gray-300 hover:text-[#FF9505]">
                    <Youtube className="h-5 w-5" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* News Categories */}
          <div>
            <h3 className="text-lg font-semibold mb-4">الفئات الإخبارية</h3>
            <ul className="space-y-2">
              <li><a href="/" onClick={() => trackEvent('footer_navigation', 'footer', 'homepage')} className="text-gray-300 hover:text-[#FF9505] text-sm">الرئيسية</a></li>
              <li><a href="/politics" onClick={() => trackEvent('footer_navigation', 'footer', 'politics')} className="text-gray-300 hover:text-[#FF9505] text-sm">سياسة</a></li>
              <li><a href="/sports" onClick={() => trackEvent('footer_navigation', 'footer', 'sports')} className="text-gray-300 hover:text-[#FF9505] text-sm">رياضة</a></li>
              <li><a href="/technology" onClick={() => trackEvent('footer_navigation', 'footer', 'technology')} className="text-gray-300 hover:text-[#FF9505] text-sm">تكنولوجيا</a></li>
              <li><a href="/business" onClick={() => trackEvent('footer_navigation', 'footer', 'business')} className="text-gray-300 hover:text-[#FF9505] text-sm">أعمال</a></li>
              <li><a href="/culture" onClick={() => trackEvent('footer_navigation', 'footer', 'culture')} className="text-gray-300 hover:text-[#FF9505] text-sm">ثقافة</a></li>
            </ul>
          </div>

          {/* Countries - Asia */}
          <div>
            <h3 className="text-lg font-semibold mb-4">دول آسيا</h3>
            <ul className="space-y-2">
              <li><a href="/country/saudi-arabia" onClick={() => trackEvent('footer_country', 'footer', 'saudi-arabia')} className="text-gray-300 hover:text-[#FF9505] text-sm">السعودية</a></li>
              <li><a href="/country/uae" onClick={() => trackEvent('footer_country', 'footer', 'uae')} className="text-gray-300 hover:text-[#FF9505] text-sm">الإمارات</a></li>
              <li><a href="/country/qatar" onClick={() => trackEvent('footer_country', 'footer', 'qatar')} className="text-gray-300 hover:text-[#FF9505] text-sm">قطر</a></li>
              <li><a href="/country/kuwait" onClick={() => trackEvent('footer_country', 'footer', 'kuwait')} className="text-gray-300 hover:text-[#FF9505] text-sm">الكويت</a></li>
              <li><a href="/country/bahrain" onClick={() => trackEvent('footer_country', 'footer', 'bahrain')} className="text-gray-300 hover:text-[#FF9505] text-sm">البحرين</a></li>
              <li><a href="/country/oman" onClick={() => trackEvent('footer_country', 'footer', 'oman')} className="text-gray-300 hover:text-[#FF9505] text-sm">عُمان</a></li>
            </ul>
          </div>

          {/* Countries - Asia (continued) & Levant */}
          <div>
            <h3 className="text-lg font-semibold mb-4">بلاد الشام والعراق</h3>
            <ul className="space-y-2">
              <li><a href="/country/syria" onClick={() => trackEvent('footer_country', 'footer', 'syria')} className="text-gray-300 hover:text-[#FF9505] text-sm">سوريا</a></li>
              <li><a href="/country/lebanon" onClick={() => trackEvent('footer_country', 'footer', 'lebanon')} className="text-gray-300 hover:text-[#FF9505] text-sm">لبنان</a></li>
              <li><a href="/country/jordan" onClick={() => trackEvent('footer_country', 'footer', 'jordan')} className="text-gray-300 hover:text-[#FF9505] text-sm">الأردن</a></li>
              <li><a href="/country/palestine" onClick={() => trackEvent('footer_country', 'footer', 'palestine')} className="text-gray-300 hover:text-[#FF9505] text-sm">فلسطين</a></li>
              <li><a href="/country/iraq" onClick={() => trackEvent('footer_country', 'footer', 'iraq')} className="text-gray-300 hover:text-[#FF9505] text-sm">العراق</a></li>
              <li><a href="/country/yemen" onClick={() => trackEvent('footer_country', 'footer', 'yemen')} className="text-gray-300 hover:text-[#FF9505] text-sm">اليمن</a></li>
            </ul>
          </div>

          {/* Countries - Africa */}
          <div>
            <h3 className="text-lg font-semibold mb-4">دول أفريقيا</h3>
            <ul className="space-y-2">
              <li><a href="/country/egypt" onClick={() => trackEvent('footer_country', 'footer', 'egypt')} className="text-gray-300 hover:text-[#FF9505] text-sm">مصر</a></li>
              <li><a href="/country/libya" onClick={() => trackEvent('footer_country', 'footer', 'libya')} className="text-gray-300 hover:text-[#FF9505] text-sm">ليبيا</a></li>
              <li><a href="/country/tunisia" onClick={() => trackEvent('footer_country', 'footer', 'tunisia')} className="text-gray-300 hover:text-[#FF9505] text-sm">تونس</a></li>
              <li><a href="/country/algeria" onClick={() => trackEvent('footer_country', 'footer', 'algeria')} className="text-gray-300 hover:text-[#FF9505] text-sm">الجزائر</a></li>
              <li><a href="/country/morocco" onClick={() => trackEvent('footer_country', 'footer', 'morocco')} className="text-gray-300 hover:text-[#FF9505] text-sm">المغرب</a></li>
              <li><a href="/country/sudan" onClick={() => trackEvent('footer_country', 'footer', 'sudan')} className="text-gray-300 hover:text-[#FF9505] text-sm">السودان</a></li>
              <li><a href="/country/somalia" onClick={() => trackEvent('footer_country', 'footer', 'somalia')} className="text-gray-300 hover:text-[#FF9505] text-sm">الصومال</a></li>
              <li><a href="/country/djibouti" onClick={() => trackEvent('footer_country', 'footer', 'djibouti')} className="text-gray-300 hover:text-[#FF9505] text-sm">جيبوتي</a></li>
              <li><a href="/country/mauritania" onClick={() => trackEvent('footer_country', 'footer', 'mauritania')} className="text-gray-300 hover:text-[#FF9505] text-sm">موريتانيا</a></li>
              <li><a href="/country/comoros" onClick={() => trackEvent('footer_country', 'footer', 'comoros')} className="text-gray-300 hover:text-[#FF9505] text-sm">جزر القمر</a></li>
            </ul>
          </div>
        </div>

        {/* Second row with Important Links and Social Media */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mt-8">
          <div></div> {/* Empty spacer */}
          
          {/* Important Links */}
          <div>
            <h3 className="text-lg font-semibold mb-4">روابط مهمة</h3>
            <ul className="space-y-2">
              <li><a href="/contact" onClick={() => trackEvent('footer_link', 'footer', 'contact')} className="text-gray-300 hover:text-[#FF9505] text-sm">اتصل بنا</a></li>
              <li><a href="/privacy-policy" onClick={() => trackEvent('footer_link', 'footer', 'privacy')} className="text-gray-300 hover:text-[#FF9505] text-sm">سياسة الخصوصية</a></li>
              <li><a href="/terms-of-service" onClick={() => trackEvent('footer_link', 'footer', 'terms')} className="text-gray-300 hover:text-[#FF9505] text-sm">شروط الاستخدام</a></li>
            </ul>
          </div>



          <div></div> {/* Empty spacer */}
        </div>

        <hr className="border-gray-600 my-8" />

        <div className="flex flex-col md:flex-row justify-between items-center">
          <p className="text-gray-300 text-sm">
            © 2025 عصفور. جميع الحقوق محفوظة.
          </p>
          <p className="text-gray-300 text-sm mt-2 md:mt-0">
            موقع إخباري شامل للعالم العربي
          </p>
        </div>
      </div>
    </footer>
  );
}
