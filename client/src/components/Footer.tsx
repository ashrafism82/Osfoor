import { Twitter, Facebook, Instagram, Youtube } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-[#353531] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Logo and Description */}
          <div>
            <div className="flex items-center mb-4">
              <h2 className="text-2xl font-bold text-white">عصفور</h2>
            </div>
            <p className="text-gray-300 text-sm">
              موقع إخباري شامل يوفر آخر الأخبار من العالم العربي في جميع المجالات
            </p>
          </div>

          {/* News Categories */}
          <div>
            <h3 className="text-lg font-semibold mb-4">الفئات الإخبارية</h3>
            <ul className="space-y-2">
              <li><a href="/category/رياضة" className="text-gray-300 hover:text-[#FF9505] text-sm">رياضة</a></li>
              <li><a href="/category/تكنولوجيا" className="text-gray-300 hover:text-[#FF9505] text-sm">تكنولوجيا</a></li>
              <li><a href="/category/أعمال" className="text-gray-300 hover:text-[#FF9505] text-sm">أعمال</a></li>
              <li><a href="/category/ثقافة" className="text-gray-300 hover:text-[#FF9505] text-sm">ثقافة</a></li>
              <li><a href="/category/صحة" className="text-gray-300 hover:text-[#FF9505] text-sm">صحة</a></li>
            </ul>
          </div>

          {/* Important Links */}
          <div>
            <h3 className="text-lg font-semibold mb-4">روابط مهمة</h3>
            <ul className="space-y-2">
              <li><a href="/contact" className="text-gray-300 hover:text-[#FF9505] text-sm">اتصل بنا</a></li>
              <li><a href="/privacy-policy" className="text-gray-300 hover:text-[#FF9505] text-sm">سياسة الخصوصية</a></li>
              <li><a href="/terms-of-service" className="text-gray-300 hover:text-[#FF9505] text-sm">شروط الاستخدام</a></li>
              <li><a href="/countries" className="text-gray-300 hover:text-[#FF9505] text-sm">الدول العربية</a></li>
              <li><a href="/dashboard" className="text-gray-300 hover:text-[#FF9505] text-sm">لوحة التحكم</a></li>
            </ul>
          </div>

          {/* Social Media */}
          <div>
            <h3 className="text-lg font-semibold mb-4">تابعنا</h3>
            <div className="flex space-x-4 space-x-reverse">
              <a href="#" className="text-gray-300 hover:text-[#FF9505]">
                <Twitter className="h-6 w-6" />
              </a>
              <a href="#" className="text-gray-300 hover:text-[#FF9505]">
                <Facebook className="h-6 w-6" />
              </a>
              <a href="#" className="text-gray-300 hover:text-[#FF9505]">
                <Instagram className="h-6 w-6" />
              </a>
              <a href="#" className="text-gray-300 hover:text-[#FF9505]">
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
