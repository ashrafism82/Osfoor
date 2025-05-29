import React from 'react';
interface FooterProps {
  onTermsClick: () => void;
  onPrivacyClick: () => void;
  onContactClick: () => void;
}
export const Footer: React.FC<FooterProps> = ({
  onTermsClick,
  onPrivacyClick,
  onContactClick
}) => {
  return <footer className="bg-[#353531] text-white py-8 mt-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-lg font-semibold mb-4">عن عصفور</h3>
            <p className="text-gray-300 text-sm">
              عصفور هو موقع تجميع للأخبار يقدم أحدث العناوين من مصادر متنوعة،
              مصنفة حسب الفئات لسهولة التصفح.
            </p>
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-4">الفئات</h3>
            <ul className="space-y-2 text-gray-300 text-sm">
              <li>
                <button onClick={() => window.dispatchEvent(new CustomEvent('selectCategory', {
                detail: 'أخبار'
              }))} className="hover:text-[#FF9505]">
                  أخبار
                </button>
              </li>
              <li>
                <button onClick={() => window.dispatchEvent(new CustomEvent('selectCategory', {
                detail: 'رياضة'
              }))} className="hover:text-[#FF9505]">
                  رياضة
                </button>
              </li>
              <li>
                <button onClick={() => window.dispatchEvent(new CustomEvent('selectCategory', {
                detail: 'تكنولوجيا'
              }))} className="hover:text-[#FF9505]">
                  تكنولوجيا
                </button>
              </li>
              <li>
                <button onClick={() => window.dispatchEvent(new CustomEvent('selectCategory', {
                detail: 'ترفيه'
              }))} className="hover:text-[#FF9505]">
                  ترفيه
                </button>
              </li>
              <li>
                <button onClick={() => window.dispatchEvent(new CustomEvent('selectCategory', {
                detail: 'أعمال'
              }))} className="hover:text-[#FF9505]">
                  أعمال
                </button>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-4">روابط مهمة</h3>
            <ul className="space-y-2 text-gray-300 text-sm">
              <li>
                <button onClick={onContactClick} className="hover:text-[#FF9505]">
                  اتصل بنا
                </button>
              </li>
              <li>
                <button onClick={onTermsClick} className="hover:text-[#FF9505]">
                  الشروط والأحكام
                </button>
              </li>
              <li>
                <button onClick={onPrivacyClick} className="hover:text-[#FF9505]">
                  سياسة الخصوصية
                </button>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-8 pt-6 border-t border-gray-700 text-center text-sm text-gray-400">
          © {new Date().getFullYear()} عصفور. جميع الحقوق محفوظة.
        </div>
      </div>
    </footer>;
};