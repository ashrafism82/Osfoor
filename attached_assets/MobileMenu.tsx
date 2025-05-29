import React from 'react';
import { XIcon } from 'lucide-react';
interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  onCategorySelect: (category: string) => void;
  mainNavItems: Array<{
    name: string;
  }>;
  moreMenuItems: Array<{
    name: string;
  }>;
}
export const MobileMenu: React.FC<MobileMenuProps> = ({
  isOpen,
  onClose,
  onCategorySelect,
  mainNavItems,
  moreMenuItems
}) => {
  if (!isOpen) return null;
  const handleCategorySelect = (category: string) => {
    if (category === 'الرئيسية') {
      onCategorySelect(null);
    } else {
      onCategorySelect(category);
    }
    onClose();
  };
  return <div className="fixed inset-0 bg-black bg-opacity-50 z-50">
      <div className="fixed inset-y-0 right-0 max-w-xs w-full bg-white shadow-xl">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-lg font-medium">القائمة</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-[#EC4E20]">
            <XIcon className="h-6 w-6" />
          </button>
        </div>
        <div className="overflow-y-auto h-full pb-20">
          <nav className="px-2 py-4">
            {mainNavItems.map(item => <button key={item.name} onClick={() => handleCategorySelect(item.name)} className="block w-full text-right px-4 py-3 text-[#EC4E20] hover:bg-gray-50">
                {item.name}
              </button>)}
            <div className="border-t my-4" />
            {moreMenuItems.map(item => <button key={item.name} onClick={() => handleCategorySelect(item.name)} className="block w-full text-right px-4 py-3 text-[#EC4E20] hover:bg-gray-50">
                {item.name}
              </button>)}
          </nav>
        </div>
      </div>
    </div>;
};