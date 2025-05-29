import React, { useState, Component } from 'react';
import { SearchIcon, XIcon } from 'lucide-react';
interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}
export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Navigate to search results page
    window.location.href = `/search?q=${encodeURIComponent(searchQuery)}`;
  };
  if (!isOpen) return null;
  return <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-start justify-center pt-20">
      <div className="bg-white w-full max-w-2xl mx-4 rounded-lg shadow-xl">
        <form onSubmit={handleSubmit} className="p-4 border-b relative">
          <div className="flex items-center">
            <SearchIcon className="h-5 w-5 text-gray-400" />
            <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="ابحث عن الأخبار، المقالات، والمواضيع..." className="w-full px-4 py-2 text-lg focus:outline-none" autoFocus />
          </div>
          <button type="button" onClick={onClose} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#EC4E20]">
            <XIcon className="h-5 w-5" />
          </button>
        </form>
        {searchQuery && <div className="p-4">
            <div className="text-sm text-gray-500 mb-4">
              اضغط Enter للبحث عن "{searchQuery}"
            </div>
            <div className="text-center text-gray-400 py-8">
              اكتب للبحث في جميع الأخبار والمقالات
            </div>
          </div>}
      </div>
    </div>;
};