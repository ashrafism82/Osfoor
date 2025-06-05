import { Twitter, Facebook, Instagram, Youtube } from "lucide-react";
import osfoorFooterLogo from "@assets/osfoor_footer.png";
import { trackEvent } from "@/lib/analytics";

export function Footer() {
  return (
    <footer className="bg-[#353531] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Logo and Description */}
          <div>
            <div className="flex items-center mb-4">
              <img 
                src={osfoorFooterLogo} 
                alt="عصفور"
                className="h-12 object-contain"
              />
            </div>
            <p className="text-gray-300 text-sm">
              موقع إخباري شامل يوفر آخر الأخبار من العالم العربي في جميع المجالات
            </p>
          </div>

          {/* News Categories */}
          <div>
            <h3 className="text-lg font-semibold mb-4">الفئات الإخبارية</h3>
            <ul className="space-y-2">
              <li><a href="/category/رياضة" onClick={() => trackEvent('footer_navigation', 'footer', 'sports')} className="text-gray-300 hover:text-[#FF9505] text-sm">رياضة</a></li>
              <li><a href="/category/تكنولوجيا" onClick={() => trackEvent('footer_navigation', 'footer', 'technology')} className="text-gray-300 hover:text-[#FF9505] text-sm">تكنولوجيا</a></li>
              <li><a href="/category/أعمال" onClick={() => trackEvent('footer_navigation', 'footer', 'business')} className="text-gray-300 hover:text-[#FF9505] text-sm">أعمال</a></li>
              <li><a href="/category/ثقافة" onClick={() => trackEvent('footer_navigation', 'footer', 'culture')} className="text-gray-300 hover:text-[#FF9505] text-sm">ثقافة</a></li>
              <li><a href="/category/صحة" onClick={() => trackEvent('footer_navigation', 'footer', 'health')} className="text-gray-300 hover:text-[#FF9505] text-sm">صحة</a></li>
            </ul>
          </div>

          {/* Important Links */}
          <div>
            <h3 className="text-lg font-semibold mb-4">روابط مهمة</h3>
            <ul className="space-y-2">
              <li><a href="/contact" onClick={() => trackEvent('footer_link', 'footer', 'contact')} className="text-gray-300 hover:text-[#FF9505] text-sm">اتصل بنا</a></li>
              <li><a href="/privacy-policy" onClick={() => trackEvent('footer_link', 'footer', 'privacy')} className="text-gray-300 hover:text-[#FF9505] text-sm">سياسة الخصوصية</a></li>
              <li><a href="/terms-of-service" onClick={() => trackEvent('footer_link', 'footer', 'terms')} className="text-gray-300 hover:text-[#FF9505] text-sm">شروط الاستخدام</a></li>
            </ul>
          </div>

          {/* Social Media */}
          <div>
            <h3 className="text-lg font-semibold mb-4">تابعنا</h3>
            <div className="flex space-x-4 space-x-reverse">
              <a href="#" onClick={() => trackEvent('social_media_click', 'footer', 'twitter')} className="text-gray-300 hover:text-[#FF9505]">
                <Twitter className="h-6 w-6" />
              </a>
              <a href="#" onClick={() => trackEvent('social_media_click', 'footer', 'facebook')} className="text-gray-300 hover:text-[#FF9505]">
                <Facebook className="h-6 w-6" />
              </a>
              <a href="#" onClick={() => trackEvent('social_media_click', 'footer', 'instagram')} className="text-gray-300 hover:text-[#FF9505]">
                <Instagram className="h-6 w-6" />
              </a>
              <a href="#" onClick={() => trackEvent('social_media_click', 'footer', 'youtube')} className="text-gray-300 hover:text-[#FF9505]">
                <Youtube className="h-6 w-6" />
              </a>
            </div>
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
