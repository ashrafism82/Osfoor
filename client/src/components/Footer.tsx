import { Facebook, Instagram, Youtube, Lightbulb } from "lucide-react";
import { SiX } from "react-icons/si";
import osfoorFooterLogo from "@assets/osfoor_footer.png";
import { trackEvent } from "@/lib/analytics";

export function Footer() {
  return (
    <footer className="bg-[#353531] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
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
            <div className="space-y-2">
              <a href="/blog" onClick={() => trackEvent('footer_link', 'footer', 'blog')} className="text-gray-300 hover:text-[#FF9505] text-sm block ml-[0px] mr-[0px] mt-[-16px] mb-[-16px]">مدونة المنتج</a>
              <div className="mt-[26px]">
                <a href="/experiments" onClick={() => trackEvent('footer_link', 'footer', 'experiments')} className="text-gray-300 hover:text-[#FF9505] text-sm flex items-center mt-[29px] mb-[29px]">
                  <Lightbulb className="w-4 h-4 ml-1" />
                  التجارب
                </a>
              </div>
              <div className="flex space-x-3 space-x-reverse pt-[0px] pb-[0px] mt-[100px] mb-[100px]">
                <a href="#" onClick={() => trackEvent('social_media_click', 'footer', 'twitter')} className="text-gray-300 hover:text-[#FF9505]">
                  <SiX className="h-5 w-5" />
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
              <li><a href="/countries/saudi-arabia" onClick={() => trackEvent('footer_country', 'footer', 'saudi-arabia')} className="text-gray-300 hover:text-[#FF9505] text-sm">السعودية</a></li>
              <li><a href="/countries/uae" onClick={() => trackEvent('footer_country', 'footer', 'uae')} className="text-gray-300 hover:text-[#FF9505] text-sm">الإمارات</a></li>
              <li><a href="/countries/qatar" onClick={() => trackEvent('footer_country', 'footer', 'qatar')} className="text-gray-300 hover:text-[#FF9505] text-sm">قطر</a></li>
              <li><a href="/countries/kuwait" onClick={() => trackEvent('footer_country', 'footer', 'kuwait')} className="text-gray-300 hover:text-[#FF9505] text-sm">الكويت</a></li>
              <li><a href="/countries/bahrain" onClick={() => trackEvent('footer_country', 'footer', 'bahrain')} className="text-gray-300 hover:text-[#FF9505] text-sm">البحرين</a></li>
              <li><a href="/countries/oman" onClick={() => trackEvent('footer_country', 'footer', 'oman')} className="text-gray-300 hover:text-[#FF9505] text-sm">عُمان</a></li>
              <li><a href="/countries/yemen" onClick={() => trackEvent('footer_country', 'footer', 'yemen')} className="text-gray-300 hover:text-[#FF9505] text-sm">اليمن</a></li>
            </ul>
          </div>

          {/* Countries - Asia (continued) & Levant */}
          <div>
            <h3 className="text-lg font-semibold mb-4">بلاد الشام والعراق</h3>
            <ul className="space-y-2">
              <li><a href="/countries/syria" onClick={() => trackEvent('footer_country', 'footer', 'syria')} className="text-gray-300 hover:text-[#FF9505] text-sm">سوريا</a></li>
              <li><a href="/countries/lebanon" onClick={() => trackEvent('footer_country', 'footer', 'lebanon')} className="text-gray-300 hover:text-[#FF9505] text-sm">لبنان</a></li>
              <li><a href="/countries/jordan" onClick={() => trackEvent('footer_country', 'footer', 'jordan')} className="text-gray-300 hover:text-[#FF9505] text-sm">الأردن</a></li>
              <li><a href="/countries/palestine" onClick={() => trackEvent('footer_country', 'footer', 'palestine')} className="text-gray-300 hover:text-[#FF9505] text-sm">فلسطين</a></li>
              <li><a href="/countries/iraq" onClick={() => trackEvent('footer_country', 'footer', 'iraq')} className="text-gray-300 hover:text-[#FF9505] text-sm">العراق</a></li>
            </ul>
          </div>

          {/* Countries - Africa */}
          <div>
            <h3 className="text-lg font-semibold mb-4">دول أفريقيا</h3>
            <ul className="space-y-2">
              <li><a href="/countries/egypt" onClick={() => trackEvent('footer_country', 'footer', 'egypt')} className="text-gray-300 hover:text-[#FF9505] text-sm">مصر</a></li>
              <li><a href="/countries/libya" onClick={() => trackEvent('footer_country', 'footer', 'libya')} className="text-gray-300 hover:text-[#FF9505] text-sm">ليبيا</a></li>
              <li><a href="/countries/tunisia" onClick={() => trackEvent('footer_country', 'footer', 'tunisia')} className="text-gray-300 hover:text-[#FF9505] text-sm">تونس</a></li>
              <li><a href="/countries/algeria" onClick={() => trackEvent('footer_country', 'footer', 'algeria')} className="text-gray-300 hover:text-[#FF9505] text-sm">الجزائر</a></li>
              <li><a href="/countries/morocco" onClick={() => trackEvent('footer_country', 'footer', 'morocco')} className="text-gray-300 hover:text-[#FF9505] text-sm">المغرب</a></li>
              <li><a href="/countries/sudan" onClick={() => trackEvent('footer_country', 'footer', 'sudan')} className="text-gray-300 hover:text-[#FF9505] text-sm">السودان</a></li>
              <li><a href="/countries/somalia" onClick={() => trackEvent('footer_country', 'footer', 'somalia')} className="text-gray-300 hover:text-[#FF9505] text-sm">الصومال</a></li>
              <li><a href="/countries/djibouti" onClick={() => trackEvent('footer_country', 'footer', 'djibouti')} className="text-gray-300 hover:text-[#FF9505] text-sm">جيبوتي</a></li>
              <li><a href="/countries/mauritania" onClick={() => trackEvent('footer_country', 'footer', 'mauritania')} className="text-gray-300 hover:text-[#FF9505] text-sm">موريتانيا</a></li>
              <li><a href="/countries/comoros" onClick={() => trackEvent('footer_country', 'footer', 'comoros')} className="text-gray-300 hover:text-[#FF9505] text-sm">جزر القمر</a></li>
            </ul>
          </div>

          {/* Important Links */}
          <div>
            <h3 className="text-lg font-semibold mb-4">روابط مهمة</h3>
            <ul className="space-y-2">
              <li><a href="/contact" onClick={() => trackEvent('footer_link', 'footer', 'contact')} className="text-gray-300 hover:text-[#FF9505] text-sm">اتصل بنا</a></li>
              <li><a href="/advertisers" onClick={() => trackEvent('footer_link', 'footer', 'advertisers')} className="text-gray-300 hover:text-[#FF9505] text-sm">الإعلان معنا</a></li>
              <li><a href="/privacy" onClick={() => trackEvent('footer_link', 'footer', 'privacy')} className="text-gray-300 hover:text-[#FF9505] text-sm">سياسة الخصوصية</a></li>
              <li><a href="/terms" onClick={() => trackEvent('footer_link', 'footer', 'terms')} className="text-gray-300 hover:text-[#FF9505] text-sm">شروط الاستخدام</a></li>
            </ul>
          </div>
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
